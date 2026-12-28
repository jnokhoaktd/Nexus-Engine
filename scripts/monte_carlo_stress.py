#!/usr/bin/env python3
"""
Module 2: Vectorized Monte Carlo Stress-Test (0-LLM, Pure Python + NumPy + Pydantic v2).
- Runs 3,000 vectorized Monte Carlo simulations (within 1,000-5,000 range) on CPU.
- Evaluates sensitivity of CM_i, RaR (h in {7, 14, 30}), and CLV_j under 2026 platform
  fee-hike and return-rate shock scenarios using real dataset parameters.
- Validates output with Pydantic v2 and writes P5/P50/P95 quantiles to
  public/data/stress_test.json and frontend/public/data/stress_test.json.
"""
from __future__ import annotations

import json
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Dict, List

import numpy as np
from pydantic import BaseModel, Field

REPO_ROOT = Path(__file__).resolve().parent.parent
BACKEND_DIR = REPO_ROOT / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.datasets import get_dataset_bundle
from app.quant_core import (
    StressTestParams,
    compute_customer_clv_metrics,
    compute_sku_quant_metrics,
    fit_return_rate_weights_on_train,
)

REGISTRY_PATH = REPO_ROOT / "models" / "registry.json"
OUTPUT_PATHS = [
    REPO_ROOT / "public" / "data" / "stress_test.json",
    REPO_ROOT / "frontend" / "public" / "data" / "stress_test.json",
]


class QuantileBand(BaseModel):
    p5: float
    p50: float
    p95: float
    mean: float


class ScenarioStressResult(BaseModel):
    scenario_id: str
    scenario_label: str
    fee_preset_id: str
    fee_hike_pct: float
    return_shock_pct: float
    cm_portfolio_30d: QuantileBand
    cm_unit_avg: QuantileBand
    rar_7d: QuantileBand
    rar_14d: QuantileBand
    rar_30d: QuantileBand
    clv_customer_avg: QuantileBand
    clv_portfolio_total: QuantileBand
    prob_sku_negative_cm_pct: float = Field(ge=0.0, le=100.0)


class StressTestReport(BaseModel):
    schema_version: str = "1.0"
    generated_at_utc: str
    dataset_id: str
    runs: int = Field(ge=1000, le=5000)
    sku_count: int
    customer_count: int
    active_l2_lambda: float
    scenarios: List[ScenarioStressResult]


def _band(arr: np.ndarray, decimals: int = 2) -> QuantileBand:
    return QuantileBand(
        p5=round(float(np.percentile(arr, 5)), decimals),
        p50=round(float(np.percentile(arr, 50)), decimals),
        p95=round(float(np.percentile(arr, 95)), decimals),
        mean=round(float(np.mean(arr)), decimals),
    )


