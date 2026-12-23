# ⚡ NEXUS HYBRID CONNECTOR SUITE (Từ NCKH 0đ ➔ Ra Thị Trường)

Kiến trúc Hybrid hoàn chỉnh kết nối **Nexus Engine** với các sàn Thương mại điện tử (**Shopee, TikTok Shop, Lazada**) & Mạng xã hội (**Facebook, Zalo OA, Google Trends VN**) mà **không cần mua dữ liệu đắt tiền**, **không cần GPU khủng**, chạy mượt ngay trên máy tính cá nhân.

---

## 📁 Cấu trúc thư mục

```text
nexus-hybrid/
├── Chay-Nexus-Hybrid.bat        # Bấm 1 chạm để khởi động toàn hệ thống
├── README_HYBRID.md             # Tài liệu hướng dẫn này
├── backend/                     # FastAPI Hybrid Server + SQLite + Connectors
│   ├── .env.example             # Mẫu cấu hình API Shopee/TikTok/Meta/Zalo/Gemini
│   ├── requirements.txt         # Thư viện Python cần thiết
│   └── app/
│       ├── main.py              # REST API, Webhooks, phục vụ /hybrid và /nexus
│       ├── config.py            # Đọc cấu hình .env & báo trạng thái kết nối thật
│       ├── database.py          # SQLite lưu Watchlist, Price History, Inbox, Sync Logs (có SHA-256 PII)
│       ├── nlp_engine.py        # NLP Tiếng Việt + 50+ từ lóng Gen Z + 3 phong cách Auto-Reply (+ tùy chọn Gemini)
│       ├── quant_engine.py      # Lõi Toán Quant xác định (StatArb Spread, Volatility, Z-Score, Market Gap, Holt-Winters)
│       ├── hybrid_console.html  # Bảng điều khiển Live (/hybrid)
│       └── connectors/
│           ├── shopee.py        # Shopee Open Platform v2 (HMAC-SHA256, OAuth2, get_comment, reply_comment, Webhook)
│           ├── tiktok.py        # TikTok Shop Partner Center (HMAC-SHA256, OAuth2, Customer Service Chat, Webhook)
│           ├── meta_zalo.py     # Meta Graph API (FB Comment/Messenger Webhook) & Zalo OA API
│           └── trends.py        # Google Trends VN RSS theo thời gian thực (0đ)
└── chrome-extension/            # Tiện ích mở rộng Chrome (Manifest V3) — 0đ Proxy, không cần đợi duyệt Chat API
    ├── manifest.json
    ├── background.js
    ├── content.js               # Tự bắt giá/số bán/review Shopee, TikTok, Lazada + tự điền câu trả lời vào ô chat
    ├── popup.html / .css / .js  # Giao diện 3 tab: Soi Đối Thủ | Auto-Reply | Kết Nối
    └── icons/                   # Bộ icon 16/48/128px chuẩn Chrome
```

---

## 🚀 Hướng dẫn khởi chạy trong 2 phút (Chi phí 0đ)

### Bước 1: Chạy Nexus Hybrid Backend
1. Nếu lần đầu chạy, cài nhanh thư viện (nếu `.venv` chưa có `httpx` hoặc `python-dotenv`):
   ```powershell
   D:\nghien-cuu-ck\.venv\Scripts\pip.exe install -r D:\nghien-cuu-ck\nexus-hybrid\backend\requirements.txt
   ```
2. Nhấp đúp tệp **`D:\nghien-cuu-ck\nexus-hybrid\Chay-Nexus-Hybrid.bat`**.
3. Trình duyệt sẽ tự mở 2 trang:
   * **`http://127.0.0.1:8000/hybrid`** — Bảng điều khiển Hybrid (Watchlist đối thủ, Hộp thư Auto-Reply, Google Trends VN Live, Trạng thái API).
   * **`http://127.0.0.1:8000/nexus`** — Dashboard **Nexus Quant v8.0** quen thuộc của bạn (giữ nguyên 100% giao diện, có thêm nút **`🔄 Đồng Bộ Live`** trên thanh trên cùng để hút dữ liệu thật từ Watchlist & Extension vào biểu đồ Quant 3D).

