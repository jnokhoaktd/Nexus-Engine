"""
Nexus Engine — v2_Challenger Mathematical Formulations (Pure Python + NumPy + Pydantic v2)
=========================================================================================
Strictly preserves the official 4 HUB equations as `v1_Baseline` in `backend/app/quant_core.py`.
Implements 4 mathematically upgraded `v2_Challenger` models:
  1. Eq 1 v2: Risk-Adjusted Cash-Flow CM_i (Empirical-Bayes Beta-Binomial + Working-Capital Cash-Lock + CVaR_95 Tail Penalty)
  2. Eq 2 v2: Robust Empirical-Bayes Z_{i,t} (Review-Count Shrinkage on S_qual + Median / Scaled MAD)
  3. Eq 3 v2: Logit-Link Decayed-Delta Return Model (Exponential Half-Life Decay + Double-Day Sale Indicator + Non-Negative L1/L2)
  4. Eq 4 v2: Dynamic Hazard-Rate & Return-Netted CLV_j (Discrete-Time Weibull/Logistic Hazard + Complaint×Price Interaction)

Zero PII, zero LLM in math, zero future leakage.
"""
from __future__ import annotations

import math
import sys
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import numpy as np
from pydantic import BaseModel

ROOT_DIR = Path(__file__).resolve().parents[1]
BACKEND_DIR = ROOT_DIR / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.datasets import CustomerRecord, DailySeriesPoint, DatasetBundle, SKURecord  # noqa: E402
from app.quant_core import (  # noqa: E402
    ASPECT_KEYS,
    SKUQuantMetrics,
    StressTestParams,
    compute_bgnbd_gamma_gamma_clv,
    fit_holt_winters_additive,
    forecast_holt_winters,
)


def _sigmoid_arr(x: np.ndarray) -> np.ndarray:
    return 1.0 / (1.0 + np.exp(-np.clip(x, -25.0, 25.0)))


def _sigmoid_scalar(x: float) -> float:
    return 1.0 / (1.0 + math.exp(-max(-25.0, min(25.0, x))))


def _logit_arr(p: np.ndarray, eps: float = 1e-4) -> np.ndarray:
    p_c = np.clip(p, eps, 1.0 - eps)
    return np.log(p_c / (1.0 - p_c))


def _logit_scalar(p: float, eps: float = 1e-4) -> float:
    p_c = max(eps, min(1.0 - eps, p))
    return math.log(p_c / (1.0 - p_c))


def _is_double_day_sale(date_str: str) -> float:
    """Detects Southeast Asian / global mega-sale dates (1/1, 2/2, ..., 11/11, 12/12, Black Friday)."""
    parts = str(date_str or "").split("-")
    if len(parts) < 3:
        return 0.0
    try:
        m = int(parts[1])
        d = int(parts[2][:2])
    except ValueError:
        return 0.0
    if m == d:
        return 1.0
    if m == 11 and 24 <= d <= 28:  # Black Friday window
        return 1.0
    return 0.0


# ==============================================================================
# EQUATION 1 UPGRADE: RISK-ADJUSTED CASH-FLOW CM_i (v2_Challenger)
# ==============================================================================
class RiskAdjustedCMv2(BaseModel):
    sku_id: str
    category: str
    price: float
    sample_orders_n: int
    r_v1_point: float
    r_v2_eb_posterior: float
    working_capital_cost: float
    cvar_95_tail_penalty: float
    cm_v1_baseline: float
    cm_v2_risk_adjusted: float
    risk_buffer_vnd: float
    flips_negative_under_tail_risk: bool


