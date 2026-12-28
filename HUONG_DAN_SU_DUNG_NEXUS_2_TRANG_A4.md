# ✨ NEXUS OS v9.0 — HƯỚNG DẪN SỬ DỤNG NHANH (TÓM GỌN 2 MẶT A4)

- **Web Online (dùng ngay):** https://jnokhoaktd.github.io/Nexus-Engine/nexus/
- **Chạy Full trên máy:** Nhấp đúp `D:\nghien-cuu-ck\nexus-hybrid\Chay-Nexus-Hybrid.bat` ➔ mở `http://127.0.0.1:8000/nexus`
- **Bản in đẹp đúng chuẩn 2 mặt A4:** Mở file `HUONG_DAN_SU_DUNG_NEXUS_2_TRANG_A4.html` bằng Chrome/Edge và bấm **🖨️ In / Lưu PDF**.

---

## MẶT 1: KHỞI ĐỘNG NHANH & NẠP DỮ LIỆU THẬT (3 PHÚT)

### 1. Nexus giúp chủ shop làm được gì?
1. **💬 Đọc hiểu tiếng Việt & tiếng lóng:** Tự đọc hàng nghìn đánh giá Shopee/TikTok, hiểu ngôn ngữ Gen Z (*xịn xò, flop, phèn, vcl, rep chậm...*).
2. **💸 Chỉ rõ chỗ mất tiền:** Phát hiện lỗi gây hoàn hàng (*chật size, bung keo, móp hộp, giao chậm*) và quy đổi ra tiền thất thoát.
3. **🌐 Soi giá đối thủ & Bản đồ 3D:** So sánh chênh lệch giá Shopee vs TikTok, dự báo rủi ro hoàn hàng 7–90 ngày.
4. **🤖 Trợ lý CSKH & Giám đốc AI:** Tự viết 3 giọng trả lời khách hàng (Chuyên nghiệp / Gen Z / Xin lỗi kèm Voucher) và báo cáo số liệu cho chủ shop.

### 2. Hai cách mở phần mềm
- **Cách A — Mở Online (1 giây, không cần cài):** Mở Chrome/Edge vào `https://jnokhoaktd.github.io/Nexus-Engine/nexus/`. Kéo thả file Excel/CSV vào là dùng ngay.
- **Cách B — Chạy Full trên máy (có SQLite + Chrome Extension):** Nhấp đúp `nexus-hybrid\Chay-Nexus-Hybrid.bat` ➔ trình duyệt tự mở `http://127.0.0.1:8000/nexus` với đèn xanh **Hoạt động**.

### 3. Nạp dữ liệu thật (Chi phí 0đ — Mặc định không có số liệu giả)
- **Cách 1 — File Excel / CSV:** Vào mục **📥 Nạp Dữ Liệu Review** ➔ kéo thả file `.xlsx/.csv` xuất từ Shopee/TikTok/Lazada. *(Có nút `🧪 Nạp Bộ Mẫu [DEMO]` để tập dùng và `🗑️ Xóa Trắng` để reset về 0)*.
- **Cách 2 — Chrome Extension "Nexus Companion" (30 giây, 0đ Proxy):**
  1. Mở `chrome://extensions` ➔ bật **Developer mode** ➔ bấm **Load unpacked** ➔ chọn thư mục `nexus-hybrid\chrome-extension`.
  2. Ghim biểu tượng chữ **N**. Khi xem sản phẩm Shopee/TikTok ➔ bấm **N** ➔ **🚀 Gửi Vào Nexus Quant**.
  3. Quay lại Nexus bấm **🔄 Đồng Bộ Live** để đổ dữ liệu thật vào bảng và 3D.
- **Cách 3 — Nối API Sàn 24/7:** Điền khóa Shopee (`open.shopee.com`), TikTok (`partner.tiktokshop.com`), Facebook/Zalo OA trong `nexus-hybrid\backend\.env` và theo dõi tại mục **🔌 Hybrid API & Bảo Mật**.

### 4. Thanh công cụ trên cùng
- **4 chấm tròn đổi màu giao diện:** `🌌 Cosmic Velvet` (Tím Hồng) • `🌅 Sunset Ember` (Vàng Cam) • `🌊 Deep Sapphire` (Xanh Lam) • `☀️ Pearl Silk` (Nền Sáng).
- **🔄 Đồng Bộ Live** (hút dữ liệu thật từ Backend) • **🔌 Hybrid Hub** • **🌐 VI | EN** • **🤖 Nút tròn góc dưới phải** (mở nhanh Trợ lý AI ở mọi trang).

---

## MẶT 2: 14 CHỨC NĂNG, CÁCH ĐỌC 3D & BẢO MẬT

### 5. Bản đồ 14 chức năng (Nhìn 5 giây hiểu ngay)

