#!/usr/bin/env python3
"""
Module 1: Data Drift & Fee-Shock Watchdog (0-LLM, Pure Python + NumPy + Pydantic v2).
- Computes Population Stability Index (PSI) and 2-sample Kolmogorov-Smirnov (KS) Test
  comparing Reference (first 70%) vs Current (last 30%) windows on real data:
    * Price distribution (from real 1,000-row CSV / SKUs)
    * Daily return_rate
    * 4 ABSA complaint aspects (chat_lieu, kich_co, dong_goi, hau_mai)
- Evaluates 2026 Shopee / TikTok Shop Fee-Shock thresholds vs dataset effective fees.
- Validates output with Pydantic v2 and writes to public/data/drift_status.json
  and frontend/public/data/drift_status.json.
"""
from __future__ import annotations

import json
import math
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Dict, List, Literal

import numpy as np
import pandas as pd
from pydantic import BaseModel, Field

REPO_ROOT = Path(__file__).resolve().parent.parent
BACKEND_DIR = REPO_ROOT / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.datasets import REAL_OLIST_1000_CSV, get_dataset_bundle
from app.quant_core import ASPECT_KEYS, ASPECT_NAMES_VI, FEE_PRESETS_2026, _effective_fee_for_sku

OUTPUT_PATHS = [
    REPO_ROOT / "public" / "data" / "drift_status.json",
    REPO_ROOT / "frontend" / "public" / "data" / "drift_status.json",
]


class FeatureDriftMetric(BaseModel):
    feature_key: str
    feature_label: str
    psi: float = Field(ge=0.0)
    ks_stat: float = Field(ge=0.0, le=1.0)
    ks_p_value: float = Field(ge=0.0, le=1.0)
    ref_mean: float
    cur_mean: float
    ref_std: float
    cur_std: float
    status: Literal["GREEN", "AMBER", "RED"]


class FeeShockCheck(BaseModel):
    preset_id: str
    preset_label: str
    platform: str
    preset_total_var_rate_pct: float
    dataset_avg_fee_rate_pct: float
    fee_shock_delta_pp: float
    status: Literal["GREEN", "AMBER", "RED"]


class DriftWatchdogReport(BaseModel):
    schema_version: str = "1.0"
    generated_at_utc: str
    dataset_id: str
    reference_window_n: int
    current_window_n: int
    overall_status: Literal["GREEN", "AMBER", "RED"]
    max_psi: float = Field(ge=0.0)
    max_fee_shock_pp: float
    feature_drifts: List[FeatureDriftMetric]
    fee_shock_checks: List[FeeShockCheck]
    alerts: List[str]


def compute_psi(ref: np.ndarray, cur: np.ndarray, n_bins: int = 10) -> float:
    """Population Stability Index with quantile binning on reference distribution."""
    if len(ref) < 5 or len(cur) < 5:
        return 0.0
    quantiles = np.linspace(0.0, 1.0, n_bins + 1)
    edges = np.unique(np.quantile(ref, quantiles))
    if len(edges) < 3:
        # Fallback to small jitter if near-constant
        lo, hi = float(np.min(ref)), float(np.max(ref))
        if hi <= lo:
            return 0.0
        edges = np.linspace(lo, hi, min(n_bins + 1, 5))
    edges[0] = -np.inf
    edges[-1] = np.inf

    ref_counts, _ = np.histogram(ref, bins=edges)
    cur_counts, _ = np.histogram(cur, bins=edges)
    eps = 1e-6
    ref_pct = np.maximum(ref_counts / max(len(ref), 1), eps)
    cur_pct = np.maximum(cur_counts / max(len(cur), 1), eps)
    ref_pct = ref_pct / np.sum(ref_pct)
    cur_pct = cur_pct / np.sum(cur_pct)
    psi = float(np.sum((cur_pct - ref_pct) * np.log(cur_pct / ref_pct)))
    return round(max(0.0, psi), 6)