def compute_v2_risk_adjusted_cm(
    bundle: DatasetBundle,
    v1_skus: List[SKUQuantMetrics],
    eb_prior_strength: float = 12.0,
    annual_cost_of_capital: float = 0.12,
    settlement_hold_days: float = 10.0,
    return_cycle_days: float = 24.0,
    mc_runs: int = 2000,
    seed: int = 202604,
) -> List[RiskAdjustedCMv2]:
    """
    Upgrades Eq 1 (CM_i) with:
      1. Empirical-Bayes Beta-Binomial posterior return rate r_hat_EB
      2. Working-Capital Cash-Lock Cost: P_i * r_daily * (T_settlement + r_hat_EB * T_return_cycle)
      3. 95% Tail-Risk Penalty (CVaR_95) from Monte Carlo Beta posterior return shocks
    """
    # Count real observed orders per SKU if raw_rows exist
    raw_counts: Dict[str, int] = {}
    for row in bundle.raw_rows or []:
        sid = str(row.get("sku_id") or "")
        if sid:
            raw_counts[sid] = raw_counts.get(sid, 0) + 1

    # Category Empirical-Bayes prior means
    cat_rates: Dict[str, List[float]] = {}
    for m in v1_skus:
        cat_rates.setdefault(m.category, []).append(m.adjusted_return_rate)
    cat_prior_mean = {c: float(np.mean(vals)) for c, vals in cat_rates.items()}

    r_daily = annual_cost_of_capital / 365.0
    rng = np.random.default_rng(seed)
    out: List[RiskAdjustedCMv2] = []

    for m in v1_skus:
        n_obs = raw_counts.get(m.sku_id, max(5, int(round(m.daily_demand_hat * 30.0))))
        mu_c = max(0.01, min(0.90, cat_prior_mean.get(m.category, 0.10)))
        alpha_0 = mu_c * eb_prior_strength
        beta_0 = (1.0 - mu_c) * eb_prior_strength

        k_ret = m.adjusted_return_rate * n_obs
        alpha_post = alpha_0 + k_ret
        beta_post = beta_0 + max(0.0, n_obs - k_ret)
        r_eb = float(alpha_post / max(alpha_post + beta_post, 1e-9))

        # Working capital cash-lock cost across Shopee/TikTok settlement + return cycle
        wc_cost = m.price * r_daily * (settlement_hold_days + r_eb * return_cycle_days)

        # Monte Carlo Beta posterior draws for exact 95% CVaR tail-risk penalty
        draws = rng.beta(max(alpha_post, 0.5), max(beta_post, 0.5), size=mc_runs)
        var_95_r = float(np.percentile(draws, 95))
        cvar_95_r = float(np.mean(draws[draws >= var_95_r]))
        tail_penalty = max(0.0, cvar_95_r - r_eb) * m.return_logistics_cost

        cm_v2 = m.price - (m.cogs + m.fee_cost + m.mkt_cost + r_eb * m.return_logistics_cost + wc_cost + tail_penalty)
        out.append(
            RiskAdjustedCMv2(
                sku_id=m.sku_id,
                category=m.category,
                price=m.price,
                sample_orders_n=int(n_obs),
                r_v1_point=round(m.adjusted_return_rate, 6),
                r_v2_eb_posterior=round(r_eb, 6),
                working_capital_cost=round(wc_cost, 2),
                cvar_95_tail_penalty=round(tail_penalty, 2),
                cm_v1_baseline=round(m.cm_i, 2),
                cm_v2_risk_adjusted=round(cm_v2, 2),
                risk_buffer_vnd=round(m.cm_i - cm_v2, 2),
                flips_negative_under_tail_risk=bool(m.cm_i >= 0.0 and cm_v2 < 0.0),
            )
        )
    return out


# ==============================================================================
# EQUATION 2 UPGRADE: ROBUST EMPIRICAL-BAYES Z_{i,t} (v2_Challenger)
# ==============================================================================
class RobustEBZScorev2(BaseModel):
    sku_id: str
    category: str
    review_count_n: int
    raw_quality: float
    eb_shrunk_quality: float
    price: float
    z_v1_baseline: float
    z_v2_robust_eb: float
    z_shift_from_shrinkage_mad: float


def _robust_scale_mad(arr: np.ndarray) -> Tuple[float, float]:
    med = float(np.median(arr))
    mad = float(np.median(np.abs(arr - med)))
    scaled_mad = 1.4826 * mad
    if scaled_mad < 1e-6:
        scaled_mad = max(float(np.std(arr, ddof=0)), 1e-6)
    return med, scaled_mad


