# AGENTS.md — Nexus Engine Multi-Agent Governance

## Mission & Ironclad Rules
Nexus Engine is a **Hybrid Local-First Quantitative E-Commerce & Financial Risk Decision Platform** developed for SMEs and the HUB Scientific Research (NCKH) Defense.
- **Zero LLM in Math (`llm_in_math = false`):** All financial, statistical, and validation metrics MUST be computed deterministically in pure Python (`backend/app/quant_core.py`, `backend/app/validation.py`) from real data—NEVER fabricate numbers.
- **Privacy Law `91/2025/QH15`:** Raw PII (`customer_name`, `phone`, `email`, `address`, `cccd`, `tax_id`) MUST be stripped and hashed with Salted `SHA-256` (`backend/app/privacy.py`) before storage or analytics.
- **Zero Future Leakage:** Time-series validation MUST use expanding-window Rolling-Origin Walk-Forward (`h in {7, 14, 30}`) and Diebold-Mariano HLN testing.

## Specialized Agent Roles
1. **Quant Core Agent (`backend/app/quant_core.py`, `validation.py`):** Owns Equations 1–4 (`CM_i`, `Z_{i,t}` with `N_c >= 10`, `r_tilde` via NNLS `w_k >= 0` & `RaR`, Extended `CLV_j` vs `BG/NBD + Gamma-Gamma`) and Pydantic v2 contracts.
2. **Privacy & ABSA Agent (`backend/app/privacy.py`, `absa_sensor.py`):** Owns Law `91/2025/QH15` SHA-256 scrubbing and local 4-bit Ollama (`GGUF Q4_K_M`) + Plan B deterministic Vietnamese ABSA.
3. **Explorable UI Agent (`frontend/src/components/mathlab/`, `v9/`, `three/`):** Maintains the Enterprise Luxury Graphite & Champagne Brass UI, the 64×64 Topographic 3D Quant Surface, and the 5-lesson Explorable Explanations Math Lab.
4. **QA/QC Gate Agent (`backend/app/qa_qc_gate.py`, `tests/`):** Enforces the 6-point Pre-Export Audit (HTTP 422 hard-block on failure) and runs `pytest`, `tsc --noEmit`, and `npm run build`.
