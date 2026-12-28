#!/usr/bin/env python3
"""
Weekly Auto-Learn: Champion vs. Challenger (0-LLM, Pure Python + NumPy).
- Reads real dataset via backend/app/datasets.py (zero synthetic/fabricated numbers).
- Runs expanding-window Rolling-Origin Walk-Forward validation (h in {7, 14, 30})
  comparing the active Champion in models/registry.json against Challenger
  hyperparameter candidates (Holt-Winters smoothing + Non-Negative Ridge w_k >= 0).
- Promotes Challenger to Champion ONLY if MAE & RMSE both improve AND
  Diebold-Mariano HLN test passes (p < 0.05, DM > 0).
- Updates models/registry.json, web snapshot (if public/data exists), and
  prepends a summary entry to CHANGELOG_DIARY.md.
"""
from __future__ import annotations

import json
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Tuple

import numpy as np

REPO_ROOT = Path(__file__).resolve().parent.parent
BACKEND_DIR = REPO_ROOT / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.datasets import get_dataset_bundle
from app.quant_core import (
    fit_holt_winters_additive,
    fit_nonnegative_ridge,
    fit_return_rate_weights_on_train,
    forecast_holt_winters,
)
from app.validation import diebold_mariano_test, run_clv_holdout_validation

REGISTRY_PATH = REPO_ROOT / "models" / "registry.json"
CHANGELOG_PATH = REPO_ROOT / "CHANGELOG_DIARY.md"
SNAPSHOT_CANDIDATES = [
    REPO_ROOT / "frontend" / "public" / "data" / "olist_real_1000_python_snapshot.json",
    REPO_ROOT / "public" / "data" / "olist_real_1000_python_snapshot.json",
]

DEFAULT_CHAMPION_PARAMS: Dict[str, Any] = {
    "version": "v1_baseline",
    "alpha": 0.16,
    "beta": 0.025,
    "gamma": 0.14,
    "l2_lambda": 0.001,
    "damping_phi": 0.92,
    "clv_discount_rate": 0.015,
}


def _forecast_hw_with_phi(
    level: float, trend: float, seasonals: np.ndarray, start_t: int, horizon: int, phi: float
) -> np.ndarray:
    if abs(phi - 0.92) < 1e-9:
        return forecast_holt_winters(level, trend, seasonals, start_t=start_t, horizon=horizon)
    s_len = len(seasonals)
    preds = np.zeros(horizon, dtype=float)
    for h in range(1, horizon + 1):
        damped_h = sum(phi ** k for k in range(1, h + 1))
        s_val = seasonals[(start_t + h - 1) % s_len]
        preds[h - 1] = float(np.clip(level + damped_h * trend + s_val, 0.0, 1.0))
    return preds