def compute_v2_robust_eb_zscore(
    bundle: DatasetBundle,
    v1_skus: List[SKUQuantMetrics],
    shrinkage_m: float = 10.0,
) -> List[RobustEBZScorev2]:
    """
    Upgrades Eq 2 (Z_{i,t}) with:
      1. Bayesian Shrinkage on S_qual weighted by review count n_reviews:
           S_EB = (m * mu_qual_c + n_i * S_qual_i) / (m + n_i)
      2. Outlier-resistant Median & Scaled MAD (1.4826 * MAD) instead of (mu, sigma).
    """
    rev_counts: Dict[str, int] = {}
    for row in bundle.raw_rows or []:
        sid = str(row.get("sku_id") or "")
        if sid:
            rev_counts[sid] = rev_counts.get(sid, 0) + 1

    cat_groups: Dict[str, List[SKUQuantMetrics]] = {}
    for m in v1_skus:
        cat_groups.setdefault(m.category, []).append(m)

    out: List[RobustEBZScorev2] = []
    for cat, items in cat_groups.items():
        mu_q = float(np.mean([x.quality_score for x in items]))
        eb_quals = []
        prices = []
        n_list = []
        for x in items:
            n_rev = rev_counts.get(x.sku_id, max(5, int(round(x.daily_demand_hat * 20.0))))
            s_eb = (shrinkage_m * mu_q + n_rev * x.quality_score) / (shrinkage_m + n_rev)
            eb_quals.append(s_eb)
            prices.append(x.price)
            n_list.append(n_rev)

        med_q, mad_q = _robust_scale_mad(np.array(eb_quals, dtype=float))
        med_p, mad_p = _robust_scale_mad(np.array(prices, dtype=float))

        for x, s_eb, n_rev in zip(items, eb_quals, n_list):
            z_q = (s_eb - med_q) / mad_q
            z_p = (x.price - med_p) / mad_p
            z_v2 = float(z_q - z_p)
            out.append(
                RobustEBZScorev2(
                    sku_id=x.sku_id,
                    category=cat,
                    review_count_n=int(n_rev),
                    raw_quality=round(x.quality_score, 3),
                    eb_shrunk_quality=round(s_eb, 4),
                    price=x.price,
                    z_v1_baseline=round(x.z_score, 4),
                    z_v2_robust_eb=round(z_v2, 4),
                    z_shift_from_shrinkage_mad=round(z_v2 - x.z_score, 4),
                )
            )
    return out


# ==============================================================================
# EQUATION 3 UPGRADE: LOGIT-LINK DECAYED-DELTA RETURN MODEL (v2_Challenger)
# ==============================================================================
def compute_exponential_decayed_features(
    X_raw: np.ndarray, half_life_days: float = 5.0
) -> np.ndarray:
    """Applies causal exponential decay (EMA) to delta_p signals (zero future leakage)."""
    if half_life_days <= 0.1 or len(X_raw) == 0:
        return X_raw.copy()
    lam = 0.5 ** (1.0 / max(half_life_days, 0.5))
    out = np.zeros_like(X_raw, dtype=float)
    out[0] = X_raw[0]
    for t in range(1, len(X_raw)):
        out[t] = lam * out[t - 1] + (1.0 - lam) * X_raw[t]
    return out


def fit_nonnegative_elastic_net(
    X: np.ndarray,
    y_target: np.ndarray,
    l1_alpha: float = 0.001,
    l2_lambda: float = 0.02,
    max_iter: int = 400,
) -> np.ndarray:
    """
    Exact Projected Non-Negative Elastic-Net solving:
      min_{w >= 0} ||X w - y||_2^2 + l2_lambda ||w||_2^2 + l1_alpha ||w||_1
    via soft-thresholded non-negative coordinate descent. Guaranteed w >= 0.
    """
    n_feat = X.shape[1]
    w = np.zeros(n_feat, dtype=float)
    col_norms = np.sum(X * X, axis=0) + l2_lambda
    for _ in range(max_iter):
        max_delta = 0.0
        for j in range(n_feat):
            r_j = y_target - (X @ w) + X[:, j] * w[j]
            num = float(np.dot(X[:, j], r_j)) - 0.5 * l1_alpha
            w_new = max(0.0, num / max(float(col_norms[j]), 1e-12))
            max_delta = max(max_delta, abs(w_new - w[j]))
            w[j] = w_new
        if max_delta < 1e-9:
            break
    return w


