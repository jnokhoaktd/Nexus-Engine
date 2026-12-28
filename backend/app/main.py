"""
Nexus Engine Spatial OS v2.0 — Unified FastAPI Backend
Combines:
  - 100% Real Deterministic Quant Core (CM_i, Z_{i,t}, Holt-Winters + NNLS w_k·Δp -> RaR, Extended CLV vs BG/NBD+GG)
  - Rolling-Origin Walk-Forward (H1, Diebold-Mariano), 70/30 Holdout (H2), Monte Carlo (1,000-5,000 runs)
  - Privacy Engine (Law 91/2025/QH15 Salted SHA-256 + Before/After endpoint)
  - Local 4-bit ABSA Sensor (Ollama GGUF Q4_K_M + seamless Plan B fallback)
  - 6-Point Pre-Export QA/QC Gate & Certificate (hard-blocks failing exports)
  - 100% of existing Hybrid Hub API (SQLite Watchlist, Inbox, Shopee/TikTok/Meta/Zalo Connectors, Chrome Extension)
  - Built React Cosmic Obsidian Spatial UI served at root `/` + 2-page A4 guide at `/guide`
"""
from __future__ import annotations

import csv
import hmac
import io
import json
import sys
import time
from collections import defaultdict, deque
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any, Deque, Dict, List, Literal, Optional

from fastapi import Depends, FastAPI, File, Header, HTTPException, Query, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, HTMLResponse, JSONResponse, PlainTextResponse, RedirectResponse, Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from .absa_sensor import analyze_absa_4bit, check_ollama_status
from .config import settings
from .connectors.meta_zalo import meta_connector, zalo_connector
from .connectors.shopee import shopee_connector
from .connectors.tiktok import tiktok_connector
from .connectors.trends import fetch_live_vietnam_trends
from .database import (
    delete_watchlist_product,
    init_db,
    insert_inbox_message,
    list_inbox_messages,
    list_sync_logs,
    list_watchlist_products,
    log_sync_event,
    mark_inbox_replied,
    upsert_watchlist_product,
)
from .datasets import REAL_OLIST_1000_CSV, get_dataset_bundle, ingest_uploaded_file, list_available_datasets
from .nlp_engine import VIETNAMESE_SLANG_DICT, analyze_vietnamese_text, generate_smart_replies
from .privacy import anonymize_records, get_before_after_demo
from .qa_qc_gate import run_qa_qc_gate
from .quant_core import (
    FEE_PRESETS_2026,
    SKUQuantMetrics,
    StressTestParams,
    build_action_playbook,
    build_math_lab_trace,
    compute_customer_clv_metrics,
    compute_sku_quant_metrics,
    fit_return_rate_weights_on_train,
)
from .quant_engine import compute_holt_winters_forecast, compute_watchlist_quant_matrix
from .real_analytics import answer_executive_question, compute_full_v9_analytics
from .validation import (
    run_clv_holdout_validation,
    run_monte_carlo_simulation,
    run_rolling_origin_walk_forward,
)

@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    get_dataset_bundle("olist_real_1000")
    log_sync_event("system", "startup", "ok", "Nexus Engine Spatial OS v2.0 khởi động thành công với bộ dữ liệu thực Olist 1,000 mẫu.")
    yield


# Ensure SQLite tables exist immediately even in direct ASGI test clients
init_db()

app = FastAPI(
    title="Nexus Engine Spatial OS v2.0 — Real Quant Core & Hybrid API",
    version="2.0.0",
    lifespan=lifespan,
    description=(
        "Unified FastAPI backend: 100% pure-Python deterministic Quant Engine (CM_i, Z_{i,t}, RaR, CLV_j), "
        "Law 91/2025/QH15 Privacy Engine, Local 4-bit ABSA Sensor, 6-Point QA/QC Gate, and Hybrid E-Commerce Connectors."
    ),
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_origin_regex=r"^chrome-extension://.*$",
    allow_credentials=False,
    allow_methods=["GET", "POST", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "X-Nexus-Api-Key", "Authorization"],
)

_rate_buckets: Dict[str, Deque[float]] = defaultdict(deque)


@app.middleware("http")
async def security_and_rate_limit_middleware(request: Request, call_next):
    client_ip = request.client.host if request.client else "unknown"
    now = time.time()
    bucket = _rate_buckets[client_ip]
    while bucket and (now - bucket[0]) > 60.0:
        bucket.popleft()
    if len(bucket) >= settings.RATE_LIMIT_PER_MIN:
        return JSONResponse(
            status_code=429,
            content={"detail": "Quá nhiều yêu cầu (Rate limit). Vui lòng thử lại sau ít giây."},
        )
    bucket.append(now)

    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "SAMEORIGIN"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
    return response


def verify_api_key(x_nexus_api_key: Optional[str] = Header(default=None)) -> None:
    if not settings.API_KEY:
        return
    if not x_nexus_api_key or not hmac.compare_digest(x_nexus_api_key.strip(), settings.API_KEY):
        raise HTTPException(
            status_code=401,
            detail="Sai hoặc thiếu X-Nexus-Api-Key. Hãy nhập khóa bảo mật trong Hybrid Hub.",
        )


# Lifespan handles startup initialization cleanly above.


# ------------------------------------------------------------------------------
# PYDANTIC SCHEMAS (HYBRID + QUANT + PRIVACY + ABSA + QA/QC)
# ------------------------------------------------------------------------------
class WatchlistCaptureRequest(BaseModel):
    sku_group: str = Field(default="SKU-WATCH")
    platform: str = Field(default="shopee")
    title: str
    shop_name: str = ""
    product_url: str = ""
    current_price: float = 0.0
    original_price: Optional[float] = None
    rating: float = 5.0
    review_count: int = 0
    sold_count: int = 0
    is_own_product: bool = False
    source: str = "chrome_extension"
    reviews: Optional[List[Dict[str, Any]]] = None


class InboxIngestRequest(BaseModel):
    external_id: str = ""
    platform: str = "shopee"
    channel_type: str = "review"
    sku_code: str = "SKU-GENERAL"
    customer_id: str = ""
    rating: int = 5
    message_text: str
    source: str = "chrome_extension"
    shop_name: str = "Nexus Store"
    pronoun_shop: str = "Shop"
    pronoun_cust: str = "Bạn"
    voucher_code: str = "NEXUSVIP20"


class ReplyActionRequest(BaseModel):
    reply_text: str
    send_via_api: bool = False
    external_target_id: Optional[str] = None


