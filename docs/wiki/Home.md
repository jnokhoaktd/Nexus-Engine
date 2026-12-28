# Nexus Engine — Research Wiki (NCKH HUB)

Chào mừng đến với **Wiki Nghiên cứu Khoa học & Kỹ thuật** của **Nexus Engine** — hệ thống ra quyết định kinh doanh định lượng và quản trị rủi ro hoàn hàng cho doanh nghiệp TMĐT vừa và nhỏ (SMEs).

## Liên kết Nhanh
- **Live Web App (GitHub Pages):** https://jnokhoaktd.github.io/Nexus-Engine/
- **Legacy `/nexus/` Route (Đã nâng cấp):** https://jnokhoaktd.github.io/Nexus-Engine/nexus/
- **Tài liệu Hướng dẫn In 2 Trang A4:** https://jnokhoaktd.github.io/Nexus-Engine/guide/
- **Bộ Slide Thuyết minh NCKH (Tách riêng):** https://github.com/jnokhoaktd/bai-thuyet-minh-nckh-nexus

## Danh mục Tài liệu Wiki
1. [Hybrid Compute & Privacy (Luật 91/2025/QH15)](./Hybrid-Compute-and-Privacy.md)
2. [Quantitative Core Equations (4 Phương trình Chuẩn)](./Quantitative-Core-Equations.md)
3. [Databank 3-Tier & Out-of-Sample Validation (H1/H2/H3)](./Databank-3-Tier-and-Validation.md)
4. [Operations & Defense Guide (Vận hành & Trình diễn Hội đồng)](./Operations-and-Defense-Guide.md)
5. [Formula Evolution Benchmarks (`v1_Baseline` vs. `v2_Challenger`)](./Formula-Evolution-Benchmarks.md)

## Kiến trúc Tổng thể
- **Tầng Dữ liệu & Ẩn danh (`backend/app/privacy.py`):** Strip PII & băm Salted `SHA-256` trước khi lưu/tính toán.
- **Tầng Cảm biến Ngôn ngữ Cục bộ (`backend/app/absa_sensor.py`):** Ollama 4-bit (`GGUF Q4_K_M`) + chuẩn hóa Teencode tiếng Việt + Plan B xác định.
- **Tầng Lõi Định lượng (`backend/app/quant_core.py`, `validation.py`):** Thuần Python + NumPy + Pydantic v2 (`llm_in_math = false`).
- **Tầng Kiểm định QA/QC (`backend/app/qa_qc_gate.py`):** Kiểm tra 6 tiêu chí, chặn cứng HTTP 422 nếu sai phạm trước khi xuất báo cáo.
- **Tầng Trực quan Doanh nghiệp (`frontend/`):** Enterprise Luxury Graphite & Champagne Brass UI, Tôpô 3D 64×64, và **Explorable Explanations Math Lab** (5 bài học tương tác).