def build_v2_return_design_matrix(
    daily_series: List[DailySeriesPoint],
    half_life_days: float = 5.0,
) -> Tuple[np.ndarray, np.ndarray]:
    """
    Builds strictly causal lagged feature matrix [decayed_delta_p (4 cols), I_sale_event (1 col)]
    plus raw target vector y.
    """
    y = np.array([pt.return_rate for pt in daily_series], dtype=float)
    X_dp = np.array(
        [
            [pt.delta_p_chat_lieu, pt.delta_p_kich_co, pt.delta_p_dong_goi, pt.delta_p_hau_mai]
            for pt in daily_series
        ],
        dtype=float,
    )
    X_decayed = compute_exponential_decayed_features(X_dp, half_life_days=half_life_days)
    # Causal lag-1 for complaint signals
    X_lag = np.vstack([X_decayed[0:1], X_decayed[:-1]])
    sale_ind = np.array([_is_double_day_sale(pt.date_str) for pt in daily_series], dtype=float)[:, None]
    X_full = np.hstack([X_lag, sale_ind])
    return X_full, y


def fit_and_predict_v2_return_origin(
    y_train: np.ndarray,
    X_train: np.ndarray,
    X_test: np.ndarray,
    t0: int,
    horizon: int,
    l1_alpha: float = 0.001,
    l2_lambda: float = 0.02,
    link: str = "logit",
) -> Tuple[np.ndarray, np.ndarray, np.ndarray]:
    """
    Fits Holt-Winters + v2 Non-Negative Elastic-Net strictly on y_train / X_train (zero leakage)
    and forecasts out-of-sample on horizon h using Logit-link (or Linear-link for ablation).
    Returns (hw_preds, v2_preds, fitted_weights).
    """
    hw_fit, lvl, trd, seas = fit_holt_winters_additive(y_train)
    hw_fc = forecast_holt_winters(lvl, trd, seas, start_t=t0, horizon=horizon)

    if link == "logit":
        resid = _logit_arr(y_train[7:]) - _logit_arr(hw_fit[7:])
        w = fit_nonnegative_elastic_net(X_train[7:], resid, l1_alpha=l1_alpha, l2_lambda=l2_lambda)
        eta = _logit_arr(hw_fc) + X_test @ w
        v2_fc = _sigmoid_arr(eta)
    else:
        resid = y_train[7:] - hw_fit[7:]
        w = fit_nonnegative_elastic_net(X_train[7:], resid, l1_alpha=l1_alpha, l2_lambda=l2_lambda)
        v2_fc = np.clip(hw_fc + X_test @ w, 0.0, 1.0)
    return hw_fc, v2_fc, w


# ==============================================================================
# EQUATION 4 UPGRADE: DYNAMIC HAZARD-RATE & RETURN-NETTED CLV (v2_Challenger)
# ==============================================================================
def _build_hazard_features(
    customers: List[CustomerRecord], price_mu: float, price_sd: float
) -> np.ndarray:
    """
    Features for Discrete-Time Logistic/Weibull Hazard Model including
    explicit `complaint_rate * price_tier_z` interaction term.
    """
    rows = []
    for c in customers:
        p_tier_z = (c.avg_price - price_mu) / max(price_sd, 1e-6)
        rows.append([
            c.recency_days,
            math.log1p(c.frequency),
            c.monetary_avg / 1e5,
            c.complaint_rate,
            p_tier_z,
            c.complaint_rate * p_tier_z,  # Interaction: high-price customers churn faster on complaints
        ])
    return np.array(rows, dtype=float)


