# 📖 CẨM NANG HƯỚNG DẪN TOÀN TẬP TÍNH NĂNG NEXUS ENGINE v8.0
### Hệ Thống Định Lượng (Quant), AI NLP Tiếng Việt, CSKH Tự Động & Trợ Lý Giám Đốc BI Cho Thương Mại Điện Tử

> **Phiên bản:** Nexus Enterprise Suite v8.0  
> **Kiến trúc:** Single-File SaaS 1-Chạm (`Nexus-1-cham.html`) + Máy chủ FastAPI Python Inference Server (`server.py`)  
> **Ngôn ngữ hỗ trợ:** 100% Tiếng Việt Chuẩn + Tiếng Anh (Song ngữ linh hoạt)

---

## 🌟 TỔNG QUAN HỆ THỐNG (13 MODULES HOÀN CHỈNH)

Nexus Engine v8.0 được nâng cấp toàn diện từ v7.5, bổ sung **2 Trợ lý Trí tuệ Nhân tạo cốt lõi** phục vụ vận hành e-commerce và bán hàng:
1. 🤖 **Trợ Lý CSKH & Reply Khách Hàng AI:** Tự động nhận diện khiếu nại, dịch nghĩa tiếng lóng Gen Z / teen code, sinh câu trả lời tức thì theo 3 phong cách (Chuyên nghiệp, Thân thiện Gen Z, Xử lý khủng hoảng bồi thường voucher).
2. 👔 **Trợ Lý Giám Đốc & Báo Cáo Điều Hành BI:** Chuyên gia phân tích dữ liệu và tài chính ảo, trả lời mọi câu hỏi của chủ doanh nghiệp bằng số liệu thực tế của cửa hàng.

---

## 📋 CHI TIẾT CÁC PHÂN HỆ VÀ CÁCH SỬ DỤNG

### PHẦN 1: DỮ LIỆU & DEEP LEARNING ABSA

#### 1. Nạp Dữ Liệu Review (`import`)
- **Chức năng:** Kéo thả tệp Excel/CSV (`.xlsx`, `.xls`, `.csv`) xuất từ Shopee, TikTok Shop, Lazada, Tiki, Facebook.
- **Tính năng thông minh v8.0:** Tự động nhận diện linh hoạt mọi biến thể tiêu đề cột (Mã SKU, Nội dung đánh giá, Số sao, Rating, Comment...).
- **Xử lý:** Tự động làm sạch dữ liệu, chuẩn hóa tiếng Việt và tính toán phân bổ cảm xúc tức thì.

#### 2. Tổng Quan Điều Hành (`executive`)
- **Chỉ số KPI cấp cao:**
  - Tổng số phản hồi đã qua xử lý.
  - Điểm hài lòng khách hàng CSAT toàn shop (thang điểm 5.0).
  - Tỷ lệ tích cực tăng trưởng (%).
  - Dự báo thất thoát dòng tiền hàng tháng do khiếu nại (VND).
- **Biểu đồ trực quan:**
  - Biểu đồ Doughnut phân bổ cảm xúc (Tích cực / Tiêu cực / Trung lập).
  - Biểu đồ cột phân bổ thang điểm từ 1 sao đến 5 sao.
  - Đường xu hướng trôi cảm xúc (CSAT Drift) qua các tháng.
  - Khuyến nghị điều hành chiến lược tức thì từ AI.

#### 3. Tình Báo Khách Hàng (`customers`)
- **Ma trận SKU Cohort:** Phân loại sản phẩm thành 4 nhóm: *Champions* (Ngôi sao), *Loyal* (Trung thành), *At-Risk* (Nguy cơ), *Lost/Crisis* (Khủng hoảng).
- **Radar Psychographics:** So sánh năng lực shop vs kỳ vọng người tiêu dùng trên 5 khía cạnh tâm lý.
- **Comment Explorer:** Ô tìm kiếm thông minh theo từ khóa tiếng Việt, tiếng lóng, mã SKU, kèm nút **"🤖 Trả lời"** chuyển thẳng nội dung sang Chatbot CSKH.

#### 4. Phản Hồi & ABSA Deep AI (`feedback`)
- **ABSA (Aspect-Based Sentiment Analysis):** Đo lường 5 khía cạnh vận hành cốt lõi:
  1. Chất lượng & Vật liệu
  2. Size & Phom dáng thực tế
  3. Đóng gói & Vận chuyển
  4. Giá cả & Độ đáng tiền
  5. Chăm sóc & Đổi trả CSKH
- **Bảng thất thoát tài chính:** Quy đổi lỗi vận hành trực tiếp ra số tiền thiệt hại hàng tháng (VND).
- **Mô phỏng Transformer Attention Weights:** AI làm nổi bật trực tiếp các cụm từ độc hại gây huỷ đơn và trả hàng (trọng số attention > 0.8 màu đỏ, < 0.3 màu xanh).

---

### PHẦN 2: TÀI CHÍNH QUANT & ARBITRAGE

