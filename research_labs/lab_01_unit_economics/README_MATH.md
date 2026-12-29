# Lab 01 — Gốc Rễ Toán Học Phương Trình 1: Unit Economics ($CM_i$)

> **Phòng Lab Nghiên Cứu Định Lượng — Nexus Engine (NCKH HUB)**  
> **Quy tắc bất di bất dịch:** Bạn tự tay viết từng dòng NumPy trong `01_synthetic_data.py` và `02_cm_tensor.py`. Hệ thống kiểm định 0-token sẽ chấm sai số `< 1e-4`, kiểm tra Zero Data Leakage, và CHỈ mở khóa đồ thị 3D Dark Obsidian khi code của bạn `PASSED`.

---

## 1. Động Cơ Kinh Tế: Vì Sao Doanh Thu Cao Vẫn Cháy Dòng Tiền?

Trên các sàn TMĐT Việt Nam giai đoạn **2026 (Shopee & TikTok Shop)**, cấu trúc chi phí của một doanh nghiệp SME không còn là hàm tuyến tính đơn giản theo giá vốn nữa, mà chịu tác động đồng thời của **3 lực nén biên lợi nhuận**:

1. **Biến phí sàn tăng theo bậc thang ($f_i$):** Phí cố định ngành hàng + phí thanh toán (~4.91–5.0%) + gói Freeship Xtra / Voucher Xtra / Affiliate KOC, đẩy tổng biến phí $f_i$ lên vùng $14\% \text{ – } 24\%$, cộng thêm **phí cố định mỗi đơn** $F_{\text{fixed}} \approx 3\,000\text{ VNĐ/đơn}$.
2. **Chi phí thu hút đơn hàng ($C_{\text{mkt}, i}$):** Chi phí Ads/Live/Booking phân bổ trên mỗi đơn hàng phát sinh.
3. **Thuế ẩn từ hoàn/hủy hàng ($\mathbb{E}[r_i] \cdot C_{\text{ret}, i}$):** Mỗi đơn bị bom/hoàn không chỉ làm mất doanh thu mà còn đốt trực tiếp phí vận chuyển 2 chiều, bao bì đóng gói, chi phí hoàn kho và tỷ lệ hư hỏng hàng hóa ($C_{\text{ret}, i}$).

---

## 2. Dẫn Giải Chi Tiết Phương Trình 1 ($CM_i$)

Xét SKU thứ $i$ bán ra với giá thực thu sau voucher shop là $P_i$:

### 2.1. Tổng phí sàn TMĐT trên 1 đơn hàng
$$C_{\text{fee}, i} = P_i \cdot f_i + F_{\text{fixed}, i}$$

### 2.2. Biên lợi nhuận đóng góp đơn vị (Contribution Margin)
$$CM_i = P_i - \left(C_{\text{cogs}, i} + C_{\text{fee}, i} + C_{\text{mkt}, i} + \mathbb{E}[r_i] \cdot C_{\text{ret}, i}\right)$$

Khai triển $C_{\text{fee}, i}$ vào biểu thức trên, ta thấy rõ cấu trúc tuyến tính theo $P_i$ và $\mathbb{E}[r_i]$:
$$CM_i(P_i, r_i) = P_i(1 - f_i) - C_{\text{cogs}, i} - F_{\text{fixed}, i} - C_{\text{mkt}, i} - r_i \cdot C_{\text{ret}, i}$$

### 2.3. Đạo hàm riêng & Bản chất độ nhạy (Chuẩn bị cho Hội đồng phản biện HUB)
- **Độ nhạy theo Giá bán:**
  $$\frac{\partial CM_i}{\partial P_i} = 1 - f_i < 1$$
  Tăng giá thêm $1\,000\text{ VNĐ}$ không mang lại trọn vẹn $1\,000\text{ VNĐ}$ lợi nhuận vì sàn lập tức thu thêm $1\,000 \cdot f_i$.
- **Độ nhạy theo Tỷ lệ hoàn hàng:**
  $$\frac{\partial CM_i}{\partial r_i} = -C_{\text{ret}, i} < 0$$
  Mỗi $+1\%$ điểm tỷ lệ hoàn hàng làm bốc hơi ngay $0.01 \cdot C_{\text{ret}, i}$ VNĐ trên **mọi đơn bán ra** (theo giá trị kỳ vọng).
- **Độ nhạy theo Sốc phí sàn:**
  $$\frac{\partial CM_i}{\partial f_i} = -P_i < 0$$
  Các SKU giá cao ($P_i$ lớn) nhưng biên mỏng sẽ là nhóm đầu tiên "lật âm" ($CM_i < 0$) khi sàn tăng phí thêm $+3\text{pp} \text{ đến } +5\text{pp}$.

