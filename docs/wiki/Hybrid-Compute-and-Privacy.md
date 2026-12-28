# Hybrid Compute & Privacy (Luật 91/2025/QH15)

## 1. Nguyên tắc Tách biệt LLM và Toán học (`llm_in_math = false`)
LLM chỉ được phép đảm nhiệm vai trò **trích xuất tín hiệu ngữ nghĩa có cấu trúc** (cảm biến ABSA 4-bit cho 4 khía cạnh: *Chất liệu, Kích cỡ, Đóng gói, Hậu mãi*) và **diễn giải báo cáo** dựa trên số liệu đã tính sẵn. Toàn bộ phép tính tài chính, hồi quy NNLS, Holt-Winters, Monte Carlo và kiểm định thống kê đều chạy bằng **Python + NumPy xác định**.

## 2. Tuân thủ Luật Bảo vệ Dữ liệu Cá nhân số 91/2025/QH15
Trước khi dữ liệu đơn hàng/đánh giá đi vào lõi phân tích (`backend/app/privacy.py`):
1. **Loại bỏ PII trực tiếp:** Xóa bỏ hoàn toàn các trường `customer_name`, `phone`, `email`, `address`, `cccd`, `tax_id`.
2. **Làm sạch văn bản tự do:** Redact SĐT, Email, CCCD xuất hiện trong nội dung bình luận (`[PHONE_REDACTED]`, `[EMAIL_REDACTED]`).
3. **Salted SHA-256 Pseudonymization:** Mã hóa định danh khách hàng thành `sha256_<16_hex>` không thể dịch ngược.
4. **Zero Cloud Leak (H3):** Mô hình ngôn ngữ 4-bit (`GGUF Q4_K_M`) chạy hoàn toàn cục bộ qua `Ollama`, đảm bảo dữ liệu thô SME không rời khỏi máy chủ nội bộ.
