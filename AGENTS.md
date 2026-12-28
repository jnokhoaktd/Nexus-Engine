# AGENTS.md — Nexus Engine Multi-Agent Governance

## Mission & Ironclad Rules
Nexus Engine is a **Hybrid Local-First Quantitative E-Commerce & Financial Risk Decision Platform** developed for SMEs and the HUB Scientific Research (NCKH) Defense.
- **Zero LLM in Math (`llm_in_math = false`):** All financial, statistical, and validation metrics MUST be computed deterministically in pure Python (`backend/app/quant_core.py`, `backend/app/validation.py`) from real data—NEVER fabricate numbers.
- **Privacy Law `91/2025/QH15`:** Raw PII (`customer_name`, `phone`, `email`, `address`, `cccd`, `tax_id`) MUST be stripped and hashed with Salted `SHA-256` (`backend/app/privacy.py`) before storage or analytics.
- **Zero Future Leakage:** Time-series validation MUST use expanding-window Rolling-Origin Walk-Forward (`h in {7, 14, 30}`) and Diebold-Mariano HLN testing.
- **Nhật ký thay đổi (`CHANGELOG_DIARY.md`):** Sau mỗi lần chỉnh sửa code hoặc chạy cập nhật model, BẮT BUỘC ghi 1 mục nhật ký mới lên đầu `CHANGELOG_DIARY.md` theo mẫu: Ngày giờ | Đã làm gì | File thay đổi | Chỉ số/Kết quả.

## Permanent Live Deployment Rule (Mandatory on Every UI / App Change)
- **Always Ship to Live Web:** Whenever a task modifies the web app, after all tests (`pytest`, `tsc --noEmit`, `npm run build`) pass, you MUST commit, merge/push cleanly to `main` (and close/merge the PR if one was opened), trigger/verify `.github/workflows/deploy-pages.yml` via `gh run list` / `gh run watch` (or GitHub Actions API), and confirm `https://jnokhoaktd.github.io/Nexus-Engine/` serves the newly updated build (cache-busted). Never finish a UI task leaving new changes stranded on an unmerged branch.
- **Keep GitHub Pages + Local Both 100% Real:** Before pushing to `main`, regenerate verified Python real-data snapshots (`frontend/public/data/*.json`) from `quant_core.py` so GitHub Pages displays 100% real Python calculations (`"VERIFIED PYTHON SNAPSHOT"` badge) while local `Chay-Nexus-Hybrid.bat` / `start_local.ps1` runs `"LIVE FASTAPI"`.

## Specialized Agent Roles
1. **Quant Core Agent (`backend/app/quant_core.py`, `validation.py`):** Owns Equations 1–4 (`CM_i`, `Z_{i,t}` with `N_c >= 10`, `r_tilde` via NNLS `w_k >= 0` & `RaR`, Extended `CLV_j` vs `BG/NBD + Gamma-Gamma`) and Pydantic v2 contracts.
2. **Privacy & ABSA Agent (`backend/app/privacy.py`, `absa_sensor.py`):** Owns Law `91/2025/QH15` SHA-256 scrubbing and local 4-bit Ollama (`GGUF Q4_K_M`) + Plan B deterministic Vietnamese ABSA.
3. **Explorable UI Agent (`frontend/src/components/mathlab/MathExplorableLab.tsx`, `v9/`, `three/`):** Maintains the Enterprise Luxury Graphite & Champagne Brass UI, the 64×64 Topographic 3D Quant Surface, and the 5-lesson Explorable Explanations Math Lab (`framer-motion` spring physics + inline Scrubbable Numbers + KaTeX hover linking).
4. **QA/QC Gate & Release Agent (`backend/app/qa_qc_gate.py`, `tests/`, `.github/workflows/`):** Enforces the 6-point Pre-Export Audit (HTTP 422 hard-block on failure), runs `pytest` (`v1_Baseline` + `v2_Challenger`), `tsc --noEmit`, `GITHUB_PAGES=true npm run build`, regenerates Python JSON snapshots, and verifies live GitHub Pages deployment.
5. **Autonomous Quant Research Agent (`research_lab/`, `notebooks/Nexus_Engine_AutoResearch_Colab.ipynb`):** Preserves `v1_Baseline` in `quant_core.py`, evolves `v2_Challenger` formulations strictly under Out-of-Sample Rolling-Origin + Diebold-Mariano `p < 0.05` + Permutation Noise Anti-Overfitting Gates, and updates `research_lab/experiment_ledger.json` & `docs/wiki/Formula-Evolution-Benchmarks.md`.