def evaluate_rolling_origin(
    y: np.ndarray,
    X_lag: np.ndarray,
    params: Dict[str, Any],
    horizons: Tuple[int, ...] = (7, 14, 30),
) -> Dict[str, Any]:
    """
    Expanding-window Rolling-Origin Walk-Forward evaluation with zero future leakage.
    Returns per-horizon metrics and pooled out-of-sample error vector.
    """
    n = len(y)
    alpha = float(params["alpha"])
    beta = float(params["beta"])
    gamma = float(params["gamma"])
    l2_lambda = float(params["l2_lambda"])
    phi = float(params.get("damping_phi", 0.92))

    all_errors: List[float] = []
    per_horizon: Dict[int, Dict[str, Any]] = {}

    for h in horizons:
        min_train = max(42, int(n * 0.45))
        step = max(2, (n - min_train - h) // 14) if (n - min_train - h) > 14 else 1
        origins = list(range(min_train, n - h + 1, step)) or [max(21, n - h)]

        errs: List[float] = []
        for t0 in origins:
            y_tr = y[:t0]
            X_tr = X_lag[:t0]
            hw_fit, lvl, trd, seas = fit_holt_winters_additive(
                y_tr, season_len=7, alpha=alpha, beta=beta, gamma=gamma
            )
            w_nnls = fit_nonnegative_ridge(X_tr[7:], y_tr[7:] - hw_fit[7:], l2_lambda=l2_lambda)
            hw_fc = _forecast_hw_with_phi(lvl, trd, seas, start_t=t0, horizon=h, phi=phi)
            for k_step in range(h):
                y_true = float(y[t0 + k_step])
                dp_vec = X_lag[t0 + k_step]
                p_nx = float(np.clip(float(hw_fc[k_step]) + float(np.dot(w_nnls, dp_vec)), 0.0, 1.0))
                errs.append(y_true - p_nx)

        e_arr = np.array(errs, dtype=float)
        per_horizon[h] = {
            "errors": e_arr,
            "rmse": float(np.sqrt(np.mean(e_arr ** 2))),
            "mae": float(np.mean(np.abs(e_arr))),
            "test_points": len(e_arr),
        }
        all_errors.extend(errs)

    pooled_e = np.array(all_errors, dtype=float)
    return {
        "pooled_errors": pooled_e,
        "pooled_rmse": float(np.sqrt(np.mean(pooled_e ** 2))),
        "pooled_mae": float(np.mean(np.abs(pooled_e))),
        "per_horizon": per_horizon,
    }


def load_or_init_registry() -> Dict[str, Any]:
    if REGISTRY_PATH.exists():
        return json.loads(REGISTRY_PATH.read_text(encoding="utf-8"))
    REGISTRY_PATH.parent.mkdir(parents=True, exist_ok=True)
    registry = {
        "schema_version": "1.0",
        "champion": dict(DEFAULT_CHAMPION_PARAMS),
        "last_run": None,
        "history": [],
    }
    REGISTRY_PATH.write_text(json.dumps(registry, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return registry


def search_best_challenger(
    y: np.ndarray,
    X_lag: np.ndarray,
    champion_params: Dict[str, Any],
) -> Tuple[Dict[str, Any], Dict[str, Any]]:
    """
    Deterministic grid search over Holt-Winters smoothing (alpha, beta, gamma),
    damping (phi), and Non-Negative Ridge regularization (l2_lambda).
    """
    candidates: List[Dict[str, Any]] = []
    for alpha in (0.08, 0.12, 0.16, 0.24):
        for beta in (0.01, 0.025, 0.05):
            for gamma in (0.06, 0.14, 0.22):
                for l2_lambda in (0.001, 0.02, 0.2, 1.0):
                    for phi in (0.85, 0.92):
                        if (
                            abs(alpha - float(champion_params["alpha"])) < 1e-9
                            and abs(beta - float(champion_params["beta"])) < 1e-9
                            and abs(gamma - float(champion_params["gamma"])) < 1e-9
                            and abs(l2_lambda - float(champion_params["l2_lambda"])) < 1e-9
                            and abs(phi - float(champion_params.get("damping_phi", 0.92))) < 1e-9
                        ):
                            continue
                        candidates.append({
                            "alpha": alpha,
                            "beta": beta,
                            "gamma": gamma,
                            "l2_lambda": l2_lambda,
                            "damping_phi": phi,
                            "clv_discount_rate": float(champion_params.get("clv_discount_rate", 0.015)),
                        })

    best_params: Dict[str, Any] = candidates[0]
    best_eval: Dict[str, Any] | None = None
    for cand in candidates:
        res = evaluate_rolling_origin(y, X_lag, cand)
        if best_eval is None or (res["pooled_rmse"], res["pooled_mae"]) < (
            best_eval["pooled_rmse"],
            best_eval["pooled_mae"],
        ):
            best_params = cand
            best_eval = res

    assert best_eval is not None
    return best_params, best_eval


def prepend_changelog_entry(line: str) -> None:
    if not CHANGELOG_PATH.exists():
        header = (
            "# CHANGELOG_DIARY.md — Nexus Engine Auto-Learn & Code Change Diary\n\n"
            "> Quy tắc: Mỗi lần chỉnh sửa code hoặc chạy cập nhật model, ghi 1 mục mới lên đầu bảng bên dưới.\n\n"
            "| Ngày giờ (UTC) | Đã làm gì | File thay đổi | Chỉ số / Kết quả |\n"
            "|---|---|---|---|\n"
        )
        CHANGELOG_PATH.write_text(header + line + "\n", encoding="utf-8")
        return

    content = CHANGELOG_PATH.read_text(encoding="utf-8")
    marker = "|---|---|---|---|\n"
    if marker in content:
        head, tail = content.split(marker, 1)
        CHANGELOG_PATH.write_text(head + marker + line + "\n" + tail, encoding="utf-8")
    else:
        CHANGELOG_PATH.write_text(line + "\n" + content, encoding="utf-8")


def update_web_snapshot(
    champion: Dict[str, Any],
    run_summary: Dict[str, Any],
    weights_dict: Dict[str, Any],
) -> List[str]:
    updated_paths: List[str] = []
    for snap_path in SNAPSHOT_CANDIDATES:
        if not snap_path.exists():
            continue
        data = json.loads(snap_path.read_text(encoding="utf-8"))
        data["autolearn_registry"] = {
            "champion": champion,
            "last_run": run_summary,
            "nnls_weights": weights_dict,
        }
        snap_path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        updated_paths.append(str(snap_path.relative_to(REPO_ROOT)))
    return updated_paths


def main() -> int:
    now_utc = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    bundle = get_dataset_bundle("olist_real_1000")

    y = np.array([pt.return_rate for pt in bundle.daily_series], dtype=float)
    X_raw = np.array(
        [
            [pt.delta_p_chat_lieu, pt.delta_p_kich_co, pt.delta_p_dong_goi, pt.delta_p_hau_mai]
            for pt in bundle.daily_series
        ],
        dtype=float,
    )
    X_lag = np.vstack([X_raw[0:1], X_raw[:-1]])

    registry = load_or_init_registry()
    champion_params = registry["champion"]

    champ_eval = evaluate_rolling_origin(y, X_lag, champion_params)
    challenger_params, chal_eval = search_best_challenger(y, X_lag, champion_params)

    # Diebold-Mariano HLN test on pooled out-of-sample errors (h=14 representative horizon)
    dm_pooled = diebold_mariano_test(champ_eval["pooled_errors"], chal_eval["pooled_errors"], h=14)
    dm_h14 = diebold_mariano_test(
        champ_eval["per_horizon"][14]["errors"],
        chal_eval["per_horizon"][14]["errors"],
        h=14,
    )

    mae_champ = round(champ_eval["pooled_mae"], 6)
    mae_chal = round(chal_eval["pooled_mae"], 6)
    rmse_champ = round(champ_eval["pooled_rmse"], 6)
    rmse_chal = round(chal_eval["pooled_rmse"], 6)

    promoted = (
        mae_chal < mae_champ
        and rmse_chal < rmse_champ
        and dm_pooled["p_value"] < 0.05
        and dm_pooled["dm_stat"] > 0.0
    )

    clv_eval = run_clv_holdout_validation(
        bundle.customers,
        horizon_periods=12,
        discount_rate=float(champion_params.get("clv_discount_rate", 0.015)),
    )

    active_params = challenger_params if promoted else champion_params
    nnls_weights, _, _, _ = fit_return_rate_weights_on_train(
        bundle.daily_series,
        train_ratio=0.70,
        l2_lambda=float(active_params["l2_lambda"]),
    )

    if promoted:
        new_version = f"v2_autolearn_{datetime.now(timezone.utc).strftime('%Y%m%d')}"
        challenger_record = {**challenger_params, "version": new_version}
        registry["champion"] = challenger_record
    else:
        challenger_record = {**challenger_params, "version": "challenger_candidate"}

    run_summary = {
        "timestamp_utc": now_utc,
        "dataset_id": bundle.dataset_id,
        "daily_points": len(bundle.daily_series),
        "promoted": promoted,
        "champion_version": registry["champion"]["version"],
        "champion_mae": mae_champ,
        "champion_rmse": rmse_champ,
        "challenger_mae": mae_chal,
        "challenger_rmse": rmse_chal,
        "dm_pooled_stat": dm_pooled["dm_stat"],
        "dm_pooled_p_value": dm_pooled["p_value"],
        "dm_h14_p_value": dm_h14["p_value"],
        "clv_roc_auc": clv_eval.get("roc_auc"),
        "clv_brier_score": clv_eval.get("brier_score"),
        "challenger_params": challenger_record,
    }

    registry["last_run"] = run_summary
    registry.setdefault("history", []).insert(0, run_summary)
    registry["history"] = registry["history"][:50]
    REGISTRY_PATH.write_text(json.dumps(registry, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    updated_snaps = update_web_snapshot(registry["champion"], run_summary, nnls_weights.model_dump())

    status_label = "PROMOTED" if promoted else "KEPT_CHAMPION"
    files_changed = "models/registry.json" + (", " + ", ".join(updated_snaps) if updated_snaps else "")
    diary_line = (
        f"| {now_utc} | Auto-Learn ({status_label}) | `{files_changed}` | "
        f"Champ MAE={mae_champ:.6f} vs Chal MAE={mae_chal:.6f}, "
        f"RMSE={rmse_champ:.6f} vs {rmse_chal:.6f}, DM p={dm_pooled['p_value']:.6f} |"
    )
    prepend_changelog_entry(diary_line)

    print(
        f"[{now_utc}] {status_label} | Champ MAE={mae_champ:.6f} RMSE={rmse_champ:.6f} | "
        f"Chal MAE={mae_chal:.6f} RMSE={rmse_chal:.6f} | DM p={dm_pooled['p_value']:.6f}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
