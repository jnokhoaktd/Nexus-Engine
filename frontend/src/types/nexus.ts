export type WorkspaceId = 'margin' | 'galaxy' | 'risk' | 'orbit' | 'hybrid';
export type NavModuleId =
  | 'import'
  | 'executive'
  | 'customers'
  | 'feedback'
  | 'unit'
  | 'predictive'
  | 'competitors'
  | 'opportunities'
  | 'hybrid_hub'
  | 'sales_bot'
  | 'executive_bot'
  | 'reports'
  | 'system'
  | 'settings';
export type ViewMode = 'sme' | 'mathlab';

export type GalaxyFilterLayer = 'all' | 'losing' | 'high_return' | 'complaint_spike' | 'high_margin';

export interface FeePreset {
  id: string;
  label: string;
  platform: string;
  commission_rate: number | null;
  payment_fee_rate: number;
  service_xtra_rate: number;
  fixed_order_fee: number | null;
  description: string;
}

export interface DatasetSummaryItem {
  dataset_id: string;
  title: string;
  source_name: string;
  source_type: string;
  row_count: number;
  sku_count: number;
  category_counts: Record<string, number>;
  provenance_sha256: string;
}

export interface SKUQuantMetric {
  sku_id: string;
  sku_name: string;
  category: string;
  platform: string;
  price: number;
  cogs: number;
  fee_rate_effective: number;
  fee_cost: number;
  mkt_cost: number;
  return_logistics_cost: number;
  expected_return_rate_hw: number;
  adjusted_return_rate: number;
  delta_p: Record<string, number>;
  dominant_complaint_aspect: string;
  dominant_delta_p: number;
  cm_i: number;
  cm_margin_pct: number;
  break_even_price: number;
  max_tolerable_return_rate: number;
  is_losing_money: boolean;
  flipped_negative_under_shock: boolean;
  z_qual: number;
  z_price: number;
  z_score: number;
  category_n: number;
  category_n_valid: boolean;
  quality_score: number;
  daily_demand_hat: number;
  rar_7d: number;
  rar_14d: number;
  rar_30d: number;
  sample_review: string;
}

export interface CustomerCLVMetric {
  customer_hash: string;
  segment_hint: string;
  recency_days: number;
  frequency: number;
  monetary_avg: number;
  complaint_rate: number;
  avg_price: number;
  survival_prob_s1: number;
  churn_risk: number;
  clv_extended: number;
  clv_bgnbd_gg: number;
  cac: number | null;
  cac_mode: 'net_post_cac' | 'gross_pre_cac';
  rar_customer_30d: number;
  action_quadrant: string;
}

export interface RollingOriginHorizon {
  horizon_days: number;
  origins_evaluated: number;
  test_points: number;
  rmse_hw: number;
  rmse_nexus: number;
  rmse_reduction_pct: number;
  mae_hw: number;
  mae_nexus: number;
  mape_hw_pct: number;
  mape_nexus_pct: number;
  dm_stat: number;
  dm_p_value: number;
  h1_significant_p05: boolean;
  latest_window_actual: number[];
  latest_window_hw: number[];
  latest_window_nexus: number[];
}

export interface WalkForwardFold {
  fold: number;
  train_start: number;
  train_end: number;
  test_start: number;
  test_end: number;
  date_cutoff: string;
}

export interface HoldoutH2Metrics {
  calibration_size: number;
  holdout_size: number;
  roc_auc: number | null;
  pr_auc: number | null;
  brier_score: number | null;
  clv_rmse_extended: number | null;
  clv_rmse_bgnbd_gg: number | null;
  h2_beats_bgnbd: boolean;
  insufficient_customers?: boolean;
}

export interface MonteCarloSummary {
  runs: number;
  horizon_days: number;
  expected_portfolio_rar: number;
  var_95_portfolio_rar_30d: number;
  cvar_95_portfolio_rar_30d: number;
  expected_portfolio_cm: number;
  var_05_portfolio_cm: number;
  prob_sku_negative_margin_pct: number;
  fan_series: Array<{
    day: number;
    p05: number;
    p25: number;
    p50: number;
    p75: number;
    p95: number;
  }>;
}

export interface ActionPlaybookItem {
  priority_rank: number;
  sku_id: string;
  sku_name: string;
  category: string;
  aspect_key: string;
  aspect_label_vi: string;
  delta_p_pct: number;
  current_rar_30d_vnd: number;
  estimated_rar_saved_30d_vnd: number;
  action_title_vi: string;
  operational_steps_vi: string[];
}

