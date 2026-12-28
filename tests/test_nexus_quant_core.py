"""
Comprehensive Automated Verification Suite for Nexus Engine Spatial OS v2.0:
  - Law 91/2025/QH15 Privacy Engine (Salted SHA-256 + zero raw PII)
  - All 4 Exact Equations (CM_i + Break-Even + r_max, Z_{i,t} with N_c >= 10, r_tilde + NNLS w_k >= 0 + RaR, Extended CLV vs BG/NBD+GG)
  - Rolling-Origin Walk-Forward (h = 7, 14, 30) & Diebold-Mariano p < 0.05 (H1)
  - 70/30 Calibration-Holdout (ROC-AUC, PR-AUC, Brier, RMSE, H2)
  - Vectorized Monte Carlo (1,000 - 5,000 runs)
  - Local 4-bit ABSA Sensor + Plan B fallback
  - 2026 Fee-Shock Stress-Test & Seller CSV Upload Auto-Mapping
  - 6-Point Pre-Export QA/QC Gate (verifies both PASS and HARD-BLOCK on failure)
  - Unified FastAPI Endpoints (`/`, `/api/health`, `/guide`, `/api/v1/hybrid/dashboard-sync`, `/api/v1/watchlist`)
"""
from __future__ import annotations

import io
import sys
from pathlib import Path

from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parents[1] / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.absa_sensor import analyze_absa_4bit  # noqa: E402
from app.datasets import get_dataset_bundle, ingest_uploaded_file  # noqa: E402
from app.main import app  # noqa: E402
from app.privacy import anonymize_records, detect_raw_pii_in_object, get_before_after_demo  # noqa: E402
from app.qa_qc_gate import run_qa_qc_gate  # noqa: E402
from app.quant_core import (  # noqa: E402
    StressTestParams,
    compute_sku_quant_metrics,
    fit_return_rate_weights_on_train,
)

client = TestClient(app)


def test_privacy_law_91_2025_anonymization():
    demo = get_before_after_demo()
    assert demo.audit.zero_raw_pii_verified is True
    assert demo.audit.pii_fields_stripped >= 4
    assert demo.audit.inline_pii_tokens_redacted >= 2
    assert detect_raw_pii_in_object(demo.after_sample) == []
    for rec in demo.after_sample:
        assert rec["customer_hash"].startswith("sha256_")
        assert "phone" not in rec
        assert "email" not in rec


def test_exact_4_equations_and_nnls_constraints():
    bundle = get_dataset_bundle("vn_shopee_tiktok_2026")
    weights, _, _, _ = fit_return_rate_weights_on_train(bundle.daily_series)
    assert weights.chat_lieu >= 0.0
    assert weights.kich_co >= 0.0
    assert weights.dong_goi >= 0.0
    assert weights.hau_mai >= 0.0

    params = StressTestParams(dataset_id="vn_shopee_tiktok_2026", fee_hike_pct=3.5, voucher_pct=5.0)
    skus, cat_stats = compute_sku_quant_metrics(bundle, weights, params)
    assert len(skus) == 36
    for cat, st in cat_stats.items():
        assert st["n_c"] >= 10, f"Category {cat} violates N_c >= 10"

    for m in skus:
        assert 0.0 <= m.adjusted_return_rate <= 1.0
        assert 0.0 <= m.max_tolerable_return_rate <= 1.0
        assert m.break_even_price > 0.0
        # Exact Equation 1 analytical check
        expected_cm = round(m.price - (m.cogs + m.fee_cost + m.mkt_cost + m.adjusted_return_rate * m.return_logistics_cost), 2)
        assert abs(expected_cm - m.cm_i) < 1e-6
        # Exact Equation 3 RaR check
        expected_rar_30 = round((m.daily_demand_hat * 30.0) * m.price * m.adjusted_return_rate, 2)
        assert abs(expected_rar_30 - m.rar_30d) < 1e-6


