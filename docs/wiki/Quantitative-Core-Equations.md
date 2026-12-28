# Quantitative Core Equations (4 Phương trình Chuẩn)

Mọi phương trình được cài đặt chính xác trong `backend/app/quant_core.py` và đối soát giải tích sai số `< 1e-6` trong `backend/app/qa_qc_gate.py`.

## Phương trình 1: Unit Economics & Điểm Hòa Vốn (`CM_i`)
$$CM_i = P_i - \Big(C_{\text{cogs},i} + C_{\text{fee},i} + C_{\text{mkt},i} + \mathbb{E}[r_i]\cdot C_{\text{ret},i}\Big)$$
- **Giá hòa vốn:** $P_{\text{BE}} = \dfrac{C_{\text{cogs},i} + F_{\text{fix}} + C_{\text{mkt},i} + \mathbb{E}[r_i]\cdot C_{\text{ret},i}}{1 - f_{\text{rate}}}$
- **Ngưỡng hoàn tối đa:** $r_{\max} = \text{clip}\!\left(\dfrac{P_i - C_{\text{cogs},i} - C_{\text{fee},i} - C_{\text{mkt},i}}{C_{\text{ret},i}}, 0, 1\right)$

## Phương trình 2: Chỉ số Vị thế Giá–Chất lượng Ngành (`Z_{i,t}`)
$$Z_{i,t} = \frac{S_{\text{qual},i} - \mu_{\text{qual},c}}{\max(\sigma_{\text{qual},c}, 10^{-6})} - \frac{P_i - \mu_{\text{price},c}}{\max(\sigma_{\text{price},c}, 10^{-6})}$$
- Bắt buộc cỡ mẫu ngành $N_c \ge 10$ (nếu $N_c < 10$, cổng QA/QC sẽ chặn xuất báo cáo).

## Phương trình 3: Tỷ lệ Hoàn Điều chỉnh & Doanh thu Rủi ro (`r̃` & `RaR`)
$$\tilde{r}_{i,t+h} = \text{clip}\!\left(\hat{r}^{\text{HW}}_{i,t+h} + \sum_{k=1}^{4} w_k\,\Delta p_{i,k,t},\; 0,\; 1\right), \quad \Delta p_{i,k,t} = p_{i,k,t} - \bar{p}_{i,k}$$
- Trọng số $w_k \ge 0$ được học bằng **Projected Non-Negative Ridge Regression (NNLS)** thuần NumPy chỉ trên tập Train.
- **Revenue-at-Risk:** $\text{RaR}_{i,t+h} = \hat{D}_{i,t+h} \cdot P_i \cdot \tilde{r}_{i,t+h}$ với $h \in \{7, 14, 30\}$ ngày.

## Phương trình 4: Giá trị Vòng đời Khách hàng Mở rộng (`CLV_j(T)`)
$$\text{CLV}_j(T) = \sum_{\tau=1}^{T} \frac{\hat{s}(x_{\text{RFM}}, p_k, \text{Price})^{\tau^{0.65}} \cdot \mathbb{E}[m_{j,\tau}]}{(1 + d)^\tau} - \text{CAC}_j$$
- Khi thiếu chi phí thu hút khách hàng $\text{CAC}_j$, hệ thống tự động chuyển sang chế độ `gross_pre_cac` và ghi nhãn minh bạch.
