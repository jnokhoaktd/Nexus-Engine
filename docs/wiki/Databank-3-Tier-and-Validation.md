# Databank 3-Tier & Out-of-Sample Validation (H1 / H2 / H3)

## 1. Hệ thống Dữ liệu Thực & Kiểm chứng
1. **Olist Public E-Commerce (`olist_real_1000`):** 1,000 đơn hàng & đánh giá thực tế trích từ bộ dữ liệu công khai Olist (`46` SKU, `4` ngành hàng đều thỏa $N_c \ge 10$), lưu tại `data/nexus_real_ecommerce_1000_samples.csv`.
2. **Dữ liệu Doanh nghiệp Tải lên (CSV / Excel):** Hỗ trợ kéo thả đơn Shopee/TikTok Shop/Olist với auto-mapping cột và ẩn danh `SHA-256` tức thì.
3. **Kịch bản Mô phỏng Sàn VN 2026 (`[MÔ PHỎNG KỊCH BẢN]`):** Dùng cho stress-test biểu phí Shopee/TikTok 2026, được gắn nhãn tách biệt hoàn toàn với dữ liệu giao dịch thực.

## 2. Phương pháp Kiểm định Ngoài mẫu (Zero Data Leakage)
- **Giả thuyết H1 (`Rolling-Origin Walk-Forward`):** Tại mỗi điểm cắt thời gian $t_0$, cả Holt-Winters và trọng số $w_k \ge 0$ chỉ được huấn luyện trên $[0, t_0)$ và đánh giá trên $[t_0, t_0 + h)$ với $h \in \{7, 14, 30\}$. Kiểm định **Diebold-Mariano (HLN)** xác nhận mức giảm `RMSE` có ý nghĩa thống kê ($p < 0.05$).
- **Giả thuyết H2 (`70/30 Calibration–Holdout`):** Huấn luyện mô hình sống sót Logistic IRLS trên 70% khách hàng và đo `ROC-AUC`, `PR-AUC`, `Brier Score`, `RMSE CLV` trên 30% Holdout đối sánh với `BG/NBD + Gamma-Gamma` (trên 1,000 đơn Olist thực đạt `ROC-AUC = 0.9206`).
- **Giả thuyết H3 (`ABSA 4-bit Local`):** Đánh giá độ lệch F1 cục bộ Q4_K_M và đảm bảo 0 rò rỉ PII.
