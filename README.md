# NEXUS ENGINE — Enterprise Quantitative & E-Commerce Suite

[![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/jnokhoaktd/Nexus-Engine/blob/main/notebooks/Nexus_Engine_AutoResearch_Colab.ipynb)
[![Live GitHub Pages](https://img.shields.io/badge/Live_Demo-GitHub_Pages-C9A96E?style=flat-square)](https://jnokhoaktd.github.io/Nexus-Engine/)

Nền tảng phân tích định lượng thương mại điện tử **100% Python + Pydantic v2** (tách bạch hoàn toàn LLM khỏi toán học), tuân thủ **Luật Bảo vệ Dữ liệu Cá nhân số 91/2025/QH15**, kết hợp giao diện **Enterprise Luxury Graphite & Champagne Brass**, **Tôpô 3D 64×64** và **Explorable Explanations Math Lab (5 mô hình tương tác)**.

> **Lưu ý tách Repo:** Bộ bài thuyết minh 8 slide NCKH HUB đã được tách riêng sang repo độc lập `bai-thuyet-minh-nckh-nexus` (sẵn sàng GitHub Pages).

## Chạy Cục Bộ (1 Click)
- **Windows:** Nhấp đúp `Chay-Nexus-Hybrid.bat` → tự mở `http://127.0.0.1:8000/`.
- **PowerShell:** `.\start_local.ps1` (hoặc `.\start_local.ps1 -RebuildFrontend`).
- **Tài liệu in 2 trang A4:** `http://127.0.0.1:8000/guide` ([HUONG_DAN_SU_DUNG_NEXUS_2_TRANG_A4.html](HUONG_DAN_SU_DUNG_NEXUS_2_TRANG_A4.html)).
- **Chrome Extension (0đ Proxy & Auto-Reply):** Load Unpacked thư mục `nexus-hybrid/chrome-extension/`.

## Kiến Trúc & Tính Năng Chính
- **Lõi Toán Học Thực (`backend/app/quant_core.py`, `validation.py`):**
  - 4 phương trình: Unit Economics `CM_i` (kèm preset phí Shopee/TikTok 2026, Break-Even Price & Max Tolerable Return Rate), `Z_{i,t}` bắt buộc $N_c \ge 10$, Adjusted Return Rate $\tilde{r}$ (Holt-Winters + Non-Negative Ridge $w_k \ge 0$ chỉ học trên Train) & `RaR` ($h \in \{7, 14, 30\}$), Extended `CLV_j(T)` đối sánh với `BG/NBD + Gamma-Gamma`.
  - Rolling-Origin Walk-Forward + Diebold-Mariano (`H1`, $p < 0.05$), 70/30 Holdout (`H2`: ROC-AUC, PR-AUC, Brier, RMSE), và Monte Carlo (`1,000–5,000` runs).
- **Bảo Mật & Ẩn Danh (`backend/app/privacy.py`):** Salted SHA-256 + tự động xóa/ẩn SĐT, Email, CCCD trước khi lưu trữ hoặc tính toán (`GET /api/privacy/demo`).
- **Cảm Biến ABSA 4-bit (`backend/app/absa_sensor.py`):** Ollama `GGUF Q4_K_M` + chuẩn hóa teencode tiếng Việt cho 4 khía cạnh (*Chất liệu, Kích cỡ, Đóng gói, Hậu mãi*) kèm Plan B Deterministic Fallback.
- **Cổng QA/QC 6 Điểm (`backend/app/qa_qc_gate.py`):** Cấp chứng chỉ QA/QC và chặn cứng xuất file (`HTTP 422`) nếu bất kỳ tiêu chí kiểm định nào trượt.
- **Triển Khai Online:** `Dockerfile` + `railway.json` (single-origin FastAPI phục vụ `/` và `/api/*`).
