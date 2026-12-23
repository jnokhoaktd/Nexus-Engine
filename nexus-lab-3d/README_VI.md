# NEXUS LAB 3D — Hướng dẫn chạy cục bộ (Windows PowerShell)

Ứng dụng phòng thí nghiệm nghiên cứu khoa học ảo 3D phục vụ đề tài NCKH sinh viên **Nexus Engine** (HUB, 11/2026–08/2027).

---

## Chuẩn bị cấu hình `.env` (chỉ làm 1 lần)
```powershell
Copy-Item D:\nghien-cuu-ck\nexus-lab-3d\.env.example D:\nghien-cuu-ck\nexus-lab-3d\.env
```
*(Tùy chọn mở `.env` để điền `GEMINI_API_KEY`, `ANTHROPIC_API_KEY`, `GOOGLE_CLIENT_ID`, `GITHUB_TOKEN`, v.v. Nếu chưa điền, hệ thống sẽ báo rõ trạng thái "Chưa kết nối + hướng dẫn cấu hình 1 dòng".)*

---

## Chạy bằng 2 lệnh trên 2 cửa sổ Windows PowerShell

### Lệnh 1 — Khởi chạy Backend Local (FastAPI + SQLite + WebSocket ở cổng `8000`)
```powershell
cd D:\nghien-cuu-ck\nexus-lab-3d\backend; .\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

### Lệnh 2 — Khởi chạy Frontend 3D Lab (React + Vite ở cổng `5173`)
```powershell
cd D:\nghien-cuu-ck\nexus-lab-3d\frontend; npm.cmd run dev
```

Sau khi chạy 2 lệnh trên, mở trình duyệt tại: **http://127.0.0.1:5173/**

---

## Điều khiển trong phòng Lab 3D
- **Di chuyển nhân vật:** `W / A / S / D` hoặc các phím mũi tên `↑ / ← / ↓ / →`
- **Xoay & Zoom camera:** Kéo chuột trái / Cuộn con lăn chuột
- **Mở trạm làm việc:** Đi lại gần trạm rồi bấm **`E`** hoặc **Click chuột** trực tiếp vào trạm / thanh Dock 6 trạm bên dưới
- **Đóng Drawer trạm:** Bấm **`Esc`**
- **Tải Avatar 3D riêng:** Bấm nút **`Tải Avatar .GLB`** ở góc trên phải