def run_stress_suite(runs: int = 3000, seed: int = 202604) -> StressTestReport:
    now_utc = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    runs = int(max(1000, min(5000, runs)))
    bundle = get_dataset_bundle("olist_real_1000")

    l2_lambda = 0.001
    if REGISTRY_PATH.exists():
        reg = json.loads(REGISTRY_PATH.read_text(encoding="utf-8"))
        l2_lambda = float(reg.get("champion", {}).get("l2_lambda", 0.001))

    weights, _, _, _ = fit_return_rate_weights_on_train(bundle.daily_series, train_ratio=0.70, l2_lambda=l2_lambda)
    base_clv_metrics = compute_customer_clv_metrics(bundle.customers, horizon_periods=12, discount_rate=0.015)

    scenarios_spec = [
        ("baseline", "Cơ sở (Phí thực tế, không sốc hoàn)", "default_dataset", 0.0, 0.0),
        ("fee_hike_5pp", "Sốc tăng phí +5% & hoàn +2%", "default_dataset", 5.0, 2.0),
        ("shopee_mall_xtra_shock", "Shopee 2026 Mall Xtra + hoàn +3%", "shopee_2026_mall_xtra", 0.0, 3.0),
        ("tiktok_affiliate_shock", "TikTok 2026 Mall Affiliate + hoàn +4%", "tiktok_2026_mall_affiliate", 0.0, 4.0),
        ("severe_return_crisis", "Khủng hoảng kép (Phí +6%, hoàn +8%)", "default_dataset", 6.0, 8.0),
    ]

    rng = np.random.default_rng(seed)
    n_skus = len(bundle.skus)
    n_cust = len(base_clv_metrics)

    # Pre-draw common random numbers (CRN) for variance reduction across scenarios
    demand_mult = rng.lognormal(mean=0.0, sigma=0.14, size=(runs, n_skus))
    ret_noise = rng.normal(loc=0.0, scale=0.032, size=(runs, n_skus))
    fee_noise = rng.normal(loc=0.0, scale=0.012, size=(runs, n_skus))
    clv_surv_noise = rng.normal(loc=0.0, scale=0.045, size=(runs, n_cust))

    base_clv_arr = np.array([c.clv_extended for c in base_clv_metrics], dtype=float)
    base_s1_arr = np.array([c.survival_prob_s1 for c in base_clv_metrics], dtype=float)

    results: List[ScenarioStressResult] = []
    for sid, slabel, preset_id, fee_hike, ret_shock_pp in scenarios_spec:
        params = StressTestParams(
            dataset_id=bundle.dataset_id,
            fee_preset_id=preset_id,
            fee_hike_pct=fee_hike,
            return_shock_pct=ret_shock_pp,
            monte_carlo_runs=runs,
        )
        sku_metrics, _ = compute_sku_quant_metrics(bundle, weights, params)

        prices = np.array([s.price for s in sku_metrics], dtype=float)
        demands = np.array([s.daily_demand_hat for s in sku_metrics], dtype=float)
        r_tildes = np.array([s.adjusted_return_rate for s in sku_metrics], dtype=float)
        c_ret = np.array([s.return_logistics_cost for s in sku_metrics], dtype=float)
        non_ret_costs = np.array([s.cogs + s.fee_cost + s.mkt_cost for s in sku_metrics], dtype=float)

        sim_r = np.clip(r_tildes[None, :] + ret_noise, 0.0, 0.95)
        sim_cm_unit = prices[None, :] * (1.0 - fee_noise) - non_ret_costs[None, :] - sim_r * c_ret[None, :]

        # 30-day portfolio CM & RaR across h in {7, 14, 30}
        sim_d_30 = demands[None, :] * 30.0 * demand_mult
        sim_cm_portfolio_30 = np.sum(sim_d_30 * sim_cm_unit, axis=1)
        sim_cm_unit_avg = np.mean(sim_cm_unit, axis=1)

        rar_by_h: Dict[int, np.ndarray] = {}
        for h in (7, 14, 30):
            sim_d_h = demands[None, :] * float(h) * demand_mult
            rar_by_h[h] = np.sum(sim_d_h * prices[None, :] * sim_r, axis=1)

        # Vectorized CLV_j sensitivity under return-drag & margin compression
        margin_drag = np.clip(1.0 - 0.012 * fee_hike - 0.018 * max(0.0, ret_shock_pp), 0.35, 1.05)
        sim_s1 = np.clip(base_s1_arr[None, :] - 0.008 * max(0.0, ret_shock_pp) + clv_surv_noise, 0.05, 0.99)
        surv_ratio = sim_s1 / np.maximum(base_s1_arr[None, :], 0.05)
        sim_clv_mat = np.maximum(0.0, base_clv_arr[None, :] * margin_drag * (surv_ratio ** 1.15))
        sim_clv_avg = np.mean(sim_clv_mat, axis=1)
        sim_clv_total = np.sum(sim_clv_mat, axis=1)

        prob_neg = float(np.mean(sim_cm_unit < 0.0) * 100.0)

        results.append(
            ScenarioStressResult(
                scenario_id=sid,
                scenario_label=slabel,
                fee_preset_id=preset_id,
                fee_hike_pct=fee_hike,
                return_shock_pct=ret_shock_pp,
                cm_portfolio_30d=_band(sim_cm_portfolio_30, 0),
                cm_unit_avg=_band(sim_cm_unit_avg, 0),
                rar_7d=_band(rar_by_h[7], 0),
                rar_14d=_band(rar_by_h[14], 0),
                rar_30d=_band(rar_by_h[30], 0),
                clv_customer_avg=_band(sim_clv_avg, 0),
                clv_portfolio_total=_band(sim_clv_total, 0),
                prob_sku_negative_cm_pct=round(prob_neg, 2),
            )
        )

    return StressTestReport(
        generated_at_utc=now_utc,
        dataset_id=bundle.dataset_id,
        runs=runs,
        sku_count=n_skus,
        customer_count=n_cust,
        active_l2_lambda=l2_lambda,
        scenarios=results,
    )


def main() -> int:
    report = run_stress_suite(runs=3000)
    payload = report.model_dump_json(indent=2)
    for out_path in OUTPUT_PATHS:
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(payload + "\n", encoding="utf-8")
    base = report.scenarios[0]
    severe = report.scenarios[-1]
    print(
        f"[MonteCarlo] runs={report.runs} | Baseline RaR_30d P50={base.rar_30d.p50:,.0f} (P95={base.rar_30d.p95:,.0f}) | "
        f"Severe RaR_30d P50={severe.rar_30d.p50:,.0f} (P95={severe.rar_30d.p95:,.0f})"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