export interface QAQCCheckItem {
  check_id: string;
  title_vi: string;
  passed: boolean;
  severity: string;
  metric_value: string;
  threshold: string;
  detail_vi: string;
}

export interface QAQCCertificate {
  certificate_id: string;
  passed: boolean;
  export_allowed: boolean;
  audited_at: string;
  dataset_id: string;
  dataset_source: string;
  provenance_sha256: string;
  passed_count: number;
  total_checks: number;
  checks: QAQCCheckItem[];
}

export interface MathLabStep {
  step: number;
  id: string;
  title_vi: string;
  formula_latex: string;
  symbols: string[];
  data: Record<string, any>;
}

export type FormulaVersion = 'v1_baseline' | 'v2_challenger';

export interface FormulaEvolutionStage {
  eq_id: string;
  title_vi: string;
  verdict: 'ACCEPTED' | 'REJECTED' | string;
  active_in_v2: boolean;
  v1_summary: string;
  v2_summary: string;
  delta_highlight: string;
}

export interface FormulaEvolutionPayload {
  active_version: FormulaVersion;
  v1_baseline_preserved: boolean;
  accepted_upgrades: string[];
  rejected_kept_v1: string[];
  v1_kpi: {
    avg_cm_vnd: number;
    avg_cm_margin_pct: number;
    losing_sku_count: number;
    total_rar_30d_vnd: number;
  };
  v2_kpi: {
    avg_cm_vnd: number;
    avg_cm_margin_pct: number;
    losing_sku_count: number;
    total_rar_30d_vnd: number;
    avg_wc_cost_vnd: number;
    avg_cvar95_penalty_vnd: number;
    fragile_skus_count: number;
    eb_return_variance_reduction_pct: number;
  };
  stages: FormulaEvolutionStage[];
  sku_comparison: Array<{
    sku_id: string;
    category: string;
    price: number;
    r_v1_pct: number;
    r_v2_eb_pct: number;
    cm_v1: number;
    cm_v2: number;
    wc_cost: number;
    cvar95_penalty: number;
    z_v1: number;
    z_v2: number;
    flips_negative_under_tail_risk: boolean;
  }>;
}

export interface QuantOverviewResponse {
  dataset: {
    dataset_id: string;
    title: string;
    source_name: string;
    source_type: string;
    license_or_note: string;
    row_count: number;
    sku_count: number;
    category_counts: Record<string, number>;
    customer_count: number;
    time_series_days: number;
    currency: string;
    provenance_sha256: string;
    column_mapping: Record<string, string>;
    assumptions_disclosed?: string[];
    privacy_audit: {
      law_reference: string;
      algorithm: string;
      records_processed: number;
      pii_fields_stripped: number;
      inline_pii_tokens_redacted: number;
      zero_raw_pii_verified: boolean;
      findings: string[];
    };
  };
  params: StressTestParamsPayload;
  weights_nnls: {
    chat_lieu: number;
    kich_co: number;
    dong_goi: number;
    hau_mai: number;
    l2_lambda: number;
    train_samples: number;
    solver: string;
  };
  summary_kpi: {
    total_skus: number;
    losing_sku_count: number;
    flipped_negative_count: number;
    avg_cm_margin_pct: number;
    total_rar_7d_vnd: number;
    total_rar_14d_vnd: number;
    total_rar_30d_vnd: number;
    vip_at_risk_count: number;
    vip_at_risk_clv_total_vnd: number;
    playbook_potential_saved_30d_vnd: number;
    llm_in_math: boolean;
  };
  sme_3_questions: {
    q1_losing_skus: Array<{
      sku_id: string;
      sku_name: string;
      cm_i: number;
      break_even_price: number;
      max_tolerable_return_rate: number;
      flipped_under_shock: boolean;
    }>;
    q2_next_week_rar_vnd: number;
    q2_next_month_rar_vnd: number;
    q2_top_risk_skus: Array<{
      sku_id: string;
      sku_name: string;
      rar_7d: number;
      rar_30d: number;
      adjusted_return_rate: number;
      dominant_aspect: string;
    }>;
    q3_retention_priority: {
      vip_at_risk_count: number;
      total_clv_at_stake_vnd: number;
      recommended_retention_budget_vnd: number;
      top_customers: CustomerCLVMetric[];
    };
  };
  skus: SKUQuantMetric[];
  category_stats: Record<string, { n_c: number; mu_qual: number; sigma_qual: number; mu_price: number; sigma_price: number }>;
  customers: CustomerCLVMetric[];
  daily_series: Array<{
    day_index: number;
    date_str: string;
    return_rate: number;
    demand_units: number;
    delta_p_chat_lieu: number;
    delta_p_kich_co: number;
    delta_p_dong_goi: number;
    delta_p_hau_mai: number;
  }>;
  validation: {
    rolling_origin: RollingOriginHorizon[];
    walk_forward_folds: WalkForwardFold[];
    h1_supported: boolean;
    insufficient_time_series?: boolean;
    note?: string;
    holdout_clv_h2: HoldoutH2Metrics;
  };
  monte_carlo: MonteCarloSummary;
  playbook: ActionPlaybookItem[];
  math_lab_trace: {
    focus_sku_id: string;
    focus_sku_name: string;
    focus_category: string;
    steps: MathLabStep[];
  };
  qa_qc_certificate: QAQCCertificate;
  v9_analytics?: V9AnalyticsBundle;
  formula_evolution?: FormulaEvolutionPayload;
  compute_runtime?: 'fastapi_python' | 'python_verified_snapshot' | 'browser_real_csv';
}

