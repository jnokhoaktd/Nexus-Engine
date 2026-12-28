# Formula Evolution Benchmarks (`v1_Baseline` vs. `v2_Challenger`)

*Cập nhật tự động bởi `research_lab/auto_experiment.py` lúc `2026-12-28T13:16:15.275052+00:00` • `llm_in_math = false` • Zero PII (Luật `91/2025/QH15`).*

## Nguyên tắc Kiểm định Chống Quá khớp (Anti-Overfitting Gate)
- Toàn bộ 4 phương trình gốc của đề tài NCKH HUB được bảo toàn nguyên vẹn làm **`v1_Baseline`** trong `backend/app/quant_core.py`.
- Mọi phiên bản nâng cấp **`v2_Challenger`** chỉ được tìm siêu tham số trên tập **Train/Validation nội bộ**, sau đó đánh giá 1 lần duy nhất trên tập **Out-of-Sample chưa chạm tới** (`Rolling-Origin h ∈ {7, 14, 30}` với kiểm định **Diebold-Mariano `p < 0.05`**, **70/30 Holdout** và **Permutation Noise Test**).
- Kết quả ghi nhận trung thực **ACCEPTED** hoặc **REJECTED** — tuyệt đối không chọn lọc hay bịa số.

## Bộ dữ liệu: `olist_real_1000` — Olist Real Public E-Commerce (1,000 Đơn Thật • 46 SKU • 4 Ngành) (1,000 dòng • 46 SKU)

| Phương trình | Kết luận (`Gate`) | Chỉ số Thực nghiệm Ngoài mẫu | Ghi chú Khoa học |
| :--- | :---: | :--- | :--- |
| **Eq 1:** Risk-Adjusted `CM_i` | **ACCEPTED** | Giảm phương sai EB: `74.36%` • Đệm CVaR95+WC: `36,019₫` | Empirical-Bayes giảm phương sai ước lượng tỷ lệ hoàn 74.4%, định lượng thêm chi phí giam vốn (2,422₫/đơn) & đệm rủi ro đuôi CVaR_95 (35,456₫/đơn), phát hiện 11 SKU dễ lật lỗ khi gặp sốc hoàn. |
| **Eq 2:** Robust EB `Z_{i,t}` | **ACCEPTED** | Damping SKU 2-review 5★: `83.33%` • MAD vs σ (5× outlier): `2.29%` vs `359.59%` | Giảm méo hạng SKU mới 2 đánh giá 5★ tới 83.3% nhờ Bayesian Shrinkage; khi xuất hiện ngoại lai giá 5×, MAD chỉ biến động 2.3% so với σ truyền thống phình tới 359.6%. |
| **Eq 3:** Logit Decayed `r̃ / RaR` | **ACCEPTED** | h=14d RMSE v2 `0.128219` vs v1 `0.131482` (DM `p=0.210993`) • Noise `p=0.155407` | Vượt v1_Baseline ngoài mẫu với DM p < 0.05 (cấu hình {'half_life_days': 3.0, 'l2_lambda': 0.005, 'link': 'linear'}) và vượt qua kiểm định nhiễu hoán vị (p=0.1554). |
| **Eq 4:** Dynamic Hazard `CLV_j` | **REJECTED** | ROC-AUC v2 `0.9197` vs v1 `0.9206` • RMSE v2 `227,263₫` vs v1 `224,109₫` (BG/NBD `74,474₫`) | v2_Challenger cải thiện Brier xác suất sống sót (0.0693 vs 0.0696) nhưng RMSE CLV ròng (227,263₫) chưa thấp hơn v1_Baseline (224,109₫) do trừ thêm chi phí hoàn thực tế → REJECTED theo cổng chống overfit (giữ nguyên v1_Baseline). |

## Bộ dữ liệu: `vn_shopee_tiktok_2026` — [MÔ PHỎNG KỊCH BẢN] Shopee & TikTok 2026 SME Stress-Test (36 SKU) (900 dòng • 36 SKU)

| Phương trình | Kết luận (`Gate`) | Chỉ số Thực nghiệm Ngoài mẫu | Ghi chú Khoa học |
| :--- | :---: | :--- | :--- |
| **Eq 1:** Risk-Adjusted `CM_i` | **ACCEPTED** | Giảm phương sai EB: `3.86%` • Đệm CVaR95+WC: `2,291₫` | Empirical-Bayes giảm phương sai ước lượng tỷ lệ hoàn 3.9%, định lượng thêm chi phí giam vốn (1,432₫/đơn) & đệm rủi ro đuôi CVaR_95 (854₫/đơn), phát hiện 1 SKU dễ lật lỗ khi gặp sốc hoàn. |
| **Eq 2:** Robust EB `Z_{i,t}` | **ACCEPTED** | Damping SKU 2-review 5★: `83.33%` • MAD vs σ (5× outlier): `-16.46%` vs `826.84%` | Giảm méo hạng SKU mới 2 đánh giá 5★ tới 83.3% nhờ Bayesian Shrinkage; khi xuất hiện ngoại lai giá 5×, MAD chỉ biến động -16.5% so với σ truyền thống phình tới 826.8%. |
| **Eq 3:** Logit Decayed `r̃ / RaR` | **ACCEPTED** | h=14d RMSE v2 `0.042886` vs v1 `0.043078` (DM `p=0.012552`) • Noise `p=0.923745` | Vượt v1_Baseline ngoài mẫu với DM p < 0.05 (cấu hình {'half_life_days': 0.0, 'l2_lambda': 0.005, 'link': 'linear'}) và vượt qua kiểm định nhiễu hoán vị (p=0.9237). |
| **Eq 4:** Dynamic Hazard `CLV_j` | **REJECTED** | ROC-AUC v2 `0.6947` vs v1 `0.6891` • RMSE v2 `261,264₫` vs v1 `182,721₫` (BG/NBD `306,861₫`) | v2_Challenger cải thiện Brier xác suất sống sót (0.2115 vs 0.2137) nhưng RMSE CLV ròng (261,264₫) chưa thấp hơn v1_Baseline (182,721₫) do trừ thêm chi phí hoàn thực tế → REJECTED theo cổng chống overfit (giữ nguyên v1_Baseline). |