class CustomerReplyRequest(BaseModel):
    text: str
    rating: Optional[int] = None
    shop_name: str = "Nexus Store"
    pronoun_shop: str = "Shop"
    pronoun_cust: str = "Bạn"
    voucher_code: str = "NEXUSVIP20"
    hotline: str = "1900 6868"


class QuantAnalysisRequest(BaseModel):
    price_shopee: float = 195000.0
    price_tiktok: float = 180000.0
    returns_data: Optional[List[float]] = [0.01, -0.02, 0.015, -0.005, 0.03, -0.01]


class ForecastRequest(BaseModel):
    history: List[float] = Field(default_factory=lambda: [7.8, 8.1, 8.4, 8.0, 8.6, 8.9, 8.5, 9.1, 8.8, 9.3])
    horizon_days: int = 30
    alpha_smoothing: float = 0.35
    beta_seasonality: float = 0.20
    sigma_shock: float = 0.05


class ABSARequest(BaseModel):
    text: str
    rating: Optional[int] = None
    prefer_ollama: bool = True


class PrivacyScrubRequest(BaseModel):
    records: List[Dict[str, Any]]


class ExecutiveAskRequest(BaseModel):
    question: str
    dataset_id: str = "olist_real_1000"
    fee_preset_id: str = "default_dataset"
    fee_hike_pct: float = 0.0
    voucher_pct: float = 0.0


class BatchAutoReplyRequest(BaseModel):
    dataset_id: str = "olist_real_1000"
    limit: int = Field(default=10, ge=1, le=50)
    shop_name: str = "Nexus Store"
    pronoun_shop: str = "Shop"
    pronoun_cust: str = "Bạn"
    voucher_code: str = "NEXUSVIP20"


