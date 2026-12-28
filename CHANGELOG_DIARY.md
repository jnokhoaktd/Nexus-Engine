# CHANGELOG_DIARY.md — Nexus Engine Auto-Learn & Code Change Diary

> Quy tắc: Sau mỗi lần chỉnh sửa code hoặc chạy cập nhật model, BẮT BUỘC ghi 1 mục nhật ký mới lên đầu bảng bên dưới theo mẫu: Ngày giờ | Đã làm gì | File thay đổi | Chỉ số/Kết quả.

| Ngày giờ (UTC) | Đã làm gì | File thay đổi | Chỉ số / Kết quả |
|---|---|---|---|
| 2026-12-28 18:11 UTC | Thêm 4 module Quant/MLOps 0-token (Drift Watchdog, Vectorized Monte Carlo, Model Card & HUB Benchmark, CI Guardrails 91/2025) | `scripts/drift_watchdog.py`, `scripts/monte_carlo_stress.py`, `scripts/generate_model_card.py`, `.github/workflows/ci_guardrails.yml`, `.github/workflows/weekly_autolearn.yml`, `MODEL_CARD.md`, `public/data/*.json`, `frontend/public/data/*.json` | `pytest 10/10 passed`; PII 0 leaks; Drift=`RED` (PSI max `6.8235`, Fee-Shock `+11.41pp`); MC `3,000` runs RaR_30d P50 `10,138,750→13,436,881 VNĐ`; H2 ROC-AUC `0.9206`; H3 Q4_K_M drop `0.00pp` |
| 2026-12-28 18:07 UTC | Auto-Learn (PROMOTED) | `models/registry.json, frontend/public/data/olist_real_1000_python_snapshot.json` | Champ MAE=0.108493 vs Chal MAE=0.100802, RMSE=0.132148 vs 0.118658, DM p=0.000759 |
| 2026-12-28 18:07 UTC | Triển khai tính năng #1 Weekly Auto-Learn (0-token) & hệ thống nhật ký | `scripts/weekly_autolearn.py`, `.github/workflows/weekly_autolearn.yml`, `CHANGELOG_DIARY.md`, `AGENTS.md` | Khởi tạo Champion vs Challenger Rolling-Origin + DM HLN `p < 0.05` |
