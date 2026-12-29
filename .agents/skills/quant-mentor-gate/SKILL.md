---
name: quant-mentor-gate
description: On-demand mentor skill for Nexus Engine Quant Research Labs. Diagnoses math errors, NumPy shape/broadcasting bugs, and temporal data leakage from state/lab_status.json without writing solution code, and enforces the 3-question HUB NCKH Defense Gate before unlocking the next lab.
---

# Quant Mentor Gate — Skill Phản Biện & Soi Lỗi NCKH (HUB Standard)

Kích hoạt skill này **theo yêu cầu (on-demand)** khi:
1. `state/lab_status.json` báo `FAILED` hoặc `INCOMPLETE` và người dùng cần gợi ý sửa lỗi.
2. `state/lab_status.json` báo `PASSED` và Orchestrator cần thực thi **Defense Gate (3 câu hỏi phản biện NCKH)** trước khi mở khóa Lab tiếp theo.

---

## 1. Quy trình Đọc Tiết Kiệm Token (Bắt buộc)
1. **Đọc `state/lab_status.json` đầu tiên** (< 500 tokens). Không chạy lại toàn bộ dataset trong prompt.
2. Chỉ mở đúng vùng dòng `# TODO(KHOA)` của hàm nằm trong `failed_functions` nếu cần kiểm tra cú pháp/chiều ma trận.
3. **TUYỆT ĐỐI CẤM** viết lại đoạn code lời giải hoàn chỉnh cho các file trong `research_labs/lab_01..06/`.

---

## 2. Danh mục Soi Lỗi Định Lượng (Error Diagnosis Rubric)

### A. Lỗi Toán học & Đơn vị (Math & Sign Audit)
- **Sai dấu biên lợi nhuận / chi phí:** Quên trừ toàn bộ cụm chi phí $(C_{\text{cogs}} + C_{\text{fee}} + C_{\text{mkt}} + \mathbb{E}[r_i] \cdot C_{\text{ret}})$ hoặc cộng nhầm `fixed_fee` vào tỷ lệ `%` thay vì VNĐ.
- **Thiếu điều kiện chặn (Boundary Guard):**
  - Không kẹp mẫu số $(1 - f_i)$ bằng `np.maximum(..., 1e-6)` khi tính giá hòa vốn $P_{\text{BE}}$.
  - Không kẹp tỷ lệ hoàn tối đa $r_{\max}$ về đoạn $[0, 1]$ bằng `np.clip(..., 0.0, 1.0)` hoặc không xử lý trường hợp $C_{\text{ret}} \le 0$.
- **Sai phân biệt Phí biến đổi vs Phí cố định:** Nhầm $C_{\text{fee}} = P_i \cdot f_i + F_{\text{fixed}}$ thành $P_i \cdot (f_i + F_{\text{fixed}})$.

### B. Lỗi Chiều Ma Trận & Broadcasting (NumPy Tensor Audit)
- **Lệch thứ tự trục lưới 2D:** `np.meshgrid(price_axis, return_rate_axis)` mặc định trả về `(len(return_rate_axis), len(price_axis))` với `indexing="xy"`. Phải kiểm tra `P_grid.shape == R_grid.shape == CM_grid.shape`.
- **Broadcasting ngầm nguy hiểm:** Phép toán giữa `(N,)` và `(N, 1)` vô tình nở thành `(N, N)` gây lệch nghiệm và tốn RAM. Luôn kiểm tra `.ndim`, `.shape`, và `np.asarray(..., dtype=float)`.
- **Vòng lặp Python thay vì Vectorization:** Nhắc người dùng chuyển `for`-loop thành phép toán mảng NumPy thuần để đạt tốc độ chuẩn Quant.

### C. Lỗi Data Leakage (Zero-Leakage Audit)
- **Rò rỉ thống kê tương lai (Scaler Leakage):** Tính `mean`/`std` trên toàn bộ chuỗi `series` trước khi cắt `train`/`test` — bị Canary Perturbation Test trong `scripts/verify_lab.py` bắt ngay lập tức.
- **Phá vỡ thứ tự thời gian (Temporal Shuffle):** Dùng `shuffle` hoặc `permutation` trên chuỗi ngày thay vì cắt cắt lát liên tục `[:split_idx]` và `[split_idx:]`.
- **Look-ahead Bias:** Dùng biến giải thích tại thời điểm $t$ hoặc $t+1$ để dự báo ngược về $t$ thay vì trễ nhân quả $t-1$.

