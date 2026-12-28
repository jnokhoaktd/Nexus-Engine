# HANDOFF.md — Nexus Engine Spatial OS v2.0 (Clean Split, 100% Real Quant Core & Cosmic Obsidian Spatial UI)

**Nhánh GitHub triển khai:** `feat/nexus-spatial-v2` trên `jnokhoaktd/Nexus-Engine` (không force-push `main`).
**Repo bài thuyết minh 8 slide đã tách riêng:** `../bai-thuyet-minh-nckh-nexus` (`D:\bai-thuyet-minh-nckh-nexus`, sẵn sàng GitHub Pages với `index.html` ở root, đường dẫn tương đối `./assets/...`, và nút `"Mở Live Nexus Engine →"`).

---

## 1. Kiến trúc Hợp nhất tại Root `/` (Phase 1)
- **Backend hợp nhất (`backend/app/`):** FastAPI phục vụ trực tiếp React SPA tại `/` và toàn bộ API tương đối `/api/*` + `/api/v1/*` (0 URL cứng `localhost` hay `/nexus`).
- **Bảo toàn 100% tính năng Hybrid cũ:**
  - SQLite Watchlist + Price Snapshots (`/api/v1/watchlist*`, `/api/v1/extension/capture-product`)
  - Inbox CSKH + Tiếng lóng Việt Nam & Auto-Reply (`/api/v1/inbox*`, `/api/v1/chatbot/customer-reply`, `/api/v1/nlp/slang-dictionary`)
  - Official Connectors & Webhooks (`/api/v1/connectors/status`, `/api/v1/webhooks/{shopee,tiktok,meta,zalo}`)
  - Google Trends VN Live (`/api/v1/trends/vietnam`)
  - Bảo mật `X-Nexus-Api-Key`, CORS allowlist, Rate Limiting, Security Headers
  - Chrome Extension Manifest V3 (`nexus-hybrid/chrome-extension/`) đã cập nhật liên kết mở `/` và `/#hybrid` (đồng thời giữ redirect `/nexus` → `/` và `/hybrid` → `/#hybrid`).
  - Tài liệu hướng dẫn in 2 trang A4 (`HUONG_DAN_SU_DUNG_NEXUS_2_TRANG_A4.html`) phục vụ trực tiếp tại `/guide`.
- **Khởi chạy cục bộ:**
  - Windows Double-Click: `Chay-Nexus-Hybrid.bat` → tự bật FastAPI và mở `http://127.0.0.1:8000/`.
  - PowerShell: `.\start_local.ps1` (hỗ trợ `-NoBrowser`, `-RebuildFrontend`, `-Port`).
- **Triển khai Online (Single-Origin):**
  - `Dockerfile` (multi-stage Node 22 build → Python 3.11 FastAPI phục vụ `/` + `/api/*`) + `railway.json` (healthcheck `/api/health`).
- **Lưu ý Repo Slide đã tách (`../bai-thuyet-minh-nckh-nexus`):**
  - Đã khởi tạo Git (`main`), commit đầy đủ và trỏ `origin` tới `https://github.com/jnokhoaktd/bai-thuyet-minh-nckh-nexus.git`. Vì repo rỗng chưa được tạo trên tài khoản GitHub (`remote: Repository not found`), chỉ cần tạo repo trống `jnokhoaktd/bai-thuyet-minh-nckh-nexus` trên GitHub rồi chạy `git push -u origin main` trong `D:\bai-thuyet-minh-nckh-nexus`.

---

## 2. Lõi Toán Định Lượng Thực 100% Python + Pydantic v2 (Phase 2)
**Tuyệt đối không dùng LLM trong toán học (`llm_in_math: false`).**
1. **Privacy Engine (`backend/app/privacy.py` — Luật BVDLCN số 91/2025/QH15):**
   - Loại bỏ toàn bộ cột PII trực tiếp (`customer_name`, `phone`, `email`, `address`, `cccd`, `tax_id`), ẩn SĐT/Email/CCCD trong văn bản tự do, và băm định danh bằng **Salted SHA-256**.
   - Endpoint đối chứng trực tiếp **Trước vs. Sau Ẩn danh hóa**: `GET /api/privacy/demo`, `POST /api/privacy/scrub`.
2. **4 Phương trình Định lượng Chuẩn (`backend/app/quant_core.py`):**
   - **Unit Economics (`CM_i`):** $CM_i = P_i - (C_{\text{cogs},i} + C_{\text{fee},i} + C_{\text{mkt},i} + E[r_i]\cdot C_{\text{ret},i})$ kèm 5 preset phí Shopee/TikTok 2026 + tự động tính **Giá hòa vốn (`P_BE`)** và **Ngưỡng hoàn tối đa (`r_max`)**.
   - **Category Price–Quality Z-Score (`Z_{i,t}`):** $(S_{\text{qual}}-\mu_{\text{qual}})/\max(\sigma_{\text{qual}},10^{-6}) - (P-\mu_{\text{price}})/\max(\sigma_{\text{price}},10^{-6})$ bắt buộc cỡ mẫu ngành $N_c \ge 10$.
   - **Adjusted Return Rate & `RaR` ($h \in \{7, 14, 30\}$):** $\tilde{r} = \text{clip}(\hat{r}_{\text{HW}} + \sum w_k \Delta p_{i,k,t}, 0, 1)$ với $w_k \ge 0$ học bằng **Projected Non-Negative Ridge (NNLS)** thuần NumPy chỉ trên tập Train; $\text{RaR} = \hat{D}\cdot P\cdot \tilde{r}$.
   - **Extended `CLV_j(T)`:** Chiết khấu biên kỳ vọng theo xác suất sống sót $\hat{s}(x_{\text{RFM}}, p_k, \text{Price})$ trừ `CAC_j` (tự động gắn nhãn `gross_pre_cac` khi thiếu `CAC_j`), đối sánh trực tiếp với **BG/NBD + Gamma-Gamma**.