| Nhóm | Mục trên Menu | Công dụng thực tế |
| :--- | :--- | :--- |
| **Dữ liệu & AI** | **📥 Nạp Dữ Liệu Review** | Kéo thả Excel/CSV hoặc nạp bộ mẫu `[DEMO]`. |
| | **📊 Tổng Quan Điều Hành** | Xem 4 chỉ số chính: Tổng phản hồi, CSAT (/5.0), % Khen, Tiền nguy cơ mất. |
| | **👥 Tình Báo Khách Hàng** | Phân loại SKU (Ngôi sao / Trung thành / Cảnh báo / Nguy kịch) + lọc bình luận. |
| | **💬 Phản Hồi & ABSA** | Bóc tách 5 khía cạnh lỗi. **Chữ tô đỏ đậm** là cụm từ khiến khách trả hàng. |
| **Tài chính & Quant** | **💰 Tài Chính Đơn Hàng** | Nhập Giá bán, Giá vốn, Ads, Phí sàn, % Hoàn ➔ ra **Lãi ròng** & **Ngưỡng Ads tối đa**. |
| | **📈 Dự Báo Time-Series** | Kéo 4 thanh trượt xem dự báo 7–90 ngày (Xanh = Cơ sở, Đỏ đứt = Kịch bản xấu nhất). |
| | **🎯 Tình Báo Cạnh Tranh** | Biểu đồ Radar so sánh năng lực shop với chuẩn Mall (4.6★, hoàn < 5%). |
| | **🎲 Mô Hình Quant 3D** | Bảng chênh lệch giá Shopee vs TikTok, **Bản đồ 3D cao độ**, Google Trends VN. |
| **Trợ lý & Hybrid** | **🔌 Hybrid API & Bảo Mật** | Watchlist đối thủ, Google Trends VN trực tiếp, Hộp thư đa sàn, khóa API. |
| | **🤖 Trợ Lý CSKH Reply** | Dán bình luận khách ➔ AI dịch tiếng lóng & sinh **3 giọng trả lời** + nút Chép. |
| | **👔 Trợ Lý Giám Đốc BI** | Chọn câu hỏi gợi ý hoặc hỏi tự do ➔ AI đọc dữ liệu thật và trả lời ngay. |
| **Hệ thống** | **📄 Xuất Báo Cáo** | Xuất **Excel 4 Sheet**, **CSV chuẩn UTF-8** (không lỗi font) hoặc **In PDF**. |
| | **⚙️ Giám Sát & 🔧 Cài Đặt** | Xem CPU/RAM/Latency, chỉnh URL Backend và nhập khóa bảo mật `X-Nexus-Api-Key`. |

### 6. Cách đọc Bản đồ 3D Quant cho người không chuyên
- **Thao tác:** Kéo chuột trái để xoay 360° • Lăn chuột để thu phóng • **Rê chuột vào quả cầu SKU** để xem số liệu • Bấm 4 nút góc trên trái để đổi màu nền 3D.
- **Ý nghĩa 4 vùng màu:**
  - 🌊 **Xanh Biển (Đáy sâu):** Giá đang hời, bán khỏe ➔ Nên đẩy mạnh bán.
  - 🟢 **Xanh Lá (Đồng bằng):** Giá & chất lượng cân bằng, ít hoàn hàng.
  - 🟡 **Vàng Cam (Cao nguyên):** Có dấu hiệu lệch giá / phàn nàn ➔ Cần theo dõi.
  - 🔴 **Đỉnh Đỏ (Nguy hiểm):** Giá quá cao so với chất lượng hoặc nhiều lỗi ➔ Dễ nổ hoàn đơn!

### 7. Quy trình Auto-Reply CSKH (3 bước)
1. Đặt Tên Shop, xưng hô và mã Voucher trong **🤖 Trợ Lý CSKH**.
2. Dán bình luận khách (hoặc bôi đen trên Shopee/TikTok Seller ➔ bấm **📥 Đọc Từ Trang** trên Chrome Extension).
3. Bấm **📋 Sao Chép** hoặc **✍️ Điền** (trên Extension) ➔ kiểm tra nhanh và gửi khách.

### 8. Bảo mật Web & Xử lý lỗi hay gặp
- **Bảo mật:** Khóa `X-Nexus-Api-Key` lưu trong `sessionStorage` (tự xóa khi tắt trình duyệt), CORS Allowlist nghiêm ngặt, chống spam 120 req/phút, tự động ẩn danh khách hàng bằng **SHA-256** (Luật 91/2025/QH15).
- **Lỗi hay gặp:**
  - *Chưa thấy bản cập nhật mới:* Bấm **`Ctrl + Shift + R`** để xóa cache trình duyệt.
  - *Báo "Local Client Engine":* Chạy `Chay-Nexus-Hybrid.bat` để bật Backend trên máy.
  - *Extension chưa bắt được giá:* Bấm **F5** trang Shopee/TikTok rồi bấm **🔍 Quét Lại Trang**.