### Bước 2: Cài Chrome Extension "Nexus Companion" (30 giây)
1. Mở **Google Chrome / Microsoft Edge / Cốc Cốc** và truy cập địa chỉ: `chrome://extensions`
2. Bật công tắc **Developer mode (Chế độ dành cho nhà phát triển)** ở góc trên bên phải.
3. Bấm **Load unpacked (Tải tiện ích đã giải nén)** ➔ chọn thư mục:
   `D:\nghien-cuu-ck\nexus-hybrid\chrome-extension`
4. Ghim biểu tượng chữ **N** (Nexus Companion) lên thanh công cụ trình duyệt!

### Bước 3: Trải nghiệm thực chiến 2 luồng dữ liệu thật
* **Luồng 2 — Soi giá & Review đối thủ (0đ Proxy):**
  1. Mở bất kỳ trang sản phẩm nào trên `shopee.vn`, `shop.tiktok.com`, hoặc `lazada.vn`.
  2. Bấm icon **Nexus Companion** ➔ nhập chung 1 **Mã nhóm SKU** (ví dụ `SKU-POLO-01` cho cả link Shopee và link TikTok của sản phẩm tương đương) ➔ bấm **`🚀 Gửi Vào Nexus Quant`**.
  3. Quay lại `/hybrid` hoặc bấm **`🔄 Đồng Bộ Live`** trên `/nexus` ➔ Hệ thống tự tính chênh lệch giá **Spread**, **Realized Volatility**, **Mean Reversion Z-Score**, **Market Gap** và vẽ lại **Bề mặt Quant 3D** bằng dữ liệu thật!
* **Luồng 1 — Auto-Reply CSKH trên Seller Center & Facebook (0đ):**
  1. Mở Shopee Seller Center (`banhang.shopee.vn`), TikTok Seller Center (`seller-vn.tiktok.com`) hoặc Facebook Page.
  2. Bôi đen bình luận/tin nhắn của khách ➔ bấm icon **Nexus Companion** ➔ tab **🤖 Auto-Reply** ➔ bấm **`📥 Đọc Từ Trang`** ➔ **`⚡ Phân Tích & Sinh Reply`**.
  3. Bấm **`✍️ Điền`** để tiện ích tự động điền câu trả lời vào ô chat/trả lời đánh giá trên trang, bạn kiểm tra rồi bấm Gửi!

---

## 🔑 Nâng cấp lên API Chính Chủ 24/7 (Khi mở rộng ra thị trường)

Copy `backend/.env.example` thành `backend/.env` và điền các khóa khi bạn đã đăng ký:

1. **Shopee Open Platform (`https://open.shopee.com`):**
   * Đăng ký tài khoản Developer miễn phí ➔ Tạo **Test / Sandbox App** ➔ lấy `SHOPEE_PARTNER_ID` & `SHOPEE_PARTNER_KEY`.
   * Mở `http://127.0.0.1:8000/api/v1/connectors/status` để lấy link OAuth2 liên kết shop.
2. **TikTok Shop Partner Center (`https://partner.tiktokshop.com`):**
   * Đăng ký Custom App (hoặc Public App khi có GPKD) ➔ điền `TIKTOK_APP_KEY` & `TIKTOK_APP_SECRET`.
3. **Facebook Page / Zalo OA (Miễn phí chạy Live ngay trên máy cá nhân):**
   * Chạy tunnel miễn phí để lộ cổng `8000` ra Internet:
     ```powershell
     cloudflared tunnel --url http://127.0.0.1:8000
     ```
   * Trỏ Webhook URL của Meta về `https://<domain-cua-ban>/api/v1/webhooks/meta` (Verify token: `nexus_verify_token_2026`).
   * Trỏ Webhook URL của Zalo OA về `https://<domain-cua-ban>/api/v1/webhooks/zalo`.
4. **Nâng cấp AI viết văn mượt hơn bằng Gemini Flash (~1.000đ / 1.000 câu):**
   * Đặt `LLM_PROVIDER=gemini` và điền `GEMINI_API_KEY` trong `.env`. Toàn bộ SĐT/Email khách hàng đều được tự động ẩn danh trước khi gửi lên đám mây theo Luật BVDLCN số 91/2025/QH15.