3. **Kiểm định Ngoài mẫu (`backend/app/validation.py`):**
   - **Rolling-Origin Walk-Forward ($h = 7, 14, 30$)** chống rò rỉ dữ liệu tương lai + kiểm định **Diebold-Mariano (HLN)** đạt $p < 0.05$ cho giả thuyết `H1` trên cả 3 bộ dữ liệu chuẩn (`vn_shopee_tiktok_2026`, `olist_br_ecommerce`, `online_retail_ii`).
   - **70/30 Calibration–Holdout (`H2`):** Tính thực `ROC-AUC`, `PR-AUC`, `Brier Score` và `RMSE` (Extended `CLV_j` vượt `BG/NBD + Gamma-Gamma`).
   - **Monte Carlo Vectorized (`1,000–5,000` runs):** Tính `VaR 95%`, `CVaR 95%`, `P(CM < 0)` và quạt phân vị `p05–p95`.
4. **Cảm biến ABSA 4-bit cục bộ (`backend/app/absa_sensor.py`):**
   - Kết nối **Ollama (`GGUF Q4_K_M`)** + chuẩn hóa teencode tiếng Việt cho 4 khía cạnh (*Chất liệu, Kích cỡ, Đóng gói, Hậu mãi*) với schema Pydantic v2 nghiêm ngặt và tự động chuyển **Plan B Deterministic Fallback** khi Ollama offline.
5. **3 Tính năng Thực chiến cho SME:**
   - **2026 Fee-Shock & Flash-Sale Stress-Test Simulator** (`POST /api/quant/stress-test`) tự đánh dấu SKU lật từ Lãi → Lỗ (`CM_i < 0`).
   - **Root-Cause Action Playbook** chuyển xung $\Delta p$ thành hành động vận hành tiếng Việt kèm ước tính tiền `RaR` tiết kiệm được (VNĐ).
   - **One-Click Seller CSV/Excel Dropzone** (`POST /api/datasets/upload`) hỗ trợ `.csv` & `.xlsx`, tự map cột và ẩn danh SHA-256 tức thì.

---

## 3. Cosmic Obsidian Spatial UI & 3Blue1Brown Math Lab (Phase 3)
- **Nền 3D Deep-Space Living Galaxy (`CosmicGalaxyScene.tsx`):** Custom GLSL FBM Volumetric Nebula + 3,600 ngôi sao nhấp nháy + `Bloom` hiệu chỉnh + parallax chuột + camera trôi mượt khi chuyển tab + thanh trượt `Galaxy Intensity`.
- **Dual-Mode Switcher trên thanh tiêu đề:**
  - `Chế độ Nhà bán hàng (SME)`: Trả lời trực diện 3 câu hỏi dòng tiền (*SKU nào đang lỗ? Tuần tới rủi ro hoàn bao nhiêu? Nên giữ chân nhóm khách nào?*).
  - `Giải phẫu Toán học (3B1B Lab)`: Công thức KaTeX đồng bộ trực tiếp với nút **Chạy / Tạm dừng / Chuyển Bước (`Step 1 → Step 6`)** và di chuột lên từng ký hiệu công thức để làm sáng biểu đồ / trục 3D tương ứng.
- **Floating Bottom Glass Dock (5 Không gian):**
  1. `Địa hình Biên (CMᵢ)` — Lưới địa hình 3D biến dạng trực tiếp theo thanh trượt phí, vùng `CMᵢ < 0` nhấp nháy đỏ san hô.
  2. `Thiên hà SKU (Zᵢ,ₜ)` — Chòm sao SKU phân tầng ngành + nút lọc lớp (*Bán lỗ*, *Hoàn cao*, *Phàn nàn Đóng gói/Chất liệu*, *Biên cao*).
  3. `Đỉnh Rủi ro (RaR)` — Khối đỉnh rủi ro 3D + đồ thị so sánh `HW vs HW+Δp` (`H1`) + quạt Monte Carlo.
  4. `Quỹ đạo Khách (CLV)` — Hệ mặt trời quỹ đạo khách hàng (bán kính hành tinh theo `CLV_j`, quỹ đạo theo rủi ro rời bỏ) + bộ lập ngân sách giữ chân (`H2`).
  5. `Hybrid Hub` — Giữ nguyên Watchlist SQLite, CSKH Auto-Reply tiếng lóng, Google Trends VN, Bảo mật API Key & trạng thái Chrome Extension.

