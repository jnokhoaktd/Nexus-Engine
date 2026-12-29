#!/usr/bin/env python3
"""
0-Token Quantitative Lab Verifier (Nexus Engine — NCKH HUB)
===========================================================
Chạy kiểm định toán học, dữ liệu synthetic ground-truth, chiều ma trận Tensor
và kiểm định chống Data Leakage (Canary Future Perturbation Test) hoàn toàn
bằng Python thuần (0 LLM tokens).

Xuất trạng thái nén (< 500 tokens) ra `state/lab_status.json` để Orchestrator đọc.
"""
from __future__ import annotations

import argparse
import ast
import hashlib
import importlib.util
import json
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import numpy as np

REPO_ROOT = Path(__file__).resolve().parents[1]
LABS_ROOT = REPO_ROOT / "research_labs"
STATE_DIR = REPO_ROOT / "state"
STATUS_FILE = STATE_DIR / "lab_status.json"

MATH_TOL = 1e-4
SUPPORTED_LABS = ("lab_01_unit_economics",)


def compute_lab_code_sha256(lab_dir: Path) -> str:
    """Hash tất cả file .py của người dùng trong lab (trừ __init__.py) để khóa Strict Gate."""
    h = hashlib.sha256()
    for py_file in sorted(lab_dir.glob("*.py")):
        if py_file.name == "__init__.py":
            continue
        h.update(py_file.name.encode("utf-8"))
        h.update(b"\x00")
        h.update(py_file.read_bytes())
        h.update(b"\x00")
    return h.hexdigest()[:16]


def load_module_from_path(module_name: str, file_path: Path) -> Any:
    if not file_path.exists():
        raise FileNotFoundError(f"Missing required lab file: {file_path.relative_to(REPO_ROOT)}")
    spec = importlib.util.spec_from_file_location(module_name, str(file_path))
    if spec is None or spec.loader is None:
        raise ImportError(f"Cannot load module spec from {file_path}")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def _clip_err(msg: str, limit: int = 140) -> str:
    msg = " ".join(str(msg).split())
    return msg if len(msg) <= limit else msg[: limit - 3] + "..."


def _scan_leakage_ast(py_files: List[Path]) -> List[str]:
    """Kiểm tra AST để phát hiện lời gọi xáo trộn chuỗi thời gian bị cấm."""
    forbidden_calls = {"shuffle", "permutation", "train_test_split"}
    hits: List[str] = []
    for path in py_files:
        try:
            tree = ast.parse(path.read_text(encoding="utf-8"), filename=str(path))
        except SyntaxError as exc:
            hits.append(f"{path.name}: SyntaxError line {exc.lineno}")
            continue
        for node in ast.walk(tree):
            if isinstance(node, ast.Call):
                fn = node.func
                name = fn.id if isinstance(fn, ast.Name) else (fn.attr if isinstance(fn, ast.Attribute) else "")
                if name in forbidden_calls:
                    hits.append(f"{path.name}:L{node.lineno} forbidden temporal op '{name}()'")
    return hits


# ---------------------------------------------------------------------------
# Reference Mathematical Oracles (Internal Verifier Only — Never in Lab Code)
# ---------------------------------------------------------------------------
def _oracle_cm(p: np.ndarray, cogs: np.ndarray, f: np.ndarray, ff: np.ndarray, mkt: np.ndarray, r: np.ndarray, c_ret: np.ndarray) -> np.ndarray:
    return p - (cogs + (p * f + ff) + mkt + r * c_ret)


def _oracle_p_be(cogs: np.ndarray, f: np.ndarray, ff: np.ndarray, mkt: np.ndarray, r: np.ndarray, c_ret: np.ndarray) -> np.ndarray:
    return (cogs + ff + mkt + r * c_ret) / np.maximum(1.0 - f, 1e-6)


