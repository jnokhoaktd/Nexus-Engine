# 📌 NEXUS ENGINE — HỒ SƠ DỰ ÁN & REPO GITHUB

- **GitHub Repository:** https://github.com/jnokhoaktd/Nexus-Engine (nhánh chính: `main`)
- **Workspace Cục Bộ:** `D:\nghien-cuu-ck`
- **Các đường dẫn triển khai trực tuyến (GitHub Pages):**
  1. **Web Thuyết Trình 8 Slide (HUB NCKH):** https://jnokhoaktd.github.io/Nexus-Engine/
  2. **Nexus Lab 3D (6 Trạm & Game 3D):** https://jnokhoaktd.github.io/Nexus-Engine/lab/
  3. **Nexus Enterprise Quant & AI Suite v8.0:** https://jnokhoaktd.github.io/Nexus-Engine/nexus/
  4. **Nexus Hybrid Control Hub (API/Watchlist/Auto-Reply):** https://jnokhoaktd.github.io/Nexus-Engine/hybrid/

## Quy tắc cốt lõi của dự án
1. **Bảo toàn giao diện Dashboard:** Không xóa bỏ hoặc làm trống các thẻ KPI, bảng biểu và bố cục v7.5/v8.0 trong `Nexus-1-cham.html` (bản gốc luôn sao lưu tại `backups/v7.5_goc/`).
2. **Tách bạch Toán Quant & LLM:** Toàn bộ mô hình Quant (StatArb Spread, Volatility $\sigma$, Z-Score, Market Gap, Holt-Winters, Monte Carlo) chạy xác định (deterministic) bằng Python/JS; LLM chỉ hỗ trợ phân tích ngữ nghĩa tiếng Việt/tiếng lóng & gợi ý câu trả lời.
3. **Kiến trúc Hybrid 0đ ➔ Thương mại:**
   - **Backend (`nexus-hybrid/backend/`):** FastAPI + SQLite + SHA-256 PII + Shopee/TikTok/Meta/Zalo Connectors + Google Trends VN Live + Dockerfile/Render/Railway ready.
   - **Chrome Extension (`nexus-hybrid/chrome-extension/`):** Manifest V3 bắt dữ liệu giá/review đối thủ 0đ Proxy + tự điền Auto-Reply trên Shopee/TikTok Seller Center & Facebook.