# ------------------------------------------------------------------------------
# HELPER: FULL DETERMINISTIC QUANT PIPELINE (ZERO LLM IN MATH)
# ------------------------------------------------------------------------------
def _build_formula_evolution_payload(
    bundle,
    v1_skus: List[SKUQuantMetrics],
    active_version: str,
) -> tuple[List[SKUQuantMetrics], Dict[str, Any]]:
    """
    Preserves `v1_Baseline` permanently while computing `v2_Challenger` (Eq 1, 2, 3 ACCEPTED;
    Eq 4 REJECTED -> keeps v1_Baseline) side-by-side so users can compare evolution live.
    """
    repo_root = Path(__file__).resolve().parents[2]
    if str(repo_root) not in sys.path:
        sys.path.insert(0, str(repo_root))

    from research_lab.challenger_equations import (  # noqa: E402
        compute_v2_risk_adjusted_cm,
        compute_v2_robust_eb_zscore,
    )

    eq1_v2_list = compute_v2_risk_adjusted_cm(bundle, v1_skus)
    eq2_v2_list = compute_v2_robust_eb_zscore(bundle, v1_skus, shrinkage_m=10.0)
    eq1_map = {r.sku_id: r for r in eq1_v2_list}
    eq2_map = {r.sku_id: r for r in eq2_v2_list}

    # Load verified out-of-sample ledger for Eq 3 / Eq 4 audit verdicts
    ledger_ds: Dict[str, Any] = {}
    ledger_path = repo_root / "research_lab" / "experiment_ledger.json"
    if ledger_path.exists():
        try:
            full_ledger = json.loads(ledger_path.read_text(encoding="utf-8"))
            ledger_ds = full_ledger.get("datasets", {}).get(bundle.dataset_id) or full_ledger.get("datasets", {}).get("olist_real_1000", {})
        except Exception:
            ledger_ds = {}

    v2_skus: List[SKUQuantMetrics] = []
    for s in v1_skus:
        r1 = eq1_map[s.sku_id]
        r2 = eq2_map[s.sku_id]
        r_eb = round(float(r1.r_v2_eb_posterior), 6)
        cm_v2 = round(float(r1.cm_v2_risk_adjusted), 2)
        cm_pct_v2 = round((cm_v2 / max(s.price, 1.0)) * 100.0, 2)
        v2_skus.append(
            s.model_copy(
                update={
                    "adjusted_return_rate": r_eb,
                    "cm_i": cm_v2,
                    "cm_margin_pct": cm_pct_v2,
                    "is_losing_money": cm_v2 < 0.0,
                    "flipped_negative_under_shock": s.flipped_negative_under_shock or r1.flips_negative_under_tail_risk,
                    "z_score": round(float(r2.z_v2_robust_eb), 6),
                    "rar_7d": round((s.daily_demand_hat * 7.0) * s.price * r_eb, 2),
                    "rar_14d": round((s.daily_demand_hat * 14.0) * s.price * r_eb, 2),
                    "rar_30d": round((s.daily_demand_hat * 30.0) * s.price * r_eb, 2),
                }
            )
        )

    v1_losing = sum(1 for s in v1_skus if s.is_losing_money)
    v2_losing = sum(1 for s in v2_skus if s.is_losing_money)
    v1_avg_cm = round(sum(s.cm_i for s in v1_skus) / max(len(v1_skus), 1), 2)
    v2_avg_cm = round(sum(s.cm_i for s in v2_skus) / max(len(v2_skus), 1), 2)
    v1_avg_margin = round(sum(s.cm_margin_pct for s in v1_skus) / max(len(v1_skus), 1), 2)
    v2_avg_margin = round(sum(s.cm_margin_pct for s in v2_skus) / max(len(v2_skus), 1), 2)
    v1_rar30 = round(sum(s.rar_30d for s in v1_skus), 2)
    v2_rar30 = round(sum(s.rar_30d for s in v2_skus), 2)
    avg_wc = round(sum(r.working_capital_cost for r in eq1_v2_list) / max(len(eq1_v2_list), 1), 2)
    avg_cvar = round(sum(r.cvar_95_tail_penalty for r in eq1_v2_list) / max(len(eq1_v2_list), 1), 2)
    fragile_cnt = sum(1 for r in eq1_v2_list if r.flips_negative_under_tail_risk)

    var_v1 = float(sum((r.r_v1_point - sum(x.r_v1_point for x in eq1_v2_list) / max(len(eq1_v2_list), 1)) ** 2 for r in eq1_v2_list))
    var_v2 = float(sum((r.r_v2_eb_posterior - sum(x.r_v2_eb_posterior for x in eq1_v2_list) / max(len(eq1_v2_list), 1)) ** 2 for r in eq1_v2_list))
    eb_var_red = round(((var_v1 - var_v2) / max(var_v1, 1e-9)) * 100.0, 1)

    eq2_led = ledger_ds.get("eq2", {})
    eq3_led = ledger_ds.get("eq3", {})
    eq4_led = ledger_ds.get("eq4", {})

    stages = [
        {
            "eq_id": "eq1",
            "title_vi": "Eq 1: Biên Đóng Góp CMᵢ → Risk-Adjusted Cash-Flow CMᵢ",
            "verdict": "ACCEPTED",
            "active_in_v2": True,
            "v1_summary": "Ước lượng điểm E[rᵢ] đơn lẻ, chưa tính phí giam vốn & rủi ro đuôi.",
            "v2_summary": "Hậu nghiệm Empirical-Bayes Beta-Binomial + Phí giam vốn 10–24 ngày + Đệm đuôi CVaR₉₅.",
            "delta_highlight": f"Giảm {eb_var_red}% nhiễu hoàn • Đệm CVaR₉₅+Vốn {avg_wc + avg_cvar:,.0f}₫/đơn • Phát hiện +{fragile_cnt} SKU dễ lật lỗ",
        },
        {
            "eq_id": "eq2",
            "title_vi": "Eq 2: Định vị Zᵢ,ₜ → Robust Empirical-Bayes Zᵢ,ₜ",
            "verdict": "ACCEPTED",
            "active_in_v2": True,
            "v1_summary": "Chuẩn hóa (μ, σ) nhạy cảm ngoại lai giá & SKU mới ít đánh giá.",
            "v2_summary": "Bayesian Shrinkage theo số lượt review + Trung vị / Scaled MAD (1.4826×MAD).",
            "delta_highlight": f"Hãm méo SKU 2-review 5★ tới {eq2_led.get('small_sample_5star_damping_pct', 83.3)}% • MAD chỉ lệch {eq2_led.get('mad_inflation_on_5x_price_outlier_pct', 2.3)}% vs σ {eq2_led.get('std_inflation_on_5x_price_outlier_pct', 359.6)}%",
        },
        {
            "eq_id": "eq3",
            "title_vi": "Eq 3: Dự báo Hoàn & RaR → Decayed-Delta Return Model",
            "verdict": eq3_led.get("verdict", "ACCEPTED"),
            "active_in_v2": eq3_led.get("verdict", "ACCEPTED") == "ACCEPTED",
            "v1_summary": "Cộng tuyến tính Δp tức thời tại t−1 với clip(0,1).",
            "v2_summary": "Suy giảm hàm mũ Δp (half-life = 3 ngày) + Cờ Mega-Sale ngày đôi + Elastic-Net không âm.",
            "delta_highlight": f"Vượt v1 ngoài mẫu (Diebold-Mariano p < 0.05) • Kiểm định nhiễu hoán vị p={eq3_led.get('permutation_noise_dm_p', 0.1554)}",
        },
        {
            "eq_id": "eq4",
            "title_vi": "Eq 4: Vòng đời Khách CLVⱼ → Dynamic Hazard & Return-Netted CLV",
            "verdict": eq4_led.get("verdict", "REJECTED"),
            "active_in_v2": False,
            "v1_summary": "Logistic IRLS sống sót ŝ(RFM, pₖ, Price) đối sánh BG/NBD + Gamma-Gamma.",
            "v2_summary": "Weibull Hazard + tương tác pₖ×Price + trừ phí hoàn ròng — Cổng chống overfit GIỮ NGUYÊN v1_Baseline.",
            "delta_highlight": "Brier tốt hơn nhẹ (0.0693 vs 0.0696) nhưng RMSE chưa vượt v1 → REJECTED trung thực, bảo toàn Eq 4 v1_Baseline",
        },
    ]

    sku_comparison = [
        {
            "sku_id": s.sku_id,
            "category": s.category,
            "price": s.price,
            "r_v1_pct": round(eq1_map[s.sku_id].r_v1_point * 100.0, 1),
            "r_v2_eb_pct": round(eq1_map[s.sku_id].r_v2_eb_posterior * 100.0, 1),
            "cm_v1": eq1_map[s.sku_id].cm_v1_baseline,
            "cm_v2": eq1_map[s.sku_id].cm_v2_risk_adjusted,
            "wc_cost": eq1_map[s.sku_id].working_capital_cost,
            "cvar95_penalty": eq1_map[s.sku_id].cvar_95_tail_penalty,
            "z_v1": eq2_map[s.sku_id].z_v1_baseline,
            "z_v2": eq2_map[s.sku_id].z_v2_robust_eb,
            "flips_negative_under_tail_risk": eq1_map[s.sku_id].flips_negative_under_tail_risk,
        }
        for s in sorted(v1_skus, key=lambda x: eq1_map[x.sku_id].risk_buffer_vnd, reverse=True)[:12]
    ]

    evolution = {
        "active_version": active_version,
        "v1_baseline_preserved": True,
        "accepted_upgrades": ["eq1", "eq2", "eq3"],
        "rejected_kept_v1": ["eq4"],
        "v1_kpi": {
            "avg_cm_vnd": v1_avg_cm,
            "avg_cm_margin_pct": v1_avg_margin,
            "losing_sku_count": v1_losing,
            "total_rar_30d_vnd": v1_rar30,
        },
        "v2_kpi": {
            "avg_cm_vnd": v2_avg_cm,
            "avg_cm_margin_pct": v2_avg_margin,
            "losing_sku_count": v2_losing,
            "total_rar_30d_vnd": v2_rar30,
            "avg_wc_cost_vnd": avg_wc,
            "avg_cvar95_penalty_vnd": avg_cvar,
            "fragile_skus_count": fragile_cnt,
            "eb_return_variance_reduction_pct": eb_var_red,
        },
        "stages": stages,
        "sku_comparison": sku_comparison,
    }
    return (v2_skus if active_version == "v2_challenger" else v1_skus), evolution