def _oracle_r_max(p: np.ndarray, cogs: np.ndarray, f: np.ndarray, ff: np.ndarray, mkt: np.ndarray, c_ret: np.ndarray) -> np.ndarray:
    pre = p - cogs - (p * f + ff) - mkt
    safe_ratio = np.divide(pre, np.where(c_ret > 1e-6, c_ret, 1.0))
    return np.where(c_ret > 1e-6, np.clip(safe_ratio, 0.0, 1.0), np.where(pre >= 0.0, 1.0, 0.0))


def verify_lab_01(lab_dir: Path) -> Dict[str, Any]:
    """Chạy toàn bộ 4 bộ kiểm định cho Lab 01: Unit Economics."""
    data_file = lab_dir / "01_synthetic_data.py"
    math_file = lab_dir / "02_cm_tensor.py"

    failed_functions: List[str] = []
    errors: List[str] = []
    incomplete_count = 0

    try:
        mod_data = load_module_from_path("lab01_data", data_file)
        mod_math = load_module_from_path("lab01_math", math_file)
    except Exception as exc:
        return {
            "status": "FAILED",
            "passed": False,
            "checks": {
                "synthetic_data": {"passed": False, "detail": "Module load error"},
                "math_accuracy": {"passed": False, "max_abs_err": None, "tol": MATH_TOL, "detail": "Module load error"},
                "data_leakage": {"passed": False, "detail": "Module load error"},
                "tensor_surface": {"passed": False, "shape": None, "detail": "Module load error"},
            },
            "failed_functions": ["module_import"],
            "errors": [_clip_err(f"{type(exc).__name__}: {exc}")],
        }

    # ------------------------------------------------------------------
    # CHECK 1: Synthetic Ground-Truth Data Verification
    # ------------------------------------------------------------------
    syn_passed = False
    syn_detail = ""
    try:
        ds_a = mod_data.generate_unit_economics_dataset(seed=42, n_skus=60, n_days=90)
        ds_b = mod_data.generate_unit_economics_dataset(seed=42, n_skus=60, n_days=90)
        ds_c = mod_data.generate_unit_economics_dataset(seed=99, n_skus=60, n_days=90)

        required_sku_keys = (
            "price",
            "cogs",
            "fee_rate",
            "fixed_fee",
            "mkt_cost",
            "return_logistics_cost",
            "expected_return_rate",
        )
        required_ts_keys = ("day_idx", "daily_return_series")
        missing = [k for k in (*required_sku_keys, *required_ts_keys) if not isinstance(ds_a, dict) or k not in ds_a]
        if missing:
            raise ValueError(f"Missing keys: {missing}")

        for k in required_sku_keys:
            arr = ds_a[k]
            if not isinstance(arr, np.ndarray) or arr.shape != (60,):
                raise ValueError(f"'{k}' must be np.ndarray shape (60,), got {type(arr).__name__} {getattr(arr, 'shape', None)}")
            if not np.all(np.isfinite(arr)):
                raise ValueError(f"'{k}' contains NaN or Inf")
            if not np.allclose(arr, ds_b[k], atol=0.0, rtol=0.0):
                raise ValueError(f"'{k}' not deterministic for seed=42")

        if np.allclose(ds_a["price"], ds_c["price"]):
            raise ValueError("Dataset ignores `seed` parameter (seed=42 == seed=99)")

        for k in required_ts_keys:
            arr = ds_a[k]
            if not isinstance(arr, np.ndarray) or arr.shape != (90,):
                raise ValueError(f"'{k}' must be np.ndarray shape (90,), got {getattr(arr, 'shape', None)}")
            if not np.all(np.isfinite(arr)):
                raise ValueError(f"'{k}' contains NaN or Inf")

        # Ground-truth parameter bounds check
        p = ds_a["price"].astype(np.float64)
        cogs_ratio = ds_a["cogs"].astype(np.float64) / p
        mkt_ratio = ds_a["mkt_cost"].astype(np.float64) / p
        bounds_checks = [
            ("price", p, 150_000.0, 650_000.0),
            ("cogs/price", cogs_ratio, 0.38 - 1e-9, 0.58 + 1e-9),
            ("fee_rate", ds_a["fee_rate"], 0.14 - 1e-9, 0.24 + 1e-9),
            ("fixed_fee", ds_a["fixed_fee"], 3_000.0 - 1e-6, 3_000.0 + 1e-6),
            ("mkt/price", mkt_ratio, 0.06 - 1e-9, 0.16 + 1e-9),
            ("return_logistics_cost", ds_a["return_logistics_cost"], 25_000.0 - 1e-6, 55_000.0 + 1e-6),
            ("expected_return_rate", ds_a["expected_return_rate"], 0.03 - 1e-9, 0.28 + 1e-9),
            ("daily_return_series", ds_a["daily_return_series"], 0.01 - 1e-9, 0.45 + 1e-9),
        ]
        for label, arr, lo, hi in bounds_checks:
            if float(np.min(arr)) < lo or float(np.max(arr)) > hi:
                raise ValueError(f"'{label}' out of ground-truth bounds [{lo:.4g}, {hi:.4g}]")

        if not np.array_equal(ds_a["day_idx"], np.arange(90)):
            raise ValueError("'day_idx' must equal np.arange(n_days)")

        ts_mean = float(np.mean(ds_a["daily_return_series"]))
        ts_std = float(np.std(ds_a["daily_return_series"]))
        if not (0.06 <= ts_mean <= 0.16) or ts_std < 0.005:
            raise ValueError(f"'daily_return_series' moments off: mean={ts_mean:.4f}, std={ts_std:.4f}")

        syn_passed = True
        syn_detail = f"OK (60 SKUs, 90d, mean_r={ts_mean:.4f}, deterministic)"
    except NotImplementedError as exc:
        incomplete_count += 1
        failed_functions.append("generate_unit_economics_dataset")
        syn_detail = "TODO(KHOA) not implemented"
        errors.append(_clip_err(str(exc)))
    except Exception as exc:
        failed_functions.append("generate_unit_economics_dataset")
        syn_detail = _clip_err(str(exc))
        errors.append(f"synthetic_data: {syn_detail}")

    # ------------------------------------------------------------------
    # CHECK 2: Zero Data Leakage Verification (AST + Canary Perturbation)
    # ------------------------------------------------------------------
    leak_passed = False
    leak_detail = ""
    ast_hits = _scan_leakage_ast([data_file, math_file])
    if ast_hits:
        failed_functions.append("temporal_train_test_split")
        leak_detail = _clip_err("; ".join(ast_hits))
        errors.append(f"data_leakage_ast: {leak_detail}")
    else:
        try:
            rng_v = np.random.default_rng(2026)
            s_base = np.clip(0.11 + rng_v.normal(0.0, 0.025, size=100), 0.01, 0.45)
            s_canary = s_base.copy()
            s_canary[70:] += 50.0  # Massive future shock injected strictly into test horizon

            tr_a, te_a, st_a = mod_data.temporal_train_test_split(s_base, train_ratio=0.70)
            tr_b, te_b, st_b = mod_data.temporal_train_test_split(s_canary, train_ratio=0.70)

            if not (isinstance(tr_a, np.ndarray) and isinstance(te_a, np.ndarray) and isinstance(st_a, dict)):
                raise ValueError("Must return (np.ndarray, np.ndarray, dict)")
            if not np.array_equal(tr_a, s_base[:70]) or not np.array_equal(te_a, s_base[70:]):
                raise ValueError("Split is not strictly chronological ([:70], [70:])")

            for req_k in ("split_idx", "train_mean", "train_std"):
                if req_k not in st_a:
                    raise ValueError(f"stats dict missing key '{req_k}'")

            if int(st_a["split_idx"]) != 70:
                raise ValueError(f"split_idx expected 70, got {st_a['split_idx']}")

            # Canary Future Leakage Check
            delta_mean = abs(float(st_a["train_mean"]) - float(st_b["train_mean"]))
            delta_std = abs(float(st_a["train_std"]) - float(st_b["train_std"]))
            if delta_mean > 1e-12 or delta_std > 1e-12:
                raise ValueError(
                    f"FUTURE_LEAKAGE_DETECTED: test shock shifted train stats (d_mean={delta_mean:.2e}, d_std={delta_std:.2e})"
                )

            exp_mean = float(np.mean(s_base[:70]))
            exp_std = float(np.std(s_base[:70], ddof=0))
            if abs(float(st_a["train_mean"]) - exp_mean) > 1e-6 or abs(float(st_a["train_std"]) - exp_std) > 1e-6:
                raise ValueError("train_mean/train_std do not match np.mean/np.std(train, ddof=0)")

            leak_passed = True
            leak_detail = "OK (chronological split + canary perturbation delta=0.0)"
        except NotImplementedError as exc:
            incomplete_count += 1
            failed_functions.append("temporal_train_test_split")
            leak_detail = "TODO(KHOA) not implemented"
            errors.append(_clip_err(str(exc)))
        except Exception as exc:
            failed_functions.append("temporal_train_test_split")
            leak_detail = _clip_err(str(exc))
            errors.append(f"data_leakage: {leak_detail}")

    # ------------------------------------------------------------------
    # CHECK 3: Math Accuracy Verification (< 1e-4 vs Analytical Oracle)
    # ------------------------------------------------------------------
    math_passed = False
    max_abs_err: Optional[float] = None
    math_detail = ""
    math_fn_errors: List[str] = []
    err_list: List[float] = []

    # Deterministic edge-case + random stress vectors
    rng_m = np.random.default_rng(777)
    p_edge = np.array([250_000.0, 180_000.0, 420_000.0, 150_000.0, 500_000.0], dtype=np.float64)
    cogs_edge = np.array([110_000.0, 115_000.0, 180_000.0, 95_000.0, 210_000.0], dtype=np.float64)
    f_edge = np.array([0.1691, 0.2291, 0.1800, 0.6500, 0.2250], dtype=np.float64)
    ff_edge = np.array([3_000.0, 3_000.0, 3_000.0, 3_000.0, 3_000.0], dtype=np.float64)
    mkt_edge = np.array([25_000.0, 28_000.0, 40_000.0, 15_000.0, 55_000.0], dtype=np.float64)
    r_edge = np.array([0.08, 0.22, 0.0, 1.0, 0.15], dtype=np.float64)
    cret_edge = np.array([35_000.0, 42_000.0, 30_000.0, 40_000.0, 0.0], dtype=np.float64)

    n_rand = 200
    p_rand = rng_m.uniform(120_000.0, 700_000.0, n_rand)
    cogs_rand = p_rand * rng_m.uniform(0.35, 0.65, n_rand)
    f_rand = rng_m.uniform(0.10, 0.30, n_rand)
    ff_rand = np.full(n_rand, 3_000.0)
    mkt_rand = p_rand * rng_m.uniform(0.05, 0.20, n_rand)
    r_rand = rng_m.uniform(0.0, 0.40, n_rand)
    cret_rand = rng_m.uniform(20_000.0, 60_000.0, n_rand)

    P_all = np.concatenate([p_edge, p_rand])
    COGS_all = np.concatenate([cogs_edge, cogs_rand])
    F_all = np.concatenate([f_edge, f_rand])
    FF_all = np.concatenate([ff_edge, ff_rand])
    MKT_all = np.concatenate([mkt_edge, mkt_rand])
    R_all = np.concatenate([r_edge, r_rand])
    CRET_all = np.concatenate([cret_edge, cret_rand])

    cm_user: Optional[np.ndarray] = None
    pbe_user: Optional[np.ndarray] = None
    rmax_user: Optional[np.ndarray] = None

    # 3a. compute_contribution_margin
    try:
        cm_user = np.asarray(
            mod_math.compute_contribution_margin(P_all, COGS_all, F_all, FF_all, MKT_all, R_all, CRET_all),
            dtype=np.float64,
        )
        cm_ref = _oracle_cm(P_all, COGS_all, F_all, FF_all, MKT_all, R_all, CRET_all)
        if cm_user.shape != cm_ref.shape:
            raise ValueError(f"shape mismatch: expected {cm_ref.shape}, got {cm_user.shape}")
        e_cm = float(np.max(np.abs(cm_user - cm_ref)))
        err_list.append(e_cm)
        if e_cm >= MATH_TOL:
            raise ValueError(f"max_abs_err={e_cm:.3e} >= {MATH_TOL}")
    except NotImplementedError as exc:
        incomplete_count += 1
        failed_functions.append("compute_contribution_margin")
        math_fn_errors.append("CM_i: TODO")
        errors.append(_clip_err(str(exc)))
    except Exception as exc:
        failed_functions.append("compute_contribution_margin")
        math_fn_errors.append(f"CM_i: {_clip_err(str(exc), 60)}")
        errors.append(f"compute_contribution_margin: {_clip_err(str(exc))}")

    # 3b. compute_break_even_price
    try:
        pbe_user = np.asarray(
            mod_math.compute_break_even_price(COGS_all, F_all, FF_all, MKT_all, R_all, CRET_all),
            dtype=np.float64,
        )
        pbe_ref = _oracle_p_be(COGS_all, F_all, FF_all, MKT_all, R_all, CRET_all)
        if pbe_user.shape != pbe_ref.shape:
            raise ValueError(f"shape mismatch: expected {pbe_ref.shape}, got {pbe_user.shape}")
        # Also test near-zero denominator guard (fee_rate = 1.0)
        pbe_guard = np.asarray(
            mod_math.compute_break_even_price(100_000.0, 1.0, 3_000.0, 10_000.0, 0.1, 30_000.0),
            dtype=np.float64,
        )
        if not np.all(np.isfinite(pbe_guard)):
            raise ValueError("Division by zero when fee_rate=1.0 (missing max(1-f, 1e-6) guard)")
        e_pbe = float(np.max(np.abs(pbe_user - pbe_ref)))
        err_list.append(e_pbe)
        if e_pbe >= MATH_TOL:
            raise ValueError(f"max_abs_err={e_pbe:.3e} >= {MATH_TOL}")
    except NotImplementedError as exc:
        incomplete_count += 1
        failed_functions.append("compute_break_even_price")
        math_fn_errors.append("P_BE: TODO")
        errors.append(_clip_err(str(exc)))
    except Exception as exc:
        failed_functions.append("compute_break_even_price")
        math_fn_errors.append(f"P_BE: {_clip_err(str(exc), 60)}")
        errors.append(f"compute_break_even_price: {_clip_err(str(exc))}")

    # 3c. compute_max_tolerable_return_rate
    try:
        rmax_user = np.asarray(
            mod_math.compute_max_tolerable_return_rate(P_all, COGS_all, F_all, FF_all, MKT_all, CRET_all),
            dtype=np.float64,
        )
        rmax_ref = _oracle_r_max(P_all, COGS_all, F_all, FF_all, MKT_all, CRET_all)
        if rmax_user.shape != rmax_ref.shape:
            raise ValueError(f"shape mismatch: expected {rmax_ref.shape}, got {rmax_user.shape}")
        if np.any(rmax_user < -1e-12) or np.any(rmax_user > 1.0 + 1e-12):
            raise ValueError("r_max out of [0, 1] bounds")
        e_rmax = float(np.max(np.abs(rmax_user - rmax_ref)))
        err_list.append(e_rmax)
        if e_rmax >= MATH_TOL:
            raise ValueError(f"max_abs_err={e_rmax:.3e} >= {MATH_TOL}")
    except NotImplementedError as exc:
        incomplete_count += 1
        failed_functions.append("compute_max_tolerable_return_rate")
        math_fn_errors.append("r_max: TODO")
        errors.append(_clip_err(str(exc)))
    except Exception as exc:
        failed_functions.append("compute_max_tolerable_return_rate")
        math_fn_errors.append(f"r_max: {_clip_err(str(exc), 60)}")
        errors.append(f"compute_max_tolerable_return_rate: {_clip_err(str(exc))}")

    # Analytical identity cross-check: CM(P_BE) == 0
    if not math_fn_errors and cm_user is not None and pbe_user is not None:
        cm_at_pbe = np.asarray(
            mod_math.compute_contribution_margin(pbe_user, COGS_all, F_all, FF_all, MKT_all, R_all, CRET_all),
            dtype=np.float64,
        )
        id_err = float(np.max(np.abs(cm_at_pbe)))
        err_list.append(id_err)
        if id_err >= MATH_TOL:
            math_fn_errors.append(f"Identity |CM(P_BE)|={id_err:.2e}")
            errors.append(f"identity_check: |CM(P_BE)|={id_err:.3e} >= {MATH_TOL}")

    if err_list:
        max_abs_err = round(float(max(err_list)), 10)
    if not math_fn_errors and max_abs_err is not None and max_abs_err < MATH_TOL:
        math_passed = True
        math_detail = f"OK (max_abs_err={max_abs_err:.2e} < {MATH_TOL:.0e})"
    else:
        math_detail = "; ".join(math_fn_errors) if math_fn_errors else "Failed math check"

    # ------------------------------------------------------------------
    # CHECK 4: 2D Surface Tensor Shape & Broadcasting Check
    # ------------------------------------------------------------------
    tensor_passed = False
    tensor_shape: Optional[List[int]] = None
    tensor_detail = ""
    try:
        p_axis = np.linspace(150_000.0, 650_000.0, 64)
        r_axis = np.linspace(0.0, 0.40, 48)
        P_g, R_g, CM_g = mod_math.build_cm_surface_tensor(
            price_axis=p_axis,
            return_rate_axis=r_axis,
            cogs=160_000.0,
            fee_rate=0.185,
            fixed_fee=3_000.0,
            mkt_cost=32_000.0,
            return_logistics_cost=38_000.0,
        )
        expected_shape = (48, 64)
        tensor_shape = list(getattr(CM_g, "shape", ()))
        if P_g.shape != expected_shape or R_g.shape != expected_shape or CM_g.shape != expected_shape:
            raise ValueError(
                f"Expected shape {expected_shape} (K, M), got P={P_g.shape}, R={R_g.shape}, CM={CM_g.shape}"
            )
        P_ref, R_ref = np.meshgrid(p_axis, r_axis, indexing="xy")
        CM_ref = _oracle_cm(P_ref, np.array(160_000.0), np.array(0.185), np.array(3_000.0), np.array(32_000.0), R_ref, np.array(38_000.0))
        t_err = float(np.max(np.abs(CM_g - CM_ref)))
        if t_err >= MATH_TOL:
            raise ValueError(f"Surface tensor max_abs_err={t_err:.3e} >= {MATH_TOL}")
        tensor_passed = True
        tensor_detail = f"OK (shape={expected_shape}, max_err={t_err:.2e})"
    except NotImplementedError as exc:
        incomplete_count += 1
        failed_functions.append("build_cm_surface_tensor")
        tensor_detail = "TODO(KHOA) not implemented"
        errors.append(_clip_err(str(exc)))
    except Exception as exc:
        failed_functions.append("build_cm_surface_tensor")
        tensor_detail = _clip_err(str(exc))
        errors.append(f"tensor_surface: {tensor_detail}")

    all_passed = syn_passed and leak_passed and math_passed and tensor_passed
    if all_passed:
        status = "PASSED"
    elif incomplete_count == 6:
        status = "INCOMPLETE"
    elif incomplete_count > 0 and len(failed_functions) == incomplete_count:
        status = "INCOMPLETE"
    else:
        status = "FAILED"

    return {
        "status": status,
        "passed": all_passed,
        "checks": {
            "synthetic_data": {"passed": syn_passed, "detail": _clip_err(syn_detail, 90)},
            "math_accuracy": {
                "passed": math_passed,
                "max_abs_err": max_abs_err,
                "tol": MATH_TOL,
                "detail": _clip_err(math_detail, 90),
            },
            "data_leakage": {"passed": leak_passed, "detail": _clip_err(leak_detail, 90)},
            "tensor_surface": {
                "passed": tensor_passed,
                "shape": tensor_shape,
                "detail": _clip_err(tensor_detail, 90),
            },
        },
        "failed_functions": failed_functions[:8],
        "errors": errors[:6],
    }


