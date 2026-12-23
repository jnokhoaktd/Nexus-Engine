# KIẾN TRÚC HỆ THỐNG — NEXUS LAB 3D

**Đề tài NCKH Sinh viên (HUB):** *NEXUS ENGINE: Nền tảng phân tích định lượng dựa trên điện toán đám mây phục vụ dự báo rủi ro và hỗ trợ ra quyết định*  
**Nhóm thực hiện:** Trần Đăng Khoa (DH42KH01) & Trần Kim Mỹ Duyên (DH42TM01)  
**Giảng viên hướng dẫn:** PGS.TS. Đinh Nguyễn Duy Hải (Khoa KHDLKD — HUB)  
**Lộ trình:** 10 tháng (`11/2026 – 08/2027`)

---

## 1. Cấu trúc Monorepo

```text
nexus-lab-3d/
├── frontend/          # React + TypeScript + Vite + Tailwind + Zustand + React Three Fiber
├── backend/           # FastAPI + Pydantic v2 + SQLite + WebSocket + Quant/Data Engine
├── shared/            # Contract dùng chung (schemas.py - Pydantic v2)
├── data_samples/      # Dữ liệu mẫu [DEMO] (Olist, UIT-ViSFD, Shopee/TikTok VN, MT5)
├── notebooks/         # Template & notebook .ipynb xuất sang Google Colab
├── .env.example       # Mẫu biến môi trường (không chứa secret thật)
├── ARCHITECTURE.md    # Tài liệu kiến trúc & ranh giới bảo mật
├── HANDOFF.md         # Nhật ký bàn giao giữa các Phase / Agents
└── README_VI.md       # Hướng dẫn cài đặt & chạy nhanh bằng tiếng Việt
```

---

## 2. Sơ đồ luồng dữ liệu & Kiến trúc 6 Trạm 3D

```text
[Trình duyệt: React + R3F 3D Lab Room]
   │
   ├── REST (JSON / Multipart) ──► [FastAPI Local Bridge :8000]
   │                                  ├── /health (Trạng thái tích hợp .env)
   │                                  ├── /api/literature/* (OpenAlex, Semantic Scholar, CrossRef)
   │                                  ├── /api/drive/* (Google Drive OAuth 2.0 -> "Nexus -nckh")
   │                                  ├── /api/datacenter/* (Databank 3 tầng, World Bank, SHA-256, Excel/Stata .dta/.do)
   │                                  ├── /api/quant/* (Lõi toán Python độc lập + Ollama/Gemini/Claude + Colab .ipynb)
   │                                  ├── /api/dev/* (GitHub REST API jnokhoaktd + vscode:// deep-link)
   │                                  └── /api/meet/* (SQLite Friends/Rooms + Google Meet + Whiteboard)
   │
   └── WebSocket (/ws/room/{room_code}) ──► [Realtime Room Manager]
                                              └── Đồng bộ tọa độ 3D, trạm đang đứng, chat & trạng thái
```

---

## 3. Hợp đồng API (API Contract)

Tất cả request/response chuẩn hóa trong `shared/schemas.py` (Pydantic v2):
- `GET /health` -> `HealthResponse`: Trả về trạng thái server, SQLite và cờ kết nối từng dịch vụ (`ollama`, `gemini`, `claude`, `google_drive`, `github`, `world_bank`, `literature`). Không bao giờ lộ giá trị secret.
- `WS /ws/room/{room_code}` -> `WsClientEvent` / `WsServerEvent`: Đồng bộ vị trí `[x, y, z]`, góc quay `yaw`, `station_id`, `role`, và `chat`.
- **Nguyên tắc "No Fake Integrations":** Mọi dịch vụ bị chặn `iframe`/CORS (Google Scholar, Colab, Antigravity, VS Code) phải đi qua API thật, OAuth 2.0, deep-link hoặc Python local bridge. Nếu thiếu key trong `.env`, UI hiển thị rõ `"Chưa kết nối + hướng dẫn cấu hình 1 dòng"` và chỉ bật sandbox `[DEMO]` khi gắn nhãn rõ ràng.

---

## 4. Ranh giới bảo mật & Tuân thủ Luật 91/2025/QH15

1. **Tách bạch Lõi Toán Python khỏi LLM (Chống ảo giác số học):**
   - Toàn bộ phép tính $CM_i$, $Z_{i,t}$, Holt-Winters, Ridge/NNLS $\rightarrow RaR$, $RFM/BG\text{-}NBD/CLV$, ADF, Hurst, Rolling-Origin, Diebold-Mariano, Cohen's Kappa $\kappa$, Monte Carlo chạy 100% deterministic bằng Python (`pandas`, `statsmodels`, `scikit-learn`, `numpy`).
   - LLM (Ollama/Gemini/Claude) **không được phép** tự bịa hay tính tay số liệu tài chính; chỉ nhận đầu ra đã tính hoặc dùng cho phân loại ngữ nghĩa ABSA / tóm tắt văn bản.
2. **Bảo vệ dữ liệu cá nhân (Luật BVDLCN số 91/2025/QH15):**
   - Dữ liệu giao dịch thô chứa PII (tên, SĐT, địa chỉ, mã đơn) **chỉ xử lý cục bộ** với Ollama (`http://localhost:11434`) và SQLite nội bộ.
   - Bắt buộc qua bước **ẩn danh hóa SHA-256** tại Trung Tâm Dữ Liệu trước khi xuất hoặc gửi ra bất kỳ API đám mây nào (Gemini/Claude/Colab).
3. **Không hardcode bí mật:**
   - Mọi API key, OAuth client secret, Folder ID đều đọc từ `.env`.