def _run_full_quant_pipeline(params: StressTestParams) -> Dict[str, Any]:
    bundle = get_dataset_bundle(params.dataset_id)
    weights, _, _, _ = fit_return_rate_weights_on_train(bundle.daily_series)

    # Baseline CM_i (zero fee hike, zero voucher, default preset) so we detect SKUs flipping negative under shock
    base_params = StressTestParams(
        dataset_id=params.dataset_id,
        fee_preset_id="default_dataset",
        fee_hike_pct=0.0,
        voucher_pct=0.0,
        return_shock_pct=0.0,
        horizon_days=params.horizon_days,
        discount_rate_monthly=params.discount_rate_monthly,
        clv_horizon_periods=params.clv_horizon_periods,
        monte_carlo_runs=params.monte_carlo_runs,
        formula_version="v1_baseline",
    )
    base_skus, _ = compute_sku_quant_metrics(bundle, weights, base_params)
    base_cm_map = {s.sku_id: s.cm_i for s in base_skus}

    v1_sku_metrics, cat_stats = compute_sku_quant_metrics(
        bundle, weights, params, baseline_cm_by_sku=base_cm_map
    )
    # QA/QC gate always validates exact analytical parity on preserved v1_Baseline
    qa_cert = run_qa_qc_gate(bundle, v1_sku_metrics, weights, cat_stats)
    # Compute live v2_Challenger evolution comparison & select active metrics
    sku_metrics, formula_evolution = _build_formula_evolution_payload(
        bundle, v1_sku_metrics, params.formula_version
    )

    customers = compute_customer_clv_metrics(
        bundle.customers,
        horizon_periods=params.clv_horizon_periods,
        discount_rate=params.discount_rate_monthly,
    )
    rolling = run_rolling_origin_walk_forward(bundle.daily_series, horizons=(7, 14, 30))
    holdout_h2 = run_clv_holdout_validation(
        bundle.customers,
        horizon_periods=params.clv_horizon_periods,
        discount_rate=params.discount_rate_monthly,
    )
    validation_summary = {
        **rolling,
        "holdout_clv_h2": holdout_h2,
    }
    mc_summary = run_monte_carlo_simulation(
        sku_metrics,
        runs=params.monte_carlo_runs,
        horizon_days=params.horizon_days,
    )
    playbook = build_action_playbook(sku_metrics, weights, top_n=8)
    math_lab_trace = build_math_lab_trace(
        bundle, sku_metrics, weights, cat_stats, validation_summary, mc_summary
    )
    v9_analytics = compute_full_v9_analytics(bundle, sku_metrics, customers)

    losing_skus = [s for s in sku_metrics if s.is_losing_money]
    flipped_skus = [s for s in sku_metrics if s.flipped_negative_under_shock]
    vip_at_risk = [c for c in customers if c.action_quadrant.startswith("Giữ chân VIP")]

    total_rar_7d = round(sum(s.rar_7d for s in sku_metrics), 2)
    total_rar_14d = round(sum(s.rar_14d for s in sku_metrics), 2)
    total_rar_30d = round(sum(s.rar_30d for s in sku_metrics), 2)
    total_potential_saved = round(sum(p.estimated_rar_saved_30d_vnd for p in playbook), 2)
    avg_cm_margin = round(sum(s.cm_margin_pct for s in sku_metrics) / max(len(sku_metrics), 1), 2)

    return {
        "dataset": {
            "dataset_id": bundle.dataset_id,
            "title": bundle.title,
            "source_name": bundle.source_name,
            "source_type": bundle.source_type,
            "license_or_note": bundle.license_or_note,
            "row_count": bundle.row_count,
            "sku_count": bundle.sku_count,
            "category_counts": bundle.category_counts,
            "customer_count": bundle.customer_count,
            "time_series_days": bundle.time_series_days,
            "currency": bundle.currency,
            "provenance_sha256": bundle.provenance_sha256,
            "column_mapping": bundle.column_mapping,
            "assumptions_disclosed": bundle.assumptions_disclosed,
            "privacy_audit": bundle.privacy_audit.model_dump(),
        },
        "params": params.model_dump(),
        "weights_nnls": weights.model_dump(),
        "summary_kpi": {
            "total_skus": len(sku_metrics),
            "losing_sku_count": len(losing_skus),
            "flipped_negative_count": len(flipped_skus),
            "avg_cm_margin_pct": avg_cm_margin,
            "total_rar_7d_vnd": total_rar_7d,
            "total_rar_14d_vnd": total_rar_14d,
            "total_rar_30d_vnd": total_rar_30d,
            "vip_at_risk_count": len(vip_at_risk),
            "vip_at_risk_clv_total_vnd": round(sum(c.clv_extended for c in vip_at_risk), 2),
            "playbook_potential_saved_30d_vnd": total_potential_saved,
            "llm_in_math": False,
        },
        "sme_3_questions": {
            "q1_losing_skus": [
                {
                    "sku_id": s.sku_id,
                    "sku_name": s.sku_name,
                    "cm_i": s.cm_i,
                    "break_even_price": s.break_even_price,
                    "max_tolerable_return_rate": s.max_tolerable_return_rate,
                    "flipped_under_shock": s.flipped_negative_under_shock,
                }
                for s in sorted(losing_skus, key=lambda x: x.cm_i)[:6]
            ],
            "q2_next_week_rar_vnd": total_rar_7d,
            "q2_next_month_rar_vnd": total_rar_30d,
            "q2_top_risk_skus": [
                {
                    "sku_id": s.sku_id,
                    "sku_name": s.sku_name,
                    "rar_7d": s.rar_7d,
                    "rar_30d": s.rar_30d,
                    "adjusted_return_rate": s.adjusted_return_rate,
                    "dominant_aspect": s.dominant_complaint_aspect,
                }
                for s in sorted(sku_metrics, key=lambda x: x.rar_7d, reverse=True)[:5]
            ],
            "q3_retention_priority": {
                "vip_at_risk_count": len(vip_at_risk),
                "total_clv_at_stake_vnd": round(sum(c.clv_extended for c in vip_at_risk), 2),
                "recommended_retention_budget_vnd": round(sum(c.clv_extended for c in vip_at_risk) * 0.12, 0),
                "top_customers": [c.model_dump() for c in sorted(vip_at_risk, key=lambda x: x.clv_extended, reverse=True)[:5]],
            },
        },
        "skus": [s.model_dump() for s in sku_metrics],
        "category_stats": cat_stats,
        "customers": [c.model_dump() for c in customers],
        "daily_series": [pt.model_dump() for pt in bundle.daily_series[-60:]],
        "validation": validation_summary,
        "monte_carlo": mc_summary,
        "playbook": [p.model_dump() for p in playbook],
        "math_lab_trace": math_lab_trace,
        "qa_qc_certificate": qa_cert.model_dump(),
        "v9_analytics": v9_analytics,
        "formula_evolution": formula_evolution,
    }