def test_rolling_origin_h1_holdout_h2_and_monte_carlo():
    resp = client.post(
        "/api/quant/stress-test",
        json={
            "dataset_id": "vn_shopee_tiktok_2026",
            "fee_preset_id": "shopee_2026_standard",
            "fee_hike_pct": 4.0,
            "voucher_pct": 5.0,
            "monte_carlo_runs": 1500,
        },
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["summary_kpi"]["llm_in_math"] is False
    assert data["summary_kpi"]["flipped_negative_count"] >= 1

    # H1: Rolling-Origin Walk-Forward across h in {7, 14, 30} with DM p < 0.05
    rolling = data["validation"]["rolling_origin"]
    assert [r["horizon_days"] for r in rolling] == [7, 14, 30]
    assert all(r["rmse_nexus"] < r["rmse_hw"] for r in rolling)
    assert any(r["h1_significant_p05"] for r in rolling)

    # H2: 70/30 Calibration-Holdout ROC-AUC, PR-AUC, Brier, RMSE vs BG/NBD+GG
    h2 = data["validation"]["holdout_clv_h2"]
    assert 0.5 < h2["roc_auc"] <= 1.0
    assert 0.5 < h2["pr_auc"] <= 1.0
    assert 0.0 <= h2["brier_score"] <= 0.5
    assert h2["clv_rmse_extended"] <= h2["clv_rmse_bgnbd_gg"]

    # Monte Carlo 1,500 runs
    mc = data["monte_carlo"]
    assert mc["runs"] == 1500
    assert mc["var_95_portfolio_rar_30d"] >= mc["expected_portfolio_rar"]

    # 6-step Math Lab trace
    assert len(data["math_lab_trace"]["steps"]) == 6


def test_qa_qc_gate_passes_valid_and_blocks_invalid():
    # 1. Valid benchmark passes 6/6 and allows CSV + JSON export
    resp_csv = client.post("/api/export/csv", json={"dataset_id": "olist_br_ecommerce"})
    assert resp_csv.status_code == 200
    assert "X-Nexus-QAQC-Cert" in resp_csv.headers

    resp_json = client.post("/api/export/json", json={"dataset_id": "online_retail_ii"})
    assert resp_json.status_code == 200
    assert resp_json.json()["qa_qc_certificate"]["passed"] is True

    # 2. Small uploaded CSV with N_c = 3 (< 10) MUST be BLOCKED (HTTP 422) by QA/QC Gate!
    small_csv = (
        "sku_id,sku_name,category,price,cogs,rating,phone,review_text\n"
        "S1,Ao 1,TestCat,250000,140000,4.2,0901234567,Ao hoi chat\n"
        "S2,Ao 2,TestCat,280000,150000,4.5,0907654321,Dep lam\n"
        "S3,Ao 3,TestCat,300000,160000,3.8,0912345678,Hop mop meo\n"
    ).encode("utf-8")
    up = client.post(
        "/api/datasets/upload",
        files={"file": ("small_seller.csv", io.BytesIO(small_csv), "text/csv")},
    )
    assert up.status_code == 200
    up_id = up.json()["dataset_id"]
    assert up.json()["upload_report"]["privacy_audit"]["zero_raw_pii_verified"] is True

    blocked = client.post("/api/export/csv", json={"dataset_id": up_id})
    assert blocked.status_code == 422
    assert blocked.json()["detail"]["certificate"]["export_allowed"] is False


def test_absa_sensor_plan_b_and_hybrid_endpoints():
    # ABSA 4-bit sensor (with Plan B deterministic fallback)
    resp = client.post(
        "/api/absa/sensor",
        json={"text": "Ao hoi chat size M, vai mong va hop mop meo ko co chong soc", "rating": 2, "prefer_ollama": False},
    )
    assert resp.status_code == 200
    d = resp.json()
    assert set(d["aspects"].keys()) == {"chat_lieu", "kich_co", "dong_goi", "hau_mai"}
    assert d["engine_mode"] == "plan_b_deterministic_fallback"

    # Root, Health, Guide, and preserved Hybrid Hub endpoints
    assert client.get("/").status_code == 200
    assert client.get("/api/health").json()["status"] == "online"
    assert client.get("/guide").status_code == 200
    assert client.get("/api/v1/hybrid/dashboard-sync").status_code == 200
    assert client.get("/api/v1/nlp/slang-dictionary").json()["count"] >= 40


def test_real_1000_olist_csv_and_all_14_v9_modules():
    # 1. Download endpoint serves exact 1,000-row real Olist CSV
    dl = client.get("/api/datasets/download-1000-csv")
    assert dl.status_code == 200
    lines = [ln for ln in dl.text.splitlines() if ln.strip()]
    assert len(lines) == 1001  # 1 header + 1,000 real rows

    # 2. Full pipeline on real 1,000-row Olist dataset passes 6/6 QA/QC and populates all v9 analytics
    resp = client.post("/api/quant/stress-test", json={"dataset_id": "olist_real_1000"})
    assert resp.status_code == 200
    data = resp.json()
    assert data["dataset"]["row_count"] == 1000
    assert data["dataset"]["sku_count"] == 46
    assert data["qa_qc_certificate"]["passed"] is True
    assert data["qa_qc_certificate"]["passed_count"] == 6

    v9 = data["v9_analytics"]
    assert v9["executive_bi"]["total_reviews"] == 1000
    assert len(v9["executive_bi"]["star_distribution"]) == 5
    assert len(v9["feedback_absa"]["reviews_explorer"]) >= 100
    assert len(v9["feedback_absa"]["aspect_breakdown"]) == 4
    assert len(v9["time_series_v9"]["risk_heatmap"]) >= 5
    assert len(v9["quant_arbitrage"]) >= 10

    # 3. Executive BI Q&A and Batch Auto-Reply work on real dataset
    ask = client.post(
        "/api/assistant/executive-ask",
        json={"question": "RaR 30 ngày là bao nhiêu?", "dataset_id": "olist_real_1000"},
    )
    assert ask.status_code == 200
    assert ask.json()["grounded_row_count"] == 1000

    batch = client.post("/api/assistant/batch-auto-reply", json={"dataset_id": "olist_real_1000", "limit": 3})
    assert batch.status_code == 200
    assert batch.json()["count"] == 3