def compute_ks_2samp(ref: np.ndarray, cur: np.ndarray) -> tuple[float, float]:
    """Exact 2-sample KS statistic and asymptotic Kolmogorov p-value (pure NumPy)."""
    n1, n2 = len(ref), len(cur)
    if n1 < 2 or n2 < 2:
        return 0.0, 1.0
    data_all = np.sort(np.concatenate([ref, cur]))
    cdf1 = np.searchsorted(np.sort(ref), data_all, side="right") / float(n1)
    cdf2 = np.searchsorted(np.sort(cur), data_all, side="right") / float(n2)
    d_stat = float(np.max(np.abs(cdf1 - cdf2)))
    en = math.sqrt((n1 * n2) / float(n1 + n2))
    lam = max((en + 0.12 + 0.11 / en) * d_stat, 0.0)
    # Smirnov asymptotic series
    p_val = 0.0
    for j in range(1, 101):
        term = 2.0 * ((-1.0) ** (j - 1)) * math.exp(-2.0 * (j * j) * (lam * lam))
        p_val += term
        if abs(term) < 1e-12:
            break
    p_val = float(min(1.0, max(0.0, p_val)))
    return round(d_stat, 6), round(p_val, 6)


def _classify_feature_status(psi: float, ks_p: float) -> Literal["GREEN", "AMBER", "RED"]:
    if psi >= 0.25 or (psi >= 0.15 and ks_p < 0.01):
        return "RED"
    if psi >= 0.10 or ks_p < 0.05:
        return "AMBER"
    return "GREEN"