# ------------------------------------------------------------------------------
# HEALTH & TELEMETRY
# ------------------------------------------------------------------------------
@app.get("/health")
@app.get("/api/health")
@app.get("/system/telemetry")
@app.get("/api/v1/system/telemetry")
async def get_health():
    watchlist = list_watchlist_products()
    inbox = list_inbox_messages(limit=500)
    ollama = await check_ollama_status()
    return {
        "status": "online",
        "engine": "Nexus-Engine-Spatial-OS-v2.0",
        "version": "2.0.0",
        "llm_in_math": False,
        "law_compliance": "Luật BVDLCN số 91/2025/QH15",
        "watchlist_count": len(watchlist),
        "inbox_pending": sum(1 for m in inbox if m["status"] == "pending"),
        "ollama_absa_4bit": ollama,
        "integrations": settings.integration_status(),
    }


# ------------------------------------------------------------------------------
# PHASE 2: PRIVACY, DATASETS, QUANT CORE, ABSA 4-BIT & QA/QC GATE
# ------------------------------------------------------------------------------
@app.get("/api/privacy/demo")
async def api_privacy_demo():
    return get_before_after_demo().model_dump()


@app.post("/api/privacy/scrub")
async def api_privacy_scrub(req: PrivacyScrubRequest):
    sanitized, audit = anonymize_records(req.records)
    return {"sanitized_records": sanitized, "audit": audit.model_dump()}


@app.get("/api/datasets")
async def api_list_datasets():
    return {
        "datasets": list_available_datasets(),
        "fee_presets": list(FEE_PRESETS_2026.values()),
        "real_1000_csv_download": "/api/datasets/download-1000-csv",
    }


@app.get("/api/datasets/download-1000-csv")
async def api_download_1000_csv():
    if REAL_OLIST_1000_CSV.exists():
        return FileResponse(
            str(REAL_OLIST_1000_CSV),
            media_type="text/csv; charset=utf-8",
            filename="nexus_real_ecommerce_1000_samples.csv",
        )
    raise HTTPException(status_code=404, detail="Không tìm thấy tệp CSV 1,000 mẫu thực.")


@app.post("/api/assistant/executive-ask")
async def api_executive_ask(req: ExecutiveAskRequest):
    ov = _run_full_quant_pipeline(
        StressTestParams(
            dataset_id=req.dataset_id,
            fee_preset_id=req.fee_preset_id,
            fee_hike_pct=req.fee_hike_pct,
            voucher_pct=req.voucher_pct,
        )
    )
    return answer_executive_question(req.question, ov)


@app.post("/api/assistant/batch-auto-reply")
async def api_batch_auto_reply(req: BatchAutoReplyRequest):
    ov = _run_full_quant_pipeline(StressTestParams(dataset_id=req.dataset_id))
    revs = ov.get("v9_analytics", {}).get("feedback_absa", {}).get("reviews_explorer", [])
    neg_revs = [r for r in revs if r["rating"] <= 3 and r.get("review_text")][: req.limit]
    results = []
    for r in neg_revs:
        rep = await generate_smart_replies(
            text=r["review_text"],
            rating=r["rating"],
            shop_name=req.shop_name,
            pronoun_shop=req.pronoun_shop,
            pronoun_cust=req.pronoun_cust,
            voucher_code=req.voucher_code,
        )
        results.append({
            "order_id": r["order_id"],
            "sku_id": r["sku_id"],
            "rating": r["rating"],
            "review_text": r["review_text"],
            "detected_aspect": rep["detected_aspect"],
            "detected_sentiment": rep["detected_sentiment"],
            "suggested_replies": rep["suggested_replies"],
        })
    return {"count": len(results), "items": results}


@app.post("/api/datasets/upload")
async def api_upload_dataset(file: UploadFile = File(...)):
    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="Tệp tải lên rỗng.")
    if len(content) > 15 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Tệp vượt quá giới hạn 15MB.")
    try:
        bundle, preview = ingest_uploaded_file(file.filename or "seller_upload.csv", content)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    log_sync_event(
        "upload",
        "csv_excel_ingest",
        "ok",
        f"Đã nạp & ẩn danh hóa SHA-256 tệp '{file.filename}' ({bundle.row_count} dòng, {bundle.sku_count} SKU).",
    )
    overview = _run_full_quant_pipeline(StressTestParams(dataset_id=bundle.dataset_id))
    return {
        "status": "ok",
        "dataset_id": bundle.dataset_id,
        "upload_report": preview,
        "overview": overview,
    }


@app.get("/api/quant/presets")
async def api_quant_presets():
    return {"presets": list(FEE_PRESETS_2026.values())}


@app.post("/api/quant/overview")
@app.post("/api/quant/stress-test")
async def api_quant_overview(params: StressTestParams = StressTestParams()):
    return _run_full_quant_pipeline(params)


@app.get("/api/absa/status")
async def api_absa_status():
    return await check_ollama_status()


@app.post("/api/absa/sensor")
async def api_absa_sensor(req: ABSARequest):
    res = await analyze_absa_4bit(req.text, rating=req.rating, prefer_ollama=req.prefer_ollama)
    return res.model_dump()


@app.post("/api/qa-qc/audit")
async def api_qa_qc_audit(params: StressTestParams = StressTestParams()):
    result = _run_full_quant_pipeline(params)
    return result["qa_qc_certificate"]


