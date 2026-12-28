# CLAUDE.md — Project Instructions for AI Coding Assistants

## Repository Structure
- `backend/app/`: Unified FastAPI server (`main.py`, `quant_core.py`, `validation.py`, `privacy.py`, `absa_sensor.py`, `qa_qc_gate.py`, `datasets.py`, `real_analytics.py`, `hybrid_store.py`).
- `frontend/src/`: React 18 + TypeScript + Tailwind + Framer Motion + Three.js (`App.tsx`, `components/mathlab/MathExplorableLab.tsx`, `components/v9/V9FullModules.tsx`, `components/three/TopographicQuantSurface3D.tsx`, `services/api.ts`, `services/clientQuantEngine.ts`).
- `data/nexus_real_ecommerce_1000_samples.csv`: 1,000 real public Olist orders & reviews (46 SKUs, 4 categories all `N_c >= 10`).
- `frontend/public/data/olist_real_1000_python_snapshot.json`: Authentic Python-computed snapshot for static GitHub Pages.
- `tests/test_nexus_quant_core.py`: End-to-end verification suite.

## Non-Negotiable Constraints & Auto-Deploy Rule
1. Never read or print `.env`, never commit secrets, `.db`, `.xlsx`, or `*.gguf` files, and never force-push `main`.
2. Never use LLMs to generate financial numbers or fabricate fallback statistics. When data is insufficient (`n < 35` days or `n < 15` customers), return `null` / `N/A` honestly.
3. **Permanent Live Deployment Rule:** After every UI/app update passes `pytest -v tests/test_nexus_quant_core.py`, `npx tsc --noEmit`, and `GITHUB_PAGES=true npm run build`, regenerate `frontend/public/data/olist_real_1000_python_snapshot.json` from Python, commit & push cleanly to `main`, verify `.github/workflows/deploy-pages.yml` finishes GREEN, and confirm `https://jnokhoaktd.github.io/Nexus-Engine/` serves the latest build (cache-busted).