#### 5. Tài Chính Đơn Hàng (`unit`)
- **Unit Economics Calculator:** Nhập giá bán, giá vốn COGS, chi phí quảng cáo CAC, phí sàn TMĐT, tỷ lệ hoàn hàng, chi phí đóng gói fulfillment.
- **Kết quả tính toán:** Doanh thu thuần, Lợi nhuận ròng thực, và Ngưỡng CAC tối đa được phép chi tiêu trước khi bị lỗ.
- **Biểu đồ thác nước Waterfall:** Bóc tách từng lớp chi phí từ giá bán đến lợi nhuận ròng.

#### 6. Dự Báo Time-Series v7.5 (`predictive`)
- **Bảng điều khiển siêu tham số tương tác:**
  - Chân trời dự báo (Horizon: 7 - 90 ngày).
  - Hệ số làm mượt (Alpha: 0.05 - 0.95).
  - Biên độ mùa vụ (Beta: 0.05 - 0.50).
  - Cú sốc thị trường (Sigma Shock: 0.01 - 0.20).
- **Biểu đồ đa kịch bản:**
  - Đường màu xanh lá (Baseline): Kịch bản cơ sở.
  - Đường đứt nét đỏ (Stress-Test): Kịch bản thảm họa.
  - Đường đứt nét xanh dương (Optimistic): Kịch bản lạc quan.
  - Dải mờ Confidence Band 95%: Vùng sai số cho phép.
- **Phân rã chuỗi thời gian (Decomposition):** Xu hướng (Trend), Mùa vụ (Seasonality), Nhiễu trắng (Residual Noise).
- **Chỉ số đo lường:** MAPE (3.42% - Rất chính xác), ADF test (p = 0.012 - Chuỗi dừng ổn định), Hurst exponent (H = 0.68 - Xu hướng tiếp diễn).

#### 7. Tình Báo Cạnh Tranh (`competitors`)
- **Radar đối đầu:** So sánh Shop của bạn với Shop Top 1 thị trường.
- **Bảng tiêu chuẩn cạnh tranh:** Đối chiếu CSAT, thời gian giao hàng, tỷ lệ hoàn hàng, giá trung bình AOV, tốc độ phản hồi tin nhắn.

#### 8. Mô Hình Quant 3D & Trend (`opportunities`)
- **Ma trận Statistical Arbitrage:** Tính chênh lệch giá (Spread = Shopee - TikTok), Realized Volatility, Mean Reversion Z-Score, và phát tín hiệu: `HẠ GIÁ/BÁN XẢ`, `TĂNG ĐẦU TƯ`, `GIỮ GIÁ`.
- **Khối không gian 3D Tôpô (Three.js):**
  - Trục X: Vận tốc tăng trưởng (Momentum Velocity).
  - Trục Y: Điểm lệch định giá (Mean Reversion Z-score).
  - Trục Z: Độ rủi ro biến động (Realized Volatility).
  - Xoay 360 độ tương tác chuột để soi từng quả cầu SKU.
- **Social Trend Radar:** Đo lường volume thảo luận và % tăng trưởng từ khóa trên Shopee, TikTok, Facebook, X.

---

### PHẦN 3: AI TRỢ LÝ BÁN HÀNG & ĐIỀU HÀNH (MỚI TRONG v8.0)

#### 9. Trợ Lý CSKH & Reply Khách Hàng AI (`sales_bot`)
- **Cấu hình thương hiệu (Brand Persona):**
  - Đặt tên Shop (mặc định: *Nexus Store*).
  - Chọn cách xưng hô: *Shop - Bạn*, *Em - Anh/Chị*, *Tụi mình - Cậu*.
  - Mã Voucher tri ân bồi thường (mặc định: *NEXUSVIP20*).
  - Số Hotline khẩn cấp (mặc định: *1900 6868*).
- **Bộ phân tích NLP Tiếng Việt & Tiếng Lóng (Slang Translator):**
  - Tự động bóc tách từ ngữ giới trẻ: *xịn xò, đỉnh chóp, flop, vcl, phèn, bom hàng, rep chậm, xinh xỉu, 10 điểm ko có nhưng...*
  - Xác định khía cạnh khiếu nại (Size, Chất lượng, Giao hàng, Đổi trả, Khen ngợi) và mức độ cảm xúc khẩn cấp.
- **Bộ sinh 3 phong cách trả lời tức thì:**
  - 👔 **Chuyên nghiệp & Tận tâm:** Trang trọng, lịch thiệp, giữ chuẩn mực uy tín thương hiệu.
  - ⚡ **Thân thiện & Giới trẻ (Gen Z):** Ấm áp, vui vẻ, duyên dáng, xoa dịu cảm xúc nhanh.
  - 🛡️ **Xử lý Khủng hoảng & Bồi thường:** Nhận trách nhiệm nhanh, gửi đổi hàng 1-1 miễn phí tận nhà, kèm voucher bù đắp.
  - Mỗi câu trả lời đều có nút **"📋 Sao Chép"** 1-chạm để dán ngay vào Shopee Chat/TikTok Chat/Facebook.
