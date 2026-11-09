📦 NEXUS-ENGINE-9-MONTHS-ROADMAP
│
├── 📂 Phase_1_Foundation (Tháng 1 - Tháng 2) : "Vạn sự khởi đầu nan"
│   ├── 📚 learn_quant_finance/      # (Vừa học vừa code) Nghiên cứu Z-Score, Unit Economics, Arbitrage
│   ├── 🛠️ environment_setup/        # Khởi tạo Repo, cấu hình Git, cài cắm Python/Node.js, Docker
│   ├── 🗄️ data_engineering/         
│   │   ├── 🐍 shopee_scraper.py     # Tự viết script cào data mẫu (Selenium/Playwright)
│   │   ├── 🔌 tiktok_open_api/      # Kết nối Sandbox API để lấy data thời gian thực
│   │   └── 🧹 text_cleaning.py      # Làm sạch dữ liệu, từ điển map Teencode tiếng Việt
│   └── 🏁 Milestone_1: Có 5.000 dòng data sạch & Nắm được công thức tính Lỗ/Lãi (RaR).
│
├── 📂 Phase_2_AI_Core (Tháng 3 - Tháng 4) : "Linh hồn của Hệ thống"
│   ├── 🧠 nlp_abSA_model/           # (Tùy chọn nhẹ) Code Bi-LSTM/Attention tách khía cạnh
│   ├── 🤖 llm_fine_tuning/          
│   │   ├── 📝 dataset_prep.jsonl    # Chuẩn bị file data gán nhãn cho Llama
│   │   ├── 🚀 lora_finetune.ipynb   # Thuê Google Colab/RunPod chạy LoRA Fine-tune Llama-3 8B
│   │   └── 📦 quantize_4bit.py      # Nén mô hình (Quantization) để chạy mượt trên máy cá nhân
│   └── 🏁 Milestone_2: AI nhận diện đúng 90% lỗi phom dáng/chất liệu & Chạy được trên máy tính.
│
├── 📂 Phase_3_Quant_&_TimeSeries (Tháng 5 - Tháng 6) : "Định lượng & Dự báo"
│   ├── 🧮 unit_economics/           
│   │   └── 💸 revenue_at_risk.py    # Code hàm tính toán bốc hơi dòng tiền từ p_k (Tỷ lệ phàn nàn)
│   ├── 📈 time_series_forecast/     
│   │   ├── 📊 adf_test.py           # Code kiểm định tính dừng của chuỗi dữ liệu
│   │   └── 🔮 holt_winters.py       # Thuật toán dự báo hoàn hàng (Tạo kịch bản dải tin cậy 95%)
│   ├── 🏔️ 3d_quant_surface/         
│   │   └── 🧊 topographic_map.js    # Dùng Three.js dựng bản đồ nhiệt 3D cảnh báo rủi ro (Z-score)
│   └── 🏁 Milestone_3: Ra được các Chart xịn xò (Waterfall, 3D Surface, Forecast) chạy bằng số thật.
│
├── 📂 Phase_4_System_Integration (Tháng 7 - Tháng 8) : "Lắp ráp & Ra mắt SaaS"
│   ├── 💻 frontend_dashboard/       # Dựng UI/UX xịn xò bằng React.js / Next.js / TailwindCSS
│   ├── ⚙️ backend_api/              # Viết API (FastAPI / Node.js) nối Frontend với cục AI Core
│   ├── 🤖 react_ai_agent/           
│   │   ├── 💬 cs_chatbot/           # Tích hợp prompt sinh mã giảm giá & xin lỗi khách
│   │   └── 👔 executive_bi_bot/     # Chatbot báo cáo tài chính cho Giám đốc
│   ├── 📚 rag_pipeline/             # Nhúng VectorDB (Pinecone/Milvus) chống AI bị ảo giác (Hallucination)
│   └── 🏁 Milestone_4: Hoàn thiện MVP Nexus Engine v8.0, bấm nút là chạy mượt mà.
│
└── 📂 Phase_5_Finalization (Tháng 9) : "Chốt hạ & Tỏa sáng"
    ├── 🧪 testing_&_bug_fix/        # Đưa cho vài shop quen dùng thử, bắt bug, sửa lỗi UI/Logic
    ├── 📄 docs_&_thesis/            # Ráp code vào viết báo cáo NCKH (Đã có sẵn mục lục 5 chương)
    ├── 📊 pitch_deck_slide/         # Làm Slide thuyết trình gọi vốn / bảo vệ trước hội đồng
    └── 🏁 Milestone_5: Nộp báo cáo, lên đồ đi bảo vệ và ẵm giải! 🏆