def fit_v2_hazard_model(
    cal_customers: List[CustomerRecord], l2_reg: float = 0.8
) -> Tuple[np.ndarray, np.ndarray, np.ndarray, float, float]:
    """
    Fits L2-regularized discrete-time logistic hazard model on 70% Calibration split:
      h_j = P(churn_j = 1 | x_RFM, p_k, Price_tier, p_k * Price_tier)
    So 1-period survival s_1 = 1 - h_j.
    """
    prices = np.array([c.avg_price for c in cal_customers], dtype=float)
    p_mu = float(np.mean(prices))
    p_sd = max(float(np.std(prices)), 1e-6)

    X_raw = _build_hazard_features(cal_customers, p_mu, p_sd)
    # Target: hazard of churning = 1 - observed_retained
    y_churn = np.array([1.0 - float(c.observed_retained) for c in cal_customers], dtype=float)

    mu = np.mean(X_raw, axis=0)
    sd = np.maximum(np.std(X_raw, axis=0), 1e-6)
    X_std = (X_raw - mu) / sd
    X = np.hstack([np.ones((len(cal_customers), 1)), X_std])

    beta = np.zeros(X.shape[1], dtype=float)
    reg = np.diag([0.0] + [l2_reg] * X_std.shape[1])

    for _ in range(35):
        p = _sigmoid_arr(X @ beta)
        grad = X.T @ (y_churn - p) - reg @ beta
        W = np.maximum(p * (1.0 - p), 1e-6)
        H = -(X.T * W) @ X - reg
        try:
            step = np.linalg.solve(H, grad)
        except np.linalg.LinAlgError:
            break
        beta -= step
        if float(np.max(np.abs(step))) < 1e-7:
            break

    return beta, mu, sd, p_mu, p_sd


def predict_v2_survival_and_clv(
    customers: List[CustomerRecord],
    model_tuple: Tuple[np.ndarray, np.ndarray, np.ndarray, float, float],
    horizon_periods: int = 12,
    discount_rate: float = 0.015,
    weibull_shape_k: float = 0.72,
    return_logistics_proxy_vnd: float = 34000.0,
) -> Tuple[np.ndarray, np.ndarray]:
    """
    Predicts survival probabilities s_1 = 1 - h_j and Return-Netted Dynamic Hazard CLV_j(T):
      S_j(tau) = exp(-H_j * tau^k) where H_j = -ln(1 - h_j)
      E[m_net] = monthly_orders * (unit_margin - r_expected_j * return_logistics_proxy)
    """
    beta, mu, sd, p_mu, p_sd = model_tuple
    X_raw = _build_hazard_features(customers, p_mu, p_sd)
    X_std = (X_raw - mu) / sd
    X = np.hstack([np.ones((len(customers), 1)), X_std])

    h_prob = np.clip(_sigmoid_arr(X @ beta), 0.02, 0.98)
    s1_probs = 1.0 - h_prob

    clv_preds = np.zeros(len(customers), dtype=float)
    for idx, (c, s1) in enumerate(zip(customers, s1_probs)):
        monthly_orders = max(0.25, min(3.5, c.frequency / max(c.tenure_months, 1.0)))
        # Explicit return-netted unit margin (subtracting expected return logistics cost!)
        exp_ret_rate = min(0.85, 0.04 + 0.55 * c.complaint_rate)
        net_unit_margin = max(0.0, c.unit_margin - exp_ret_rate * return_logistics_proxy_vnd)
        e_m_net = monthly_orders * net_unit_margin

        cum_hazard_base = -math.log(max(float(s1), 1e-6))
        pv = 0.0
        for tau in range(1, horizon_periods + 1):
            s_tau = math.exp(-cum_hazard_base * (tau ** weibull_shape_k))
            pv += (s_tau * e_m_net) / ((1.0 + discount_rate) ** tau)
        clv_preds[idx] = pv - (c.cac or 0.0) if c.cac is not None else pv

    return s1_probs, clv_preds