---

## 3. Hai Ngưỡng Sinh Tử Giải Tích ($P_{\text{BE}}$ và $r_{\max}$)

### 3.1. Giá bán hòa vốn $P_{\text{BE}, i}$
Giải phương trình $CM_i(P_{\text{BE}, i}, r_i) = 0$:
$$P_{\text{BE}, i}(1 - f_i) = C_{\text{cogs}, i} + F_{\text{fixed}, i} + C_{\text{mkt}, i} + \mathbb{E}[r_i] \cdot C_{\text{ret}, i}$$
$$\implies P_{\text{BE}, i} = \frac{C_{\text{cogs}, i} + F_{\text{fixed}, i} + C_{\text{mkt}, i} + \mathbb{E}[r_i] \cdot C_{\text{ret}, i}}{\max(1 - f_i,\, 10^{-6})}$$

*Chú ý hình học:* Vì có mẫu số $(1 - f_i)$, khi phí sàn $f_i$ tăng tuyến tính, giá hòa vốn $P_{\text{BE}, i}$ tăng **phi tuyến (lồi)** — tạo ra hiệu ứng bóp nghẹt biên lợi nhuận (margin squeeze).

### 3.2. Tỷ lệ hoàn hàng tối đa chịu đựng được $r_{\max, i}$
Đặt biên trước hoàn là $M_{\text{pre-ret}, i} = P_i(1 - f_i) - C_{\text{cogs}, i} - F_{\text{fixed}, i} - C_{\text{mkt}, i}$.  
Giải phương trình $M_{\text{pre-ret}, i} - r_{\max, i} \cdot C_{\text{ret}, i} = 0$ và chiếu về miền xác suất $[0, 1]$:
$$r_{\max, i} = \operatorname{clip}\!\left(\frac{M_{\text{pre-ret}, i}}{C_{\text{ret}, i}},\, 0.0,\, 1.0\right) \quad (\text{khi } C_{\text{ret}, i} > 10^{-6})$$

Nếu $\mathbb{E}[r_i] > r_{\max, i}$, SKU đang ở trạng thái **bán càng nhiều càng lỗ**.

---

## 4. Tensor Bề Mặt 3D $CM(P, r)$ & Quy Ước Chiều NumPy

Để vẽ địa hình 3D Dark Obsidian từ **chính hàm của bạn**:
- Trục X (`price_axis`): vector 1D dài $M$ (VD: 64 điểm giá từ $150\,000$ đến $650\,000\text{ VNĐ}$).
- Trục Y (`return_rate_axis`): vector 1D dài $K$ (VD: 64 mức hoàn từ $0\%$ đến $40\%$).
- Lưới tọa độ `P_grid, R_grid = np.meshgrid(price_axis, return_rate_axis, indexing="xy")` có cùng shape `(K, M)`.
- Tensor `CM_grid` có shape `(K, M)`, trong đó đường đồng mức $CM(P, r) = 0$ tách biệt vùng **Lãi (Emerald/Gold)** và vùng **Lỗ chảy máu dòng tiền (Crimson)**.

---

## 5. Kỷ Luật Zero Data Leakage Ngay Từ Lab 1

Trong `01_synthetic_data.py`, hàm `temporal_train_test_split` yêu cầu:
1. Tách tập `train` và `test` **tuyệt đối theo trình tự thời gian** (`[:split_idx]` và `[split_idx:]`), tuyệt đối không `shuffle`.
2. Tính `train_mean` và `train_std` **CHỈ trên `train`**.

Script `scripts/verify_lab.py` chạy bài kiểm định **Canary Future Perturbation Test**: bơm một cú sốc nhân tạo khổng lồ vào phần đuôi tương lai (`test`) và kiểm tra xem `train_mean`, `train_std` của bạn có bị dịch chuyển dù chỉ $10^{-12}$ hay không.

---

## 6. Quy Trình Thực Hành Lab 1

1. Tự viết code vào các khối `# TODO(KHOA)` trong:
   - `research_labs/lab_01_unit_economics/01_synthetic_data.py`
   - `research_labs/lab_01_unit_economics/02_cm_tensor.py`
2. Chạy kiểm định toán học 0-token:
   ```bash
   python3 scripts/verify_lab.py --lab lab_01_unit_economics
   ```
3. Xem trạng thái nén tại `state/lab_status.json`. Nếu `PASSED`, render 3D Dark Obsidian:
   ```bash
   python3 scripts/render_if_passed.py --lab lab_01_unit_economics
   ```
4. Quay lại Orchestrator để trả lời **3 câu hỏi Defense Gate (Hội đồng HUB)** trước khi mở khóa Lab 2.