export interface ReviewExplorerItem {
  id: number;
  order_id: string;
  order_date: string;
  sku_id: string;
  category: string;
  price: number;
  rating: number;
  is_returned: number;
  customer_hash: string;
  review_text: string;
  sentiment: 'positive' | 'neutral' | 'negative';
  aspect: string;
  aspect_label_vi: string;
  tokens_attention: Array<{ token: string; alpha: number; raw_score: number; polarity: string }>;
}

export interface V9AnalyticsBundle {
  executive_bi: {
    total_reviews: number;
    avg_rating: number;
    positive_count: number;
    neutral_count: number;
    negative_count: number;
    positive_pct: number;
    neutral_pct: number;
    negative_pct: number;
    star_distribution: Array<{ star: number; count: number; pct: number }>;
    sentiment_drift: Array<{ period: string; total: number; positive_pct: number; neutral_pct: number; negative_pct: number }>;
    executive_brief: string[];
  };
  customer_insights: {
    cohort_matrix: Array<{
      category: string;
      sku_count: number;
      avg_price: number;
      avg_rating: number;
      avg_return_rate_pct: number;
      avg_margin_pct: number;
      total_rar_30d: number;
    }>;
    psychographics_5axis: Array<{ axis: string; score: number }>;
  };
  feedback_absa: {
    aspect_breakdown: Array<{
      aspect_key: string;
      aspect_label_vi: string;
      negative_mentions: number;
      share_pct: number;
      csat_score: number;
      avg_delta_p_pct: number;
      net_financial_leakage_vnd: number;
    }>;
    csat_loss_keywords: Array<{ keyword: string; count: number; impact_pct: number }>;
    reviews_explorer: ReviewExplorerItem[];
  };
  time_series_v9: {
    decomposition: {
      dates: string[];
      observed: number[];
      trend: number[];
      seasonal: number[];
      residual: number[];
      adf_t_stat: number | null;
      adf_p_value: number | null;
      hurst_exponent: number | null;
      stationarity_label: string;
    };
    risk_heatmap: Array<{
      sku_id: string;
      sku_name: string;
      category: string;
      r_tilde_pct: number;
      rar_7d: number;
      rar_14d: number;
      rar_30d: number;
      risk_level: string;
    }>;
  };
  competitor_benchmarks: Array<{
    category: string;
    sku_count: number;
    median_price: number;
    top_quartile_rating: number;
    avg_rating: number;
    avg_return_pct: number;
    avg_margin_pct: number;
    leader_sku: string;
  }>;
  quant_arbitrage: Array<{
    sku_id: string;
    sku_name: string;
    category: string;
    sku_price: number;
    category_benchmark_price: number;
    spread_vnd: number;
    realized_vol: number;
    z_score: number;
    momentum: number;
    signal: string;
    signal_type: string;
  }>;
}

export interface StressTestParamsPayload {
  dataset_id: string;
  fee_preset_id: string;
  fee_hike_pct: number;
  voucher_pct: number;
  return_shock_pct: number;
  horizon_days: 7 | 14 | 30;
  discount_rate_monthly: number;
  clv_horizon_periods: number;
  monte_carlo_runs: number;
  formula_version?: FormulaVersion;
}

export interface HybridSyncResponse {
  status: string;
  integrations: Record<string, any>;
  watchlist: Array<Record<string, any>>;
  quant: Record<string, any>;
  inbox: Array<Record<string, any>>;
  logs: Array<Record<string, any>>;
}
