"""
Automated Verification Suite for `research_lab/` (v2_Challenger vs v1_Baseline)
and 1-Click Google Colab Notebook validity.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parents[1]
BACKEND_DIR = ROOT_DIR / "backend"
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.datasets import get_dataset_bundle  # noqa: E402
from app.quant_core import StressTestParams, compute_sku_quant_metrics, fit_return_rate_weights_on_train  # noqa: E402
from research_lab.auto_experiment import run_autonomous_benchmark_suite  # noqa: E402
from research_lab.challenger_equations import (  # noqa: E402
    build_v2_return_design_matrix,
    compute_v2_risk_adjusted_cm,
    compute_v2_robust_eb_zscore,
    fit_and_predict_v2_return_origin,
    fit_v2_hazard_model,
    predict_v2_survival_and_clv,
)


def test_v2_eq1_risk_adjusted_cm_and_eq2_robust_eb_zscore():
    bundle = get_dataset_bundle("olist_real_1000")
    weights, _, _, _ = fit_return_rate_weights_on_train(bundle.daily_series)
    v1_skus, _ = compute_sku_quant_metrics(bundle, weights, StressTestParams(dataset_id="olist_real_1000"))

    eq1_v2 = compute_v2_risk_adjusted_cm(bundle, v1_skus)
    assert len(eq1_v2) == len(v1_skus) == 46
    for row in eq1_v2:
        assert 0.0 <= row.r_v2_eb_posterior <= 1.0
        assert row.working_capital_cost > 0.0
        assert row.cvar_95_tail_penalty >= 0.0

    eq2_v2 = compute_v2_robust_eb_zscore(bundle, v1_skus, shrinkage_m=10.0)
    assert len(eq2_v2) == 46
    assert all(1.0 <= r.eb_shrunk_quality <= 5.0 for r in eq2_v2)


def test_v2_eq3_logit_nonnegative_and_eq4_hazard_clv():
    bundle = get_dataset_bundle("vn_shopee_tiktok_2026")
    X, y = build_v2_return_design_matrix(bundle.daily_series, half_life_days=3.0)
    t0 = int(len(y) * 0.70)
    hw_fc, v2_fc, w = fit_and_predict_v2_return_origin(
        y[:t0], X[:t0], X[t0 : t0 + 14], t0=t0, horizon=14, l2_lambda=0.02, link="logit"
    )
    assert len(hw_fc) == 14 and len(v2_fc) == 14
    assert all(0.0 < float(v) < 1.0 for v in v2_fc)
    assert all(float(wj) >= 0.0 for wj in w)

    cal = bundle.customers[: int(len(bundle.customers) * 0.70)]
    hold = bundle.customers[int(len(bundle.customers) * 0.70) :]
    mdl = fit_v2_hazard_model(cal, l2_reg=0.8)
    s_v2, clv_v2 = predict_v2_survival_and_clv(hold, mdl)
    assert len(s_v2) == len(hold)
    assert all(0.0 <= float(s) <= 1.0 for s in s_v2)
    assert all(float(v) >= -1e6 for v in clv_v2)


def test_autonomous_experiment_loop_and_noise_anti_overfit():
    ledger = run_autonomous_benchmark_suite(dataset_ids=("olist_real_1000",), write_outputs=False)
    res = ledger["datasets"]["olist_real_1000"]
    assert res["eq1"]["verdict"] in ("ACCEPTED", "REJECTED")
    assert res["eq2"]["verdict"] in ("ACCEPTED", "REJECTED")
    assert res["eq3"]["verdict"] in ("ACCEPTED", "REJECTED")
    assert res["eq4"]["verdict"] in ("ACCEPTED", "REJECTED")
    assert res["eq3"]["passed_noise_anti_overfit_test"] is True
    assert res["eq4"]["passed_noise_anti_overfit_test"] is True


def test_colab_notebook_valid_json_and_structure():
    nb_path = ROOT_DIR / "notebooks" / "Nexus_Engine_AutoResearch_Colab.ipynb"
    assert nb_path.exists()
    nb = json.loads(nb_path.read_text(encoding="utf-8"))
    assert nb["nbformat"] == 4
    code_cells = [c for c in nb["cells"] if c["cell_type"] == "code"]
    assert len(code_cells) == 5