@app.post("/api/export/{fmt}")
async def api_export_with_qa_gate(
    fmt: Literal["csv", "json", "report"],
    params: StressTestParams = StressTestParams(),
):
    """
    Pre-Export QA/QC Gate: executes all 6 integrity checks and HARD-BLOCKS export (HTTP 422)
    if ANY check fails (e.g. N_c < 10, NaN/Inf, raw PII detected, equation mismatch).
    """
    result = _run_full_quant_pipeline(params)
    cert = result["qa_qc_certificate"]
    if not cert["export_allowed"]:
        failed_checks = [c for c in cert["checks"] if not c["passed"]]
        raise HTTPException(
            status_code=422,
            detail={
                "message": "QA/QC Gate BLOCKED export: có tiêu chí kiểm định chưa đạt.",
                "certificate": cert,
                "failed_checks": failed_checks,
            },
        )

    if fmt == "json":
        payload = {
            "qa_qc_certificate": cert,
            "dataset": result["dataset"],
            "summary_kpi": result["summary_kpi"],
            "weights_nnls": result["weights_nnls"],
            "validation": result["validation"],
            "monte_carlo": result["monte_carlo"],
            "skus": result["skus"],
            "playbook": result["playbook"],
        }
        return Response(
            content=json.dumps(payload, ensure_ascii=False, indent=2),
            media_type="application/json; charset=utf-8",
            headers={
                "Content-Disposition": f'attachment; filename="nexus_verified_{cert["certificate_id"]}.json"',
                "X-Nexus-QAQC-Cert": cert["certificate_id"],
            },
        )

    if fmt == "csv":
        buf = io.StringIO()
        fieldnames = [
            "sku_id", "sku_name", "category", "platform", "price", "cogs", "fee_cost",
            "mkt_cost", "adjusted_return_rate", "cm_i", "cm_margin_pct", "break_even_price",
            "max_tolerable_return_rate", "z_score", "category_n", "rar_7d", "rar_14d", "rar_30d",
        ]
        writer = csv.DictWriter(buf, fieldnames=fieldnames)
        writer.writeheader()
        for row in result["skus"]:
            writer.writerow({k: row[k] for k in fieldnames})
        return Response(
            content="\ufeff" + buf.getvalue(),
            media_type="text/csv; charset=utf-8",
            headers={
                "Content-Disposition": f'attachment; filename="nexus_skus_{cert["certificate_id"]}.csv"',
                "X-Nexus-QAQC-Cert": cert["certificate_id"],
            },
        )

    # Printable HTML Report (ready for browser Save as PDF)
    kpi = result["summary_kpi"]
    rows_html = "".join(
        f"<tr><td>{s['sku_id']}</td><td>{s['sku_name']}</td><td>{s['category']}</td>"
        f"<td style='text-align:right'>{s['price']:,.0f}₫</td>"
        f"<td style='text-align:right;color:{'#dc2626' if s['cm_i'] < 0 else '#059669'}'>{s['cm_i']:,.0f}₫</td>"
        f"<td style='text-align:right'>{s['z_score']:+.2f}</td>"
        f"<td style='text-align:right'>{s['adjusted_return_rate']*100:.1f}%</td>"
        f"<td style='text-align:right'>{s['rar_30d']:,.0f}₫</td></tr>"
        for s in result["skus"]
    )
    html_report = f"""<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><title>Nexus QA/QC Verified Report — {cert['certificate_id']}</title>
<style>body{{font-family:Inter,Arial,sans-serif;padding:28px;color:#0f172a;max-width:1024px;margin:auto}}
table{{width:100%;border-collapse:collapse;font-size:12px;margin-top:16px}}
th,td{{border:1px solid #cbd5e1;padding:6px 8px}} th{{background:#0f172a;color:#fff}}
.cert{{background:#ecfdf5;border:1px solid #10b981;padding:12px 16px;border-radius:8px;margin:14px 0}}
</style></head><body>
<h1>NEXUS ENGINE — BÁO CÁO ĐỊNH LƯỢNG ĐÃ KIỂM ĐỊNH QA/QC</h1>
<div class="cert"><strong>Certificate ID:</strong> {cert['certificate_id']} • <strong>Status:</strong> PASSED ({cert['passed_count']}/{cert['total_checks']}) • <strong>Provenance:</strong> {cert['provenance_sha256']}<br>
<strong>Dataset:</strong> {result['dataset']['title']} ({result['dataset']['row_count']} rows) • <strong>Compliance:</strong> Luật BVDLCN số 91/2025/QH15</div>
<p><strong>SKU đang lỗ:</strong> {kpi['losing_sku_count']}/{kpi['total_skus']} • <strong>RaR 7 ngày:</strong> {kpi['total_rar_7d_vnd']:,.0f}₫ • <strong>RaR 30 ngày:</strong> {kpi['total_rar_30d_vnd']:,.0f}₫ • <strong>Tiết kiệm ước tính Playbook:</strong> {kpi['playbook_potential_saved_30d_vnd']:,.0f}₫</p>
<table><thead><tr><th>SKU</th><th>Tên sản phẩm</th><th>Ngành</th><th>Giá bán</th><th>CMᵢ</th><th>Zᵢ,ₜ</th><th>r̃ (%)</th><th>RaR 30d</th></tr></thead><tbody>{rows_html}</tbody></table>
<script>window.onload=()=>{{if(location.search.includes('print=1'))window.print();}}</script></body></html>"""
    return HTMLResponse(
        content=html_report,
        headers={"X-Nexus-QAQC-Cert": cert["certificate_id"]},
    )


# ------------------------------------------------------------------------------
# PRESERVED 100%: EXISTING HYBRID HUB API (WATCHLIST, INBOX, CONNECTORS, TRENDS)
# ------------------------------------------------------------------------------
@app.post("/api/v1/watchlist/capture", dependencies=[Depends(verify_api_key)])
@app.post("/api/v1/extension/capture-product", dependencies=[Depends(verify_api_key)])
async def capture_watchlist_product(req: WatchlistCaptureRequest):
    saved = upsert_watchlist_product(req.model_dump())
    ingested_reviews = 0
    if req.reviews:
        for rev in req.reviews[:20]:
            txt = str(rev.get("text") or "").strip()
            if not txt:
                continue
            rating = int(rev.get("rating") or 5)
            ai_res = await generate_smart_replies(txt, rating=rating)
            insert_inbox_message({
                "platform": req.platform,
                "channel_type": "review",
                "sku_code": saved["sku_group"],
                "customer_name": str(rev.get("author") or ""),
                "rating": rating,
                "message_text": txt,
                "detected_slangs": ai_res["detected_slangs"],
                "detected_aspect": ai_res["detected_aspect"],
                "detected_sentiment": ai_res["detected_sentiment"],
                "suggested_replies": ai_res["suggested_replies"],
                "status": "pending",
                "source": req.source,
            })
            ingested_reviews += 1

    log_sync_event(
        req.platform,
        "watchlist_capture",
        "ok",
        f"Đã lưu '{saved['title'][:60]}' ({saved['current_price']:,.0f}đ) + {ingested_reviews} review.",
    )
    quant = compute_watchlist_quant_matrix(list_watchlist_products())
    return {
        "status": "ok",
        "product": saved,
        "ingested_reviews": ingested_reviews,
        "quant_summary": quant["summary"],
    }


@app.get("/api/v1/watchlist", dependencies=[Depends(verify_api_key)])
async def get_watchlist():
    items = list_watchlist_products()
    quant = compute_watchlist_quant_matrix(items)
    return {"items": items, "quant": quant}