VERIFIER_REGISTRY = {
    "lab_01_unit_economics": verify_lab_01,
}


def run_verification(lab_id: str) -> Dict[str, Any]:
    if lab_id not in VERIFIER_REGISTRY:
        raise ValueError(f"Unsupported lab '{lab_id}'. Available: {list(VERIFIER_REGISTRY)}")

    lab_dir = LABS_ROOT / lab_id
    if not lab_dir.exists():
        raise FileNotFoundError(f"Lab directory not found: {lab_dir}")

    result = VERIFIER_REGISTRY[lab_id](lab_dir)
    code_sha = compute_lab_code_sha256(lab_dir)

    payload: Dict[str, Any] = {
        "lab_id": lab_id,
        "status": result["status"],
        "passed": bool(result["passed"]),
        "verified_at_utc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "code_sha256": code_sha,
        "checks": result["checks"],
        "failed_functions": result["failed_functions"],
        "errors": result["errors"],
        "render_allowed": bool(result["passed"]),
        "defense_gate": {
            "unlocked": bool(result["passed"]),
            "questions_required": 3,
            "passed": False,
        },
    }

    STATE_DIR.mkdir(parents=True, exist_ok=True)
    STATUS_FILE.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return payload


def resolve_active_lab() -> str:
    """Xác định Lab đang mở từ state/lab_status.json hoặc thư mục lab mới nhất trong research_labs/."""
    if STATUS_FILE.exists():
        try:
            data = json.loads(STATUS_FILE.read_text(encoding="utf-8"))
            lab_id = data.get("lab_id")
            if lab_id in VERIFIER_REGISTRY and (LABS_ROOT / lab_id).exists():
                return str(lab_id)
        except Exception:
            pass
    for lab_id in reversed(SUPPORTED_LABS):
        if (LABS_ROOT / lab_id).exists():
            return lab_id
    return SUPPORTED_LABS[0]


def main() -> int:
    parser = argparse.ArgumentParser(description="0-Token Quantitative Lab Verifier (Nexus Engine)")
    parser.add_argument(
        "--lab",
        default=None,
        choices=SUPPORTED_LABS,
        help="Lab ID to verify (default: active lab)",
    )
    parser.add_argument(
        "--active",
        action="store_true",
        help="Verify the currently active lab from state/lab_status.json or research_labs/",
    )
    args = parser.parse_args()
    target_lab = args.lab if (args.lab and not args.active) else resolve_active_lab()

    payload = run_verification(target_lab)
    print(f"[VERIFY] lab={payload['lab_id']} status={payload['status']} render_allowed={payload['render_allowed']}")
    print(f"[STATE]  written -> {STATUS_FILE.relative_to(REPO_ROOT)} ({STATUS_FILE.stat().st_size} bytes)")
    if not payload["passed"]:
        print(f"[FAILED] functions={payload['failed_functions']}")
        return 1
    print("[PASS]   All math, synthetic ground-truth, tensor, and zero-leakage checks PASSED.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
