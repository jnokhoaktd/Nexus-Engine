# Đóng góp Mã nguồn mở — Nexus Open Lab 3D (AI Research & Quant Trading)

Chào mừng cộng đồng lập trình viên, AI Engineer, Quant Researcher và 3D Designer cùng xây dựng giao diện & tính năng cho **Nexus Open Lab 3D**!

## Kiến trúc 2 Gian Phòng Mở
- **Phòng Quant Trading (`zone: "quant"`, bên trái `x < 0`):** Bảng Bloomberg, TradingView Live Chart (`NASDAQ 100`, `XAU/USD`, `BTC/USDT`), Backtest Engine, Algo Dev Desk.
- **Phòng AI Research & Họp Online (`zone: "ai"`, bên phải `x > 0`):** Thư viện OpenAlex/CrossRef, Kho viết bài chung, Phòng họp + Share Màn Hình kiểu Discord (`getDisplayMedia` + `THREE.VideoTexture`).

## Cách tham gia xây chung giao diện AI Lab
1. **Fork repository:** `https://github.com/jnokhoaktd/Nexus-Engine`
2. **Chạy Frontend cục bộ:**
   ```bash
   cd nexus-lab-3d/frontend
   npm install
   npm run dev
   ```
3. **Các khu vực dễ đóng góp nhất:**
   - **Thêm đồ nội thất / mô hình 3D mới:** `frontend/src/components/three/LabStation.tsx` & `LabScene.tsx`
   - **Thêm cử chỉ nhân vật 3D mới:** `frontend/src/components/three/LowPolyAvatar.tsx`
   - **Thêm trạm AI / mô hình Backtest / chỉ báo mới:** `frontend/src/components/stations/`
   - **Thêm mã giao dịch mặc định:** `PRIORITY_SYMBOLS` trong `frontend/src/types/lab.ts`
4. **Gửi Pull Request (PR):** Chạy `npm run build` bảo đảm 0 lỗi TypeScript trước khi mở PR vào nhánh `main`.

## Nguyên tắc cộng đồng
- Giao diện gọn gàng, tối ưu 60fps trên laptop phổ thông.
- Không hardcode API key hoặc dữ liệu nhạy cảm. Mọi kết nối ngoài phải dùng API thật hoặc gắn nhãn `[DEMO]`.