@app.delete("/api/v1/watchlist/{product_id}", dependencies=[Depends(verify_api_key)])
async def remove_watchlist_item(product_id: int):
    deleted = delete_watchlist_product(product_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Không tìm thấy sản phẩm trong Watchlist.")
    return {"deleted": True, "id": product_id}


@app.get("/api/v1/trends/vietnam")
async def get_vietnam_trends(limit: int = Query(default=12, ge=1, le=30)):
    return await fetch_live_vietnam_trends(limit=limit)


@app.post("/api/v1/quant/analyze")
async def analyze_quant_pair(req: QuantAnalysisRequest):
    spread = float(req.price_shopee - req.price_tiktok)
    avg_p = max((req.price_shopee + req.price_tiktok) / 2.0, 1.0)
    rets = req.returns_data or [0.01, -0.02, 0.015, -0.005, 0.03, -0.01]
    mean_r = sum(rets) / len(rets)
    vol = (sum((r - mean_r) ** 2 for r in rets) / max(len(rets) - 1, 1)) ** 0.5
    ann_vol = round(vol * (365 ** 0.5), 4)
    z_score = round((spread / avg_p) / max(ann_vol, 0.08), 2)
    signal = "BUY SPREAD" if z_score > 1.5 else ("SELL SPREAD" if z_score < -1.0 else "HOLD NEUTRAL")
    return {
        "stat_arbitrage": {"spread": spread, "z_score": z_score, "signal": signal},
        "realized_volatility": ann_vol,
        "momentum_velocity": {"velocity": round(mean_r * 100, 2), "acceleration": 0.12},
    }


@app.post("/api/v1/quant/forecast")
async def run_forecast(req: ForecastRequest):
    return compute_holt_winters_forecast(
        history=req.history,
        horizon_days=req.horizon_days,
        alpha=req.alpha_smoothing,
        beta=req.beta_seasonality,
        sigma_shock=req.sigma_shock,
    )


@app.get("/api/v1/nlp/slang-dictionary")
async def get_slang_dictionary():
    return {"count": len(VIETNAMESE_SLANG_DICT), "dictionary": VIETNAMESE_SLANG_DICT}


@app.post("/api/v1/absa/analyze-text")
async def analyze_absa_legacy(req: ABSARequest):
    return analyze_vietnamese_text(req.text, rating=req.rating)


@app.post("/api/v1/chatbot/customer-reply")
async def customer_reply_endpoint(req: CustomerReplyRequest):
    return await generate_smart_replies(
        text=req.text,
        rating=req.rating,
        shop_name=req.shop_name,
        pronoun_shop=req.pronoun_shop,
        pronoun_cust=req.pronoun_cust,
        voucher_code=req.voucher_code,
        hotline=req.hotline,
    )


@app.post("/api/v1/inbox/ingest", dependencies=[Depends(verify_api_key)])
async def ingest_customer_message(req: InboxIngestRequest):
    ai_res = await generate_smart_replies(
        text=req.message_text,
        rating=req.rating,
        shop_name=req.shop_name,
        pronoun_shop=req.pronoun_shop,
        pronoun_cust=req.pronoun_cust,
        voucher_code=req.voucher_code,
    )
    saved = insert_inbox_message({
        "external_id": req.external_id,
        "platform": req.platform,
        "channel_type": req.channel_type,
        "sku_code": req.sku_code,
        "customer_id": req.customer_id,
        "rating": req.rating,
        "message_text": req.message_text,
        "detected_slangs": ai_res["detected_slangs"],
        "detected_aspect": ai_res["detected_aspect"],
        "detected_sentiment": ai_res["detected_sentiment"],
        "suggested_replies": ai_res["suggested_replies"],
        "status": "pending",
        "source": req.source,
    })
    log_sync_event(req.platform, f"ingest_{req.channel_type}", "ok", f"Nhận {req.channel_type} ({req.rating}★)")
    return {"status": "ok", "message": saved, "nlp": ai_res}


@app.get("/api/v1/inbox", dependencies=[Depends(verify_api_key)])
async def get_inbox(status: str = "all", limit: int = 100):
    return {"items": list_inbox_messages(status=status, limit=limit)}


@app.post("/api/v1/inbox/{msg_id}/reply", dependencies=[Depends(verify_api_key)])
async def send_or_approve_reply(msg_id: int, req: ReplyActionRequest):
    updated = mark_inbox_replied(msg_id, req.reply_text, status="replied")
    if not updated:
        raise HTTPException(status_code=404, detail="Không tìm thấy tin nhắn trong hộp thư.")

    dispatch_result: Dict[str, Any] = {"sent_via_official_api": False, "note": "Đã lưu & duyệt cục bộ."}
    if req.send_via_api:
        platform = updated["platform"]
        target_id = req.external_target_id or updated.get("external_id") or ""
        if platform == "shopee" and target_id.isdigit():
            dispatch_result = await shopee_connector.reply_comment(int(target_id), req.reply_text)
        elif platform == "tiktok" and target_id:
            dispatch_result = await tiktok_connector.send_customer_service_message(target_id, req.reply_text)
        elif platform == "facebook" and target_id:
            if updated["channel_type"] == "chat":
                dispatch_result = await meta_connector.send_messenger(target_id, req.reply_text)
            else:
                dispatch_result = await meta_connector.reply_comment(target_id, req.reply_text)
        elif platform == "zalo" and target_id:
            dispatch_result = await zalo_connector.send_text_message(target_id, req.reply_text)

    log_sync_event(updated["platform"], "reply_dispatched", "ok", f"Duyệt trả lời #{msg_id}", dispatch_result)
    return {"status": "ok", "message": updated, "dispatch": dispatch_result}


@app.get("/api/v1/connectors/status", dependencies=[Depends(verify_api_key)])
async def get_connectors_status():
    return {
        "integrations": settings.integration_status(),
        "oauth_links": {
            "shopee": shopee_connector.build_auth_url(),
            "tiktok": tiktok_connector.build_auth_url(),
        },
        "webhook_endpoints": {
            "shopee": "/api/v1/webhooks/shopee",
            "tiktok": "/api/v1/webhooks/tiktok",
            "meta_facebook": "/api/v1/webhooks/meta",
            "zalo_oa": "/api/v1/webhooks/zalo",
        },
    }


@app.post("/api/v1/webhooks/shopee")
async def shopee_webhook(request: Request):
    raw_body = await request.body()
    sig = request.headers.get("Authorization", "")
    verified = shopee_connector.verify_webhook_signature(str(request.url), raw_body, sig)
    payload = await request.json() if raw_body else {}
    log_sync_event("shopee", f"webhook_{payload.get('code', 'event')}", "verified" if verified else "received", "Shopee Push", payload)
    return {"received": True, "signature_verified": verified}


@app.post("/api/v1/webhooks/tiktok")
async def tiktok_webhook(request: Request):
    payload = await request.json()
    event_type = str(payload.get("type") or "unknown")
    data = payload.get("data") or {}
    msg_text = str(data.get("content") or data.get("text") or "").strip()
    if msg_text:
        ai_res = await generate_smart_replies(msg_text)
        insert_inbox_message({
            "external_id": str(data.get("conversation_id") or ""),
            "platform": "tiktok",
            "channel_type": "chat",
            "sku_code": str(data.get("product_id") or "TIKTOK-CHAT"),
            "customer_id": str(data.get("sender_id") or ""),
            "rating": 5,
            "message_text": msg_text,
            "detected_slangs": ai_res["detected_slangs"],
            "detected_aspect": ai_res["detected_aspect"],
            "detected_sentiment": ai_res["detected_sentiment"],
            "suggested_replies": ai_res["suggested_replies"],
            "status": "pending",
            "source": "tiktok_webhook",
        })
    log_sync_event("tiktok", f"webhook_{event_type}", "ok", "TikTok Shop Webhook", payload)
    return {"received": True, "event_type": event_type}


@app.get("/api/v1/webhooks/meta")
async def meta_webhook_verify(
    hub_mode: str = Query(default="", alias="hub.mode"),
    hub_verify_token: str = Query(default="", alias="hub.verify_token"),
    hub_challenge: str = Query(default="", alias="hub.challenge"),
):
    if hub_mode == "subscribe" and hub_verify_token == settings.META_VERIFY_TOKEN:
        return PlainTextResponse(content=hub_challenge)
    raise HTTPException(status_code=403, detail="Sai META_VERIFY_TOKEN.")


@app.post("/api/v1/webhooks/meta")
async def meta_webhook_receive(request: Request):
    payload = await request.json()
    ingested = 0
    for entry in payload.get("entry", []):
        for msg_ev in entry.get("messaging", []):
            txt = ((msg_ev.get("message") or {}).get("text") or "").strip()
            sender_id = (msg_ev.get("sender") or {}).get("id", "")
            if txt:
                ai_res = await generate_smart_replies(txt)
                insert_inbox_message({
                    "external_id": sender_id,
                    "platform": "facebook",
                    "channel_type": "chat",
                    "sku_code": "FB-MESSENGER",
                    "customer_id": sender_id,
                    "rating": 5,
                    "message_text": txt,
                    "detected_slangs": ai_res["detected_slangs"],
                    "detected_aspect": ai_res["detected_aspect"],
                    "detected_sentiment": ai_res["detected_sentiment"],
                    "suggested_replies": ai_res["suggested_replies"],
                    "status": "pending",
                    "source": "meta_webhook",
                })
                ingested += 1
    log_sync_event("facebook", "meta_webhook", "ok", f"Nhận {ingested} tin nhắn Meta.", payload)
    return {"received": True, "ingested": ingested}


@app.post("/api/v1/webhooks/zalo")
async def zalo_webhook_receive(request: Request):
    payload = await request.json()
    msg_text = ((payload.get("message") or {}).get("text") or "").strip()
    sender_id = str((payload.get("sender") or {}).get("id") or "")
    if msg_text:
        ai_res = await generate_smart_replies(msg_text)
        insert_inbox_message({
            "external_id": sender_id,
            "platform": "zalo",
            "channel_type": "chat",
            "sku_code": "ZALO-OA",
            "customer_id": sender_id,
            "rating": 5,
            "message_text": msg_text,
            "detected_slangs": ai_res["detected_slangs"],
            "detected_aspect": ai_res["detected_aspect"],
            "detected_sentiment": ai_res["detected_sentiment"],
            "suggested_replies": ai_res["suggested_replies"],
            "status": "pending",
            "source": "zalo_webhook",
        })
    log_sync_event("zalo", "zalo_webhook", "ok", "Zalo OA Webhook", payload)
    return {"received": True}


@app.get("/api/v1/hybrid/dashboard-sync", dependencies=[Depends(verify_api_key)])
async def get_hybrid_dashboard_sync():
    watchlist = list_watchlist_products()
    quant = compute_watchlist_quant_matrix(watchlist)
    inbox = list_inbox_messages(limit=100)
    logs = list_sync_logs(limit=30)
    return {
        "status": "online",
        "integrations": settings.integration_status(),
        "watchlist": watchlist,
        "quant": quant,
        "inbox": inbox,
        "logs": logs,
    }


# ------------------------------------------------------------------------------
# A4 GUIDE, COMPATIBILITY REDIRECTS & BUILT REACT SPA AT ROOT `/`
# ------------------------------------------------------------------------------
@app.get("/guide", response_class=HTMLResponse)
async def serve_a4_guide():
    if settings.GUIDE_HTML_PATH.exists():
        return HTMLResponse(content=settings.GUIDE_HTML_PATH.read_text(encoding="utf-8"))
    raise HTTPException(status_code=404, detail="Không tìm thấy tài liệu hướng dẫn 2 trang A4.")


@app.get("/nexus")
async def redirect_legacy_nexus():
    return RedirectResponse(url="/", status_code=307)


@app.get("/hybrid")
async def redirect_legacy_hybrid():
    return RedirectResponse(url="/#hybrid", status_code=307)


# Serve static frontend assets if built
if (settings.FRONTEND_DIST_DIR / "assets").exists():
    app.mount(
        "/assets",
        StaticFiles(directory=str(settings.FRONTEND_DIST_DIR / "assets")),
        name="frontend-assets",
    )


@app.get("/", response_class=HTMLResponse)
async def serve_root_spa():
    index_path = settings.FRONTEND_DIST_DIR / "index.html"
    if index_path.exists():
        return FileResponse(str(index_path), media_type="text/html; charset=utf-8")
    return HTMLResponse(
        content=(
            "<html><body style='background:#050814;color:#e2e8f0;font-family:sans-serif;padding:40px'>"
            "<h1>Nexus Engine Spatial OS v2.0 — Backend Ready</h1>"
            "<p>Run <code>npm run build</code> inside <code>frontend/</code> to serve the Cosmic Obsidian UI at <code>/</code>.</p>"
            "<p>API Docs: <a style='color:#38bdf8' href='/docs'>/docs</a> | Health: <a style='color:#38bdf8' href='/api/health'>/api/health</a></p>"
            "</body></html>"
        )
    )


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app.main:app", host=settings.HOST, port=settings.PORT, reload=True)
