# Operations & Defense Guide (Vận hành & Trình diễn Hội đồng)

## 1. Khởi chạy Cục bộ (Full Live FastAPI + Python + SQLite)
- **Windows:** Nhấp đúp `Chay-Nexus-Hybrid.bat` hoặc chạy PowerShell:
  ```powershell
  .\start_local.ps1
  ```
- Truy cập `http://127.0.0.1:8000/` (trạng thái badge **`LIVE FASTAPI`**).
- Chạy bộ kiểm thử tự động:
  ```powershell
  pytest -v tests/test_nexus_quant_core.py
  ```

## 2. Bản Demo Online (GitHub Pages)
- Truy cập https://jnokhoaktd.github.io/Nexus-Engine/ (badge **`VERIFIED PYTHON SNAPSHOT`** tải trực tiếp kết quả Python từ `./data/olist_real_1000_python_snapshot.json`).

## 3. Kịch bản Trình diễn 30 Giây trước Hội đồng NCKH HUB
1. Chuyển sang tab **Giải Phẫu Toán Học (6 Tầng)** trên thanh tiêu đề.
2. Nhấn nút **"Chế độ Trình diễn Hội đồng"** để trình bày tuần tự 5 bài học Explorable Explanations (*Đời thường → Kéo thử trực tiếp → Công thức KaTeX*).
3. Ở mỗi bài học, bấm **"Thử Làm Sai Để Hiểu Đúng"** để chứng minh trực quan hậu quả toán học nếu bỏ qua `E[r]·C_ret`, chuẩn hóa `(x - μ)/σ`, độ lệch `Δp`, xác suất sống sót `ŝ`, hoặc dùng Random K-Fold thay cho Rolling-Origin.
4. Quay lại **Hệ Điều Hành Quản Trị**, mở **QA/QC 6/6** và **91/2025** để chốt tính pháp lý & kiểm định.