def run_drift_watchdog() -> DriftWatchdogReport:
    now_utc = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    bundle = get_dataset_bundle("olist_real_1000")

    feature_drifts: List[FeatureDriftMetric] = []

    # 1. Price distribution (70/30 chronological split from real 1,000-row CSV if available)
    if REAL_OLIST_1000_CSV.exists():
        df_raw = pd.read_csv(REAL_OLIST_1000_CSV)
        price_col = "price_vnd" if "price_vnd" in df_raw.columns else "price"
        prices = pd.to_numeric(df_raw[price_col], errors="coerce").dropna().to_numpy(dtype=float)
    else:
        prices = np.array([s.price for s in bundle.skus], dtype=float)

    p_split = max(10, int(len(prices) * 0.70))
    p_ref, p_cur = prices[:p_split], prices[p_split:]
    p_psi = compute_psi(p_ref, p_cur)
    p_ks, p_ksp = compute_ks_2samp(p_ref, p_cur)
    feature_drifts.append(
        FeatureDriftMetric(
            feature_key="price",
            feature_label="Phân phối Giá bán (VNĐ)",
            psi=p_psi,
            ks_stat=p_ks,
            ks_p_value=p_ksp,
            ref_mean=round(float(np.mean(p_ref)), 2),
            cur_mean=round(float(np.mean(p_cur)), 2),
            ref_std=round(float(np.std(p_ref)), 2),
            cur_std=round(float(np.std(p_cur)), 2),
            status=_classify_feature_status(p_psi, p_ksp),
        )
    )

    # 2. Daily return rate & 4 ABSA aspects (70/30 chronological split)
    n_days = len(bundle.daily_series)
    d_split = max(14, int(n_days * 0.70))
    series_specs = [
        ("return_rate", "Tỷ lệ hoàn hàng (r_t)", [pt.return_rate for pt in bundle.daily_series]),
        ("absa_chat_lieu", f"ABSA: {ASPECT_NAMES_VI['chat_lieu']}", [pt.delta_p_chat_lieu for pt in bundle.daily_series]),
        ("absa_kich_co", f"ABSA: {ASPECT_NAMES_VI['kich_co']}", [pt.delta_p_kich_co for pt in bundle.daily_series]),
        ("absa_dong_goi", f"ABSA: {ASPECT_NAMES_VI['dong_goi']}", [pt.delta_p_dong_goi for pt in bundle.daily_series]),
        ("absa_hau_mai", f"ABSA: {ASPECT_NAMES_VI['hau_mai']}", [pt.delta_p_hau_mai for pt in bundle.daily_series]),
    ]
    for fkey, flabel, vals in series_specs:
        arr = np.array(vals, dtype=float)
        ref, cur = arr[:d_split], arr[d_split:]
        psi = compute_psi(ref, cur)
        ks_s, ks_p = compute_ks_2samp(ref, cur)
        feature_drifts.append(
            FeatureDriftMetric(
                feature_key=fkey,
                feature_label=flabel,
                psi=psi,
                ks_stat=ks_s,
                ks_p_value=ks_p,
                ref_mean=round(float(np.mean(ref)), 6),
                cur_mean=round(float(np.mean(cur)), 6),
                ref_std=round(float(np.std(ref)), 6),
                cur_std=round(float(np.std(cur)), 6),
                status=_classify_feature_status(psi, ks_p),
            )
        )

    # 3. 2026 Platform Fee-Shock Watchdog
    avg_ds_fee = float(np.mean([_effective_fee_for_sku(s, "default_dataset", 0.0)[0] for s in bundle.skus])) * 100.0
    fee_checks: List[FeeShockCheck] = []
    for pid, meta in FEE_PRESETS_2026.items():
        if pid == "default_dataset":
            continue
        total_rate = (
            float(meta["commission_rate"] or 0.0)
            + float(meta["payment_fee_rate"] or 0.0)
            + float(meta["service_xtra_rate"] or 0.0)
        ) * 100.0
        delta_pp = round(total_rate - avg_ds_fee, 2)
        f_status: Literal["GREEN", "AMBER", "RED"] = (
            "RED" if delta_pp >= 10.0 else ("AMBER" if delta_pp >= 5.0 else "GREEN")
        )
        fee_checks.append(
            FeeShockCheck(
                preset_id=pid,
                preset_label=str(meta["label"]),
                platform=str(meta["platform"]),
                preset_total_var_rate_pct=round(total_rate, 2),
                dataset_avg_fee_rate_pct=round(avg_ds_fee, 2),
                fee_shock_delta_pp=delta_pp,
                status=f_status,
            )
        )

    max_psi = max(f.psi for f in feature_drifts)
    max_fee_pp = max((c.fee_shock_delta_pp for c in fee_checks), default=0.0)

    statuses = [f.status for f in feature_drifts] + [c.status for c in fee_checks]
    overall: Literal["GREEN", "AMBER", "RED"] = (
        "RED" if "RED" in statuses else ("AMBER" if "AMBER" in statuses else "GREEN")
    )

    alerts: List[str] = []
    for f in feature_drifts:
        if f.status != "GREEN":
            alerts.append(f"[{f.status}] {f.feature_label}: PSI={f.psi:.4f}, KS p={f.ks_p_value:.4f}")
    for c in fee_checks:
        if c.status != "GREEN":
            alerts.append(f"[{c.status}] Fee-Shock {c.preset_id}: +{c.fee_shock_delta_pp:.2f} pp vs dataset avg")

    report = DriftWatchdogReport(
        generated_at_utc=now_utc,
        dataset_id=bundle.dataset_id,
        reference_window_n=d_split,
        current_window_n=n_days - d_split,
        overall_status=overall,
        max_psi=round(max_psi, 6),
        max_fee_shock_pp=round(max_fee_pp, 2),
        feature_drifts=feature_drifts,
        fee_shock_checks=fee_checks,
        alerts=alerts,
    )
    return report


def main() -> int:
    report = run_drift_watchdog()
    payload = report.model_dump_json(indent=2)
    for out_path in OUTPUT_PATHS:
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(payload + "\n", encoding="utf-8")
    print(
        f"[DriftWatchdog] status={report.overall_status} | max_psi={report.max_psi:.4f} | "
        f"max_fee_shock=+{report.max_fee_shock_pp:.2f}pp | alerts={len(report.alerts)}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
