# HANDOFF.md — Nhật ký bàn giao Nexus Lab 3D

**Cập nhật lần cuối:** Hoàn tất Phase 0, Phase 1 & Deploy Online GitHub Pages  
**Người bàn giao:** Antigravity  
**Link công khai Online:**
- **Nexus Lab 3D (Web Online):** https://jnokhoaktd.github.io/Nexus-Engine/lab/
- **Web Thuyết Trình 8 Slide:** https://jnokhoaktd.github.io/Nexus-Engine/

---

## 1. Đã hoàn tất (Phase 0 & Phase 1 + Deploy GitHub Pages)
- **Phase 0 (Contract-First):**
  - Cấu trúc monorepo tại `nexus-lab-3d/`: `frontend/`, `backend/`, `shared/`, `data_samples/`, `notebooks/`.
  - `.env.example` với đầy đủ biến cho Ollama, Gemini, Claude, Google Drive (`GOOGLE_DRIVE_FOLDER_NAME="Nexus -nckh"`), GitHub (`GITHUB_OWNER="jnokhoaktd"`), World Bank & Literature.
  - `ARCHITECTURE.md` mô tả luồng dữ liệu, API contract và ranh giới bảo mật theo Luật BVDLCN 91/2025/QH15.
  - `shared/schemas.py` định nghĩa toàn bộ contract Pydantic v2.
- **Phase 1 (Runnable Skeleton + 3D Lab Room):**
  - `backend/` FastAPI với `GET /health` (kiểm tra thật SQLite + Ollama + trạng thái `.env`), SQLite khởi tạo bảng `lab_rooms`, `saved_papers`, `friends`, WebSocket room `/ws/room/{room_code}` đồng bộ vị trí/trạm/chat.
  - `frontend/` React + TypeScript + Vite + Tailwind + Zustand + React Three Fiber phòng Lab 3D sáng sủa phong cách học thuật, nhân vật low-poly di chuyển WASD/Arrow + hỗ trợ tải `.glb` tùy chỉnh, camera Orbit/Zoom mượt, 6 trạm tương tác phát sáng khi lại gần, bấm `E` hoặc Click mở Drawer trạng thái kết nối thật.
  - Tương thích chạy Online HTTPS trên GitHub Pages (`/lab/`, không lỗi Mixed-Content, gắn nhãn rõ `[DEMO]` khi chưa nối backend công khai; hỗ trợ `VITE_API_BASE_URL` / `VITE_WS_BASE_URL`).
  - `README_VI.md` hướng dẫn chạy 2 lệnh trên Windows PowerShell.

## 2. Việc cần làm tiếp theo (Phase 2 -> Phase 5 cho Claude / Antigravity)
- **Phase 2 (Literature & Drive Station):**
  - Kết nối thật OpenAlex, Semantic Scholar, CrossRef API + nút Google Scholar + lưu thư viện vào SQLite.
  - Tích hợp Google Drive OAuth 2.0 trỏ tới thư mục `GOOGLE_DRIVE_FOLDER_NAME="Nexus -nckh"`.
- **Phase 3 (Data Center + Excel/Stata Bridge):**
  - Quản lý Databank 3 tầng + World Bank DataBank REST API + bộ lọc trực quan + ẩn danh hóa SHA-256 + nhập/xuất `.xlsx`, `.csv`, `.dta` và sinh script `.do`.
- **Phase 4 (Quant Engine & AI Hub):**
  - Lõi toán Python độc lập ($CM_i$, $Z_{i,t}$, Holt-Winters + Ridge/NNLS $\rightarrow RaR$, $CLV$, ADF, Hurst, Rolling-Origin, Diebold-Mariano, Cohen's Kappa, Monte Carlo) + Ollama/Gemini/Claude + xuất `.ipynb` Colab + `HANDOFF.md`.
- **Phase 5 (Dev Desk & Meet/Collab Lounge):**
  - GitHub REST API (`jnokhoaktd`), deep-link `vscode://file/`, hệ thống kết bạn/phòng họp Google Meet + bảng trắng SQLite.