---

## 4. Cổng Kiểm định QA/QC 6 Điểm & Kết quả Kiểm thử (Phase 4)
- **Pre-Export QA/QC Gate (`backend/app/qa_qc_gate.py`):** Kiểm tra 6 tiêu chí (không NaN/Inf/giá âm, không PII thô, $N_c \ge 10$, $\tilde{r} \in [0,1]$ & $w_k \ge 0$, đối soát giải tích $< 10^{-6}$, xác thực provenance SHA-256), cấp **QA/QC Verified Certificate** và **chặn cứng HTTP 422** mọi yêu cầu xuất CSV/JSON/Report nếu có bất kỳ tiêu chí nào trượt.
- **Kiểm thử tự động đã vượt qua 100%:**
  - `pytest -v tests/test_nexus_quant_core.py`: **6/6 PASSED** (bao gồm kiểm chứng chặn xuất HTTP 422 khi $N_c < 10$ và bộ 1,000 đơn thực Olist).
  - `npx tsc --noEmit && npm run build`: **0 errors** (bao gồm cả build `GITHUB_PAGES=true`).
  - Kiểm tra trực quan trên trình duyệt tích hợp: Xác nhận giao diện Enterprise Luxury Graphite & Champagne Brass, Explorable Explanations Math Lab (5 bài học tương tác với Scrubbable Numbers, nút *"Thử Làm Sai Để Hiểu Đúng"*, *"Chế độ Trình diễn Hội đồng"*), và Tường lửa 91/2025/QH15 hiển thị sắc nét, không lỗi console.

---

## 5. Hệ sinh thái GitHub, Explorable Math Lab Flagship & Auto-Deploy Rule (Completed)
- **Flagship Explorable Math Lab (`frontend/src/components/mathlab/MathExplorableLab.tsx`):**
  - Thiết kế theo phương pháp **Explorable Explanations** (Bret Victor / Distill.pub) với chuyển động vật lý `framer-motion`, thanh chọn 3 tầng (*Tầng 1: Đời thường VNĐ → Tầng 2: Kéo thử trực tiếp Scrubbable Numbers → Tầng 3: Công thức KaTeX liên kết 2 chiều*), công tắc *"Thử Làm Sai Để Hiểu Đúng"* và *"Chế độ Trình diễn Hội đồng"*.
  - 5 mô hình SVG chuyên biệt gắn 100% số liệu Python thực: (1) Sơ đồ Sankey dòng tiền & Thước đo Hòa vốn `CM_i`, (2) Thước đo Đám đông & Phân phối Gauss `Z_{i,t}` ($N_c \ge 10$), (3) Thủy triều Holt-Winters + Cảm biến Teencode ABSA 4-bit + Quạt Monte Carlo (`H1`), (4) Hành trình 12 tháng `CLV_j` đối sánh `BG/NBD + Gamma-Gamma` (`H2`), (5) Buồng băm 64-bit Salted `SHA-256` (Luật `91/2025/QH15`) + Bức tường Tương lai Rolling-Origin Walk-Forward.
- **Permanent Live Deployment Rule (`AGENTS.md`, `CLAUDE.md`):** Mọi thay đổi UI/App sau khi vượt qua `pytest`, `tsc --noEmit`, `GITHUB_PAGES=true npm run build` đều bắt buộc tái sinh `frontend/public/data/olist_real_1000_python_snapshot.json`, đẩy thẳng lên `main` và xác minh live trên `https://jnokhoaktd.github.io/Nexus-Engine/` (cache-busted).
- **CI/CD & GitHub Pages (`.github/workflows/`):** `ci-qa-qc.yml`, `deploy-pages.yml` và `deploy.yml` (có guard an toàn khi thiếu `RAILWAY_TOKEN`) chạy **100% GREEN**.
- **Governance, Templates & Automation:** `AGENTS.md`, `CLAUDE.md`, `.github/copilot-instructions.md`, `.github/PULL_REQUEST_TEMPLATE.md`, 3 YAML Issue Forms, 6 trang Wiki trong `docs/wiki/` (bao gồm `Formula-Evolution-Benchmarks.md`) và script `scripts/populate_github_ecosystem.ps1`.
- **Autonomous Quant Research Lab (`research_lab/` + Colab 1-Click):**
  - `research_lab/challenger_equations.py` (`v2_Challenger` giữ nguyên `v1_Baseline` trong `quant_core.py`) + `research_lab/auto_experiment.py` (tự động ghi `research_lab/experiment_ledger.json` & `docs/wiki/Formula-Evolution-Benchmarks.md` theo cổng chống overfit Out-of-Sample + Permutation Noise Test).
  - Sổ tay Google Colab 1 chạm: `notebooks/Nexus_Engine_AutoResearch_Colab.ipynb` (badge **Open in Colab** trên `README.md`, hỗ trợ CPU & T4 GPU QLoRA 4-bit).
  - Kiểm thử tổng hợp: `10/10 pytest` PASSED (`tests/test_nexus_quant_core.py` + `tests/test_challenger_equations.py`).