- **Công cụ tự động hóa hàng loạt (Batch Auto-Reply):** Bấm nút *"⚡ Sinh Hàng Loạt Trả Lời Cho Tất Cả Review"* để AI chuẩn bị sẵn lời phản hồi cho toàn bộ các review 1-2 sao, chỉ cần bấm "Duyệt & Gửi".

#### 10. Trợ Lý Giám Đốc & Báo Cáo Điều Hành BI (`executive_bot`)
- **Đóng vai trò:** Giám Đốc Dữ Liệu (Chief Data Officer) và Cố Vấn Định Lượng Ảo cho chủ doanh nghiệp.
- **Bộ câu hỏi nhanh 1-chạm (Quick Strategic Prompts):**
  1. 📊 *Tóm tắt sức khỏe kinh doanh & 3 điểm rủi ro lớn nhất hôm nay*
  2. 💸 *Mặt hàng nào đang gây thất thoát nhiều tiền nhất và nguyên nhân là gì?*
  3. 🎯 *Khoảng trống thị trường (Market Gap) để mở rộng sản phẩm?*
  4. 📉 *Dự báo doanh thu & tỷ lệ hoàn hàng 30 ngày tới theo kịch bản Stress-test*
  5. ⚡ *Khuyến nghị điều chỉnh giá Arbitrage giữa Shopee và TikTok Shop*
  6. 🚀 *Đề xuất 4 hành động chiến lược cần thực thi ngay trong tuần này*
- **Hộp thoại tương tác tự do:** Chủ doanh nghiệp có thể gõ bất kỳ câu hỏi nào bằng ngôn ngữ tự nhiên. AI đọc trực tiếp cơ sở dữ liệu hiện tại (`D.sku`, `D.aspects`, `D.dist`, `Unit Economics`, `Time-Series`) để trả lời kèm số liệu VND, %, nguyên nhân gốc rễ và giải pháp.
- **Nút xuất báo cáo:** Bấm *"🖨️ Xuất Báo Cáo Executive Briefing"* để in hoặc lưu file PDF gửi hội đồng quản trị.

---

### PHẦN 4: HỆ THỐNG & QUẢN TRỊ

#### 11. Trung Tâm Xuất Báo Cáo (`reports`)
- **📊 Xuất File Excel Full BI (`.xlsx`):** Tự động sinh file Excel chuyên nghiệp gồm 4 Sheet tách biệt:
  1. Sheet *Tổng Quan* (Chỉ số KPI, doanh thu, thất thoát).
  2. Sheet *Phân Tích SKU* (Bảng thống kê toàn bộ các mã hàng, Z-score, tỷ lệ hoàn).
  3. Sheet *Khía Cạnh ABSA* (Thống kê số lượng hài lòng, phàn nàn và thiệt hại).
  4. Sheet *Dữ Liệu Đánh Giá* (Toàn bộ các dòng bình luận đã làm sạch và gắn nhãn cảm xúc).
- **📑 Xuất File CSV Chuẩn UTF-8 (`.csv`):** Đính kèm ký tự BOM để mở trên Excel Việt Nam không bao giờ bị lỗi font.
- **🖨️ In Báo Cáo PDF Executive:** Căn lề chuẩn A4 sẵn sàng ký duyệt.

#### 12. Giám Sát Hệ Thống (`system`)
- Theo dõi CPU (%), RAM (GB), độ trễ phản hồi AI (Latency ms) và trạng thái sẵn sàng của mô hình.

#### 13. Cài Đặt Hệ Thống (`settings`)
- Chuyển đổi ngôn ngữ Tiếng Việt / English.
- Tùy chỉnh URL Backend FastAPI (`http://127.0.0.1:8000/api/v1`).
- Chế độ tính toán Quant: *Local Hybrid Quant AI* hoặc *Cloud Deep Quant LLM*.

---

## 🚀 HƯỚNG DẪN KHỞI CHẠY HỆ THỐNG

### Cách 1: Chạy Siêu Tốc 1-Chạm (Không cần cài đặt, không cần backend)
- Nhấp đúp chuột trực tiếp vào tệp `Nexus-1-cham.html`.
- Ứng dụng sẽ tự động mở trên trình duyệt web mặc định (Chrome, Edge, Cốc Cốc, Brave, Safari).
- Toàn bộ 13 phân hệ, các biểu đồ Chart.js, mô hình 3D Three.js, Chatbot CSKH, Trợ lý Giám đốc và công cụ xuất Excel hoạt động 100% bằng JavaScript Client-side mượt mà!

### Cách 2: Chạy Toàn Bộ Hệ Thống Kèm Máy Chủ FastAPI Python Backend
- Nhấp đúp chuột vào tệp `Chay-Nexus.bat` trên máy của bạn.
- Hệ thống sẽ:
  1. Khởi động tiến trình ngầm FastAPI Python tại cổng `8000`.
  2. Tự động mở trình duyệt tại địa chỉ `http://127.0.0.1:8000/nexus`.
  3. Đèn trạng thái trên giao diện sẽ hiển thị màu xanh lá: `Máy chủ FastAPI Hoạt động`.
