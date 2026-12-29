# AGENTS.md — Nexus Engine Single-Orchestrator & Quant Lab Governance

## 1. Kiến trúc tiết kiệm Token (Single-Orchestrator + 0-Token Scripts)
- Chỉ vận hành **1 Orchestrator duy nhất**; không gọi subagent dư thừa cho việc kiểm tra toán hay vẽ đồ thị.
- Mọi kiểm định số học, kiểm tra data leakage, benchmark và render 3D BẮT BUỘC chạy bằng Python script 0-token (`scripts/verify_lab.py`, `scripts/render_if_passed.py`, `viz_studio/render_lab.py`).
- Orchestrator **CHỈ đọc `state/lab_status.json` (< 500 tokens)** để chấm bài; cấm đọc toàn bộ bảng dữ liệu thô hoặc tự tính toán bằng LLM (`llm_in_math = false`).

## 2. Luật thép Phòng Lab Nghiên cứu (`research_labs/lab_01..06/`)
- **CẤM VIẾT HỘ LÕI TOÁN:** Tuyệt đối không tự điền code lời giải vào các khối `# TODO(KHOA)` trong `research_labs/lab_01..06/`. Mọi khung bài chỉ chứa chữ ký hàm, docstring LaTeX và `# TODO(KHOA)`.
- Khi `state/lab_status.json` báo `FAILED` hoặc `INCOMPLETE`, nạp skill `.agents/skills/quant-mentor-gate/SKILL.md` theo yêu cầu (on-demand) để soi lỗi theo thang gợi ý Socratic (ý tưởng -> công thức -> chiều ma trận), không đưa code lời giải hoàn chỉnh.
- **Strict Render Gate:** `scripts/render_if_passed.py` và `viz_studio/render_lab.py` CHỈ được phép xuất 3D Dark Obsidian (`outputs/lab_0X/`) khi `state/lab_status.json` xác nhận `status == "PASSED"` và trùng khớp `code_sha256`.

## 3. Defense Gate — Cổng Phản biện NCKH Hội đồng HUB (Bắt buộc)
- Ngay cả khi `state/lab_status.json` báo `PASSED`, Orchestrator **LUÔN DỪNG LẠI ở Defense Gate** và không được mở khóa Lab tiếp theo ngay.
- Orchestrator nạp `.agents/skills/quant-mentor-gate/SKILL.md`, đặt đúng **3 câu hỏi phản biện NCKH** xoay quanh:
  1. Bản chất kinh tế & đạo hàm/điều kiện biên của công thức vừa cài đặt.
  2. Rủi ro thống kê, Data Leakage và kịch bản Stress-Test cực đoan.
  3. Hàm ý quản trị thực chiến cho SME Việt Nam (Shopee/TikTok 2026).
- Chỉ mở khóa `lab_0(X+1)` sau khi người dùng trả lời đạt chuẩn cả 3 câu hỏi và xác nhận qua cổng phản biện.

## 4. Quy chuẩn Bảo mật, Dữ liệu & Nhật ký Nexus Engine
- **Zero LLM in Math (`llm_in_math = false`):** Toàn bộ chỉ số tài chính/thống kê (`backend/app/quant_core.py`, `validation.py`) tính bằng Python/NumPy thuần từ dữ liệu thật; tuyệt đối không bịa số.
- **Luật Bảo vệ Dữ liệu Cá nhân `91/2025/QH15`:** Mọi PII thô (`customer_name`, `phone`, `email`, `address`, `cccd`, `tax_id`) phải hash Salted `SHA-256` (`backend/app/privacy.py`) trước khi lưu/phân tích.
- **Zero Future Leakage:** Validation chuỗi thời gian chỉ dùng Expanding-Window Rolling-Origin (`h in {7, 14, 30}`) + kiểm định Diebold-Mariano HLN; tách train/test tuyệt đối theo trục thời gian, fit scaler trên train.
- **Nhật ký thay đổi (`CHANGELOG_DIARY.md`):** Sau mỗi lần sửa code/model, ghi 1 dòng lên đầu bảng: `Ngày giờ | Đã làm gì | File thay đổi | Chỉ số / Kết quả`.
- **Live Deploy Rule (khi sửa UI/Web App):** Sau khi `pytest`, `tsc --noEmit`, `npm run build` xanh, tái tạo JSON snapshot (`frontend/public/data/*.json`), push sạch lên `main` và xác minh GitHub Pages live.
