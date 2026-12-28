# HANDOFF.md — Nhật ký bàn giao Nexus Lab 3D (Bản Hoàn Chỉnh 6 Trạm + Game 3D Sống Động)

**Link truy cập công khai Online (ai cũng dùng được trên trình duyệt):**
- **Nexus Lab 3D (Bản đầy đủ 6 trạm & cử chỉ 3D):** https://jnokhoaktd.github.io/Nexus-Engine/lab/
- **Web Thuyết Trình 8 Slide (HUB NCKH):** https://jnokhoaktd.github.io/Nexus-Engine/

---

## 1. Các tính năng đã hoàn thiện & deploy Online
- **Thế giới Game 3D sống động (React Three Fiber):**
  - Nhân vật 3D có khớp tay/chân/đầu và đạo cụ tương tác trực tiếp: **Ngồi mở Laptop gõ phím**, **Ngồi đọc bài báo khoa học**, **Ngồi viết bài NCKH**, **Làm thí nghiệm định lượng**, **Họp & thảo luận nhóm**, **Đi dạo**.
  - 6 trạm nội thất 3D riêng biệt (Kệ sách gỗ + đèn bàn, Tủ hồ sơ Drive, Server Rack đèn LED nhấp nháy, Bàn thí nghiệm Hologram + 3 bình phản ứng, Bàn lập trình 2 màn hình + cây xanh, Bàn họp tròn + ghế lounge).
  - 3 nhân vật NPC cộng sự sống động trong phòng (Trần Kim Mỹ Duyên đang đọc báo, PGS.TS. Đinh Nguyễn Duy Hải đang giám sát thí nghiệm, Cộng sự HUB sẵn sàng họp nhóm).
  - Di chuyển bằng **Click trực tiếp xuống sàn (Click-to-Walk)**, **WASD / Mũi tên**, nút **Cử chỉ Nhân vật 3D** bên trái, hoặc click thẳng 6 trạm để nhân vật tự bước tới ghế và ngồi làm việc. Hỗ trợ tải file `.glb` tùy chỉnh.
- **6 Trạm Phòng Lab hoạt động thật ngay trên trình duyệt:**
  1. **Bàn Đọc Bài Báo:** Gọi **OpenAlex & CrossRef REST API thật**, copy APA 7th 1 click, mở PDF/DOI, Google Scholar, lưu thư viện cá nhân.
  2. **Tủ Hồ Sơ & Tài Liệu:** Trạng thái Google Drive OAuth 2.0 (`Nexus -nckh`), kho mẫu `[DEMO]` và trình soạn thảo đề cương/bản thảo `.md` trực tiếp.
  3. **Trung Tâm Dữ Liệu:** Databank 3 tầng `[DEMO]`, gọi **World Bank DataBank REST API thật**, nhập CSV, lọc ngành, **ẩn danh hóa SHA-256 thật (Web Crypto API — Luật 91/2025/QH15)**, xuất CSV/Excel và **tự động sinh script Stata `.do`**.
  4. **Trạm Định Lượng & AI Hub:** Lõi toán xác định tách bạch LLM ($CM_i$, $Z_{i,t}$, Holt-Winters + $\Delta p \rightarrow RaR$, $CLV_j$, **Monte Carlo 500 kịch bản** + VaR 95%), trạng thái Ollama/Gemini/Claude, **xuất notebook `.ipynb` cho Google Colab** & xuất `HANDOFF.md`.
  5. **Bàn Lập Trình:** Gọi **GitHub REST API thật (`jnokhoaktd/Nexus-Engine`)**, deep-link `vscode://file/`, nhật ký thực thi live.
  6. **Phòng Họp & Kết Bạn:** Đổi tên/vai trò nhân vật 3D, tạo link mời phòng (`?room=...`), kết bạn nghiên cứu, gắn/mở **Google Meet**, bảng trắng & xuất biên bản họp `.md`.
- **Backend Local (`backend/app/main.py`):** FastAPI `/health`, `/api/quant/run` (Python deterministic), SQLite và WebSocket `/ws/room/{room_code}`.

## 2. Mở rộng tùy chọn cho giai đoạn tiếp theo
- Kết nối Backend FastAPI lên Railway/Render và cấu hình `VITE_API_BASE_URL` / `VITE_WS_BASE_URL` nếu muốn WebSocket đa người chơi & Google Drive OAuth 2.0 chạy tập trung trên cloud.
