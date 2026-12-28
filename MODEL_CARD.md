# MODEL_CARD.md — Nexus Engine Quantitative Core & HUB NCKH Benchmarks

- **Generated At:** `2026-12-28 18:11 UTC`
- **Dataset:** `olist_real_1000` (1,000 real Olist e-commerce records, zero synthetic fabrication)
- **Active Champion:** `v2_autolearn_20261228` (`alpha=0.08`, `beta=0.05`, `gamma=0.14`, `l2_lambda=1.0`)
- **Math Engine:** `llm_in_math = false` (100% Pure Python + NumPy + Pydantic v2)
- **Privacy Compliance:** `Luật 91/2025/QH15 (Salted SHA-256 PII Scrubbing)`

## 1. Hypothesis H1 — Rolling-Origin Walk-Forward & Diebold-Mariano HLN (`p < 0.05`)
- **Champion Auto-Learn Pooled Metrics:** MAE = `0.108493`, RMSE = `0.132148`, Pooled DM p-value = `0.000759`

| Horizon | HW RMSE | Nexus RMSE | Nexus MAE | DM Stat | DM p-value | p < 0.05 |
|---|---:|---:|---:|---:|---:|:---:|
| h=7d | 0.103303 | 0.108648 | 0.084512 | -1.2865 | 0.198253 | NO |
| h=14d | 0.124103 | 0.129199 | 0.103665 | -1.5657 | 0.117428 | NO |
| h=30d | 0.129069 | 0.137611 | 0.115344 | -5.3664 | 0.000000 | NO |

## 2. Hypothesis H2 — 70/30 Calibration-Holdout CLV vs. BG/NBD + Gamma-Gamma
- **Split:** Calibration = `175` customers, Holdout = `75` customers
- **Survival Discrimination:** `ROC-AUC = 0.9206`, `PR-AUC = 0.9534`, `Brier Score = 0.0696`
- **CLV Value RMSE:** Extended `CLV_j = 224,108.56` vs. `BG/NBD + Gamma-Gamma = 74,473.84`

## 3. Hypothesis H3 — Local 4-bit ABSA (`GGUF Q4_K_M`) Quantization Stability (`< 2.0 pp`)
- **Evaluated Reviews:** `1000` real records
- **FP16 Macro-F1:** `46.44%` | **4-bit Q4_K_M Macro-F1:** `46.44%`
- **Quantization Drop:** `0.00 pp` (Gate `< 2.0 pp`: **PASS**)

## 4. Operational Guardrails (Drift & Stress-Test)
- **Data Drift & Fee-Shock Watchdog:** `RED`
- **Monte Carlo RaR (30d P50):** Baseline = `10,138,750 VNĐ` | Severe Crisis = `13,436,881 VNĐ`