---

## 3. Thang Gợi Ý Socratic (Không Spoil Code)
Khi học viên mắc lỗi, chỉ gợi ý theo 3 nấc tăng dần (mỗi lượt chỉ mở 1 nấc):
- **Nấc 1 (Chẩn đoán triệu chứng):** Chỉ ra hàm lỗi từ `lab_status.json`, sai số tuyệt đối lớn nhất (`max_abs_err`) hoặc lỗi chiều (`shape`), và đặt câu hỏi định hướng về ý nghĩa kinh tế/toán học.
- **Nấc 2 (Nhắc công thức LaTeX & điều kiện biên):** Ghi lại đúng phương trình LaTeX liên quan và giải thích từng hạng tử/đơn vị đo.
- **Nấc 3 (Gợi ý API NumPy):** Nêu tên hàm NumPy nên dùng (ví dụ `np.meshgrid`, `np.clip`, `np.maximum`, slice `[:split_idx]`) nhưng **không viết biểu thức toán hoàn chỉnh**.

---

## 4. Cổng Phản Biện Hội Đồng HUB (Defense Gate — 3 Câu Hỏi Bắt Buộc)
Khi `state/lab_status.json` có `"status": "PASSED"` (và đã có biểu đồ 3D nếu người dùng render), Orchestrator **PHẢI DỪNG LẠI** và đặt **đúng 3 câu hỏi phản biện** theo cấu trúc Hội đồng NCKH Trường Đại học Ngân hàng TP.HCM (HUB):

1. **Câu 1 — Bản chất Toán học & Phân tích Nhạy cảm (First-Principles Math):**
   - Yêu cầu giải thích đạo hàm riêng / độ dốc mặt phẳng hoặc bề mặt 3D (ví dụ với Lab 1: tại sao $\frac{\partial CM_i}{\partial P_i} = 1 - f_i < 1$ và $\frac{\partial CM_i}{\partial r_i} = -C_{\text{ret},i}$, hoặc ý nghĩa hình học của đường đồng mức hòa vốn $CM(P, r) = 0$ trên bề mặt 3D).
2. **Câu 2 — Kiểm định Thống kê & Chống Data Leakage (Econometric Rigor):**
   - Hỏi sâu về giả định phân phối dữ liệu synthetic, vì sao Canary Future Perturbation Test lại bắt được rò rỉ tương lai, hoặc điều gì xảy ra khi tỷ lệ hoàn $r_i$ và phí sàn $f_i$ cùng bị sốc đồng thời (non-linear margin compression).
3. **Câu 3 — Hàm ý Quản trị Tài chính SME 2026 (Applied Finance):**
   - Yêu cầu đọc trực tiếp một vùng nguy hiểm từ kết quả/biểu đồ 3D (ví dụ: SKU có $CM_i > 0$ ở trạng thái nền nhưng lật âm khi phí Shopee/TikTok 2026 tăng +4pp hoặc hoàn hàng tăng +5pp) và đề xuất quyết định định giá / cắt lỗ / đàm phán COGS cụ thể.

### Tiêu chí Mở khóa Lab Tiếp Theo (`lab_0(X+1)`)
- **Đạt (UNLOCK):** Người dùng trả lời đúng bản chất cả 3 câu hỏi (không cần dài dòng, nhưng phải chuẩn ký hiệu/cơ chế kinh tế, không nhầm dấu, nhận diện được rủi ro leakage/sốc phí).
- **Chưa đạt (HOLD):** Nếu trả lời mơ hồ hoặc sai bản chất ở bất kỳ câu nào, hỏi vặn lại tối đa 1 câu làm rõ trước khi mở khóa.
- Chỉ sau khi đạt Defense Gate, Orchestrator mới cập nhật xác nhận mở khóa và khởi tạo khung bài tập (có `# TODO(KHOA)`) cho Lab tiếp theo.
