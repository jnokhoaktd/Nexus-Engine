export interface SlideMeta {
  index: number;
  code: string;
  eyebrow: string;
  title: string;
  shortDesc: string;
  notes: string[];
}

export const SLIDES_META: SlideMeta[] = [
  {
    index: 0,
    code: '01',
    eyebrow: 'ĐỀ TÀI NCKH SINH VIÊN • ĐẠI HỌC NGÂN HÀNG TP.HCM (HUB)',
    title: 'NEXUS ENGINE — Nền tảng phân tích định lượng dựa trên điện toán đám mây',
    shortDesc: 'Trang bìa đề tài, thông tin nhóm nghiên cứu và GVHD Đinh Nguyễn Duy Hải (Khoa KHDLKD - HUB).',
    notes: [
      'Chào mừng Hội đồng khoa học Trường Đại học Ngân hàng TP.HCM (HUB).',
      'Đề tài giải quyết bài toán cốt lõi của SMEs TMĐT: kết hợp dự báo định lượng chuỗi thời gian với tín hiệu cảnh báo sớm từ phản hồi trải nghiệm người mua.',
      'Nhấn nút "Bắt đầu thuyết minh" hoặc phím ArrowRight / Space để bước vào phần bối cảnh thực tiễn.',
    ],
  },
  {
    index: 1,
    code: '02',
    eyebrow: '02 / BỐI CẢNH THỰC TIỄN & KHOẢNG TRỐNG NGHIÊN CỨU',
    title: 'Từ quản trị hậu kiểm sang cảnh báo rủi ro sớm theo SKU',
    shortDesc: 'So sánh đường cong hậu kiểm truyền thống với xung cảnh báo sớm Nexus Engine; 3 nỗi đau SMEs & 2 khoảng trống nghiên cứu.',
    notes: [
      'Biểu đồ bên trái minh họa sự khác biệt giữa báo cáo kế toán hậu kiểm (lagging indicators) và xung cảnh báo sớm của Nexus Engine trước khi biên lợi nhuận gãy.',
      'Click trực tiếp vào từng thẻ nỗi đau (3 Pain Points) hoặc khoảng trống (2 Research Gaps) để nhấn mạnh trước hội đồng.',
    ],
  },
  {
    index: 2,
    code: '03',
    eyebrow: '03 / MỤC TIÊU, CÂU HỎI & GIẢ THUYẾT NGHIÊN CỨU',
    title: 'Khung nghiên cứu 4 trụ cột & Hệ giả thuyết định lượng',
    shortDesc: 'Chuỗi 4 trụ cột liên kết và 3 giả thuyết H1 (RMSE/MAPE), H2 (CLV), H3 (Macro F1 < 2%).',
    notes: [
      'Dòng hạt sáng chảy tuần hoàn qua 4 trụ cột phản ánh cơ chế phản hồi khép kín từ thị trường tới quyết định vận hành.',
      'Click vào từng thẻ giả thuyết H1, H2, H3 để làm sáng trụ cột tương ứng và chỉ số kiểm định cụ thể.',
    ],
  },
  {
    index: 3,
    code: '04',
    eyebrow: '04 / KIẾN TRÚC HỆ THỐNG & TÍNH TOÁN LAI',
    title: 'Hybrid Compute: Tách bạch LLM khỏi lõi toán học Python',
    shortDesc: 'Mô phỏng 2 luồng xử lý song song: ABSA 4-bit cục bộ (LoRA + RAG) và Tường lửa chống ảo giác số học LLM.',
    notes: [
      'Luồng A xử lý ngôn ngữ tự nhiên tiếng Việt (teencode/tiếng lóng + RAG) bằng mô hình ABSA 4-bit cục bộ để bảo mật dữ liệu nội bộ SMEs.',
      'Luồng B giữ toàn bộ tính toán Z-Score, CM_i, RaR và CLV trong lõi Python thuần túy — triệt tiêu hoàn toàn hiện tượng ảo giác số học của LLM.',
      'Có thể bấm "Tăng tốc mô phỏng luồng dữ liệu" và click vào từng node để trình bày chi tiết kỹ thuật.',
    ],
  },
  {
    index: 4,
    code: '05',
    eyebrow: '05 / PHÂN TÍCH THỊ TRƯỜNG & DỰ BÁO RỦI RO',
    title: 'Mô phỏng Holt-Winters 7–30 ngày & Doanh thu rủi ro RaR',
    shortDesc: 'Thanh trượt trực tiếp p_{i,k,t} (5% - 35%) theo 3 ngành hàng cùng 3 công thức Z_{i,t}, CM_i, RaR.',
    notes: [
      'Kéo thanh trượt p_{i,k,t} ngay trong lúc thuyết trình để hội đồng thấy vùng cảnh báo RaR dâng cao và CM_i suy giảm theo thời gian thực.',
      'Chuyển đổi 3 ngành hàng (Thời trang, Mỹ phẩm, Phụ kiện ĐT) để chứng minh tính thích ứng theo cấu trúc chi phí và độ nhạy hoàn hàng từng ngành.',
    ],
  },
  {
    index: 5,
    code: '06',
    eyebrow: '06 / HÀNH VI KHÁCH HÀNG & CHIẾN LƯỢC KINH DOANH',
    title: 'Ma trận phân bổ CLV_j – RaR & 3 nhóm chiến lược hành động',
    shortDesc: 'Biểu đồ 4 góc phần tư động với 36 điểm dữ liệu và 3 nút gom nhóm chiến lược kinh doanh.',
    notes: [
      'Bấm lần lượt vào 3 nút: Định giá động, Quản trị danh mục & tồn kho, Giữ chân VIP để các điểm dữ liệu tự động gom nhóm theo góc phần tư chiến lược.',
      'Công thức CLV_j tích hợp trực tiếp xác suất sống sót s_{j,τ} phụ thuộc cả RFM và phàn nàn khía cạnh p_{j,k}.',
    ],
  },
  {
    index: 6,
    code: '07',
    eyebrow: '07 / THIẾT KẾ THỰC NGHIỆM & KIỂM ĐỊNH THỐNG KÊ',
    title: 'Rolling-Origin Validation & Kiểm chứng chéo đa thị trường',
    shortDesc: 'Cửa sổ trượt Train-Validation-Test, Cohen Kappa >= 0.80, ADF, Hurst (MetaTrader 5) và Diebold-Mariano p < 0.01.',
    notes: [
      'Dữ liệu thực nghiệm gồm 5.000–10.000 phản hồi kèm chuỗi giao dịch Shopee & TikTok Shop ở 3 ngành.',
      'Cơ chế Rolling-Origin ngăn rò rỉ dữ liệu tương lai, kiểm soát mùa khuyến mãi và kiểm chứng chéo thuật toán chuỗi thời gian trên dữ liệu MetaTrader 5.',
    ],
  },
  {
    index: 7,
    code: '08',
    eyebrow: '08 / KẾ HOẠCH 10 THÁNG & SẢN PHẨM KHOA HỌC',
    title: 'Lộ trình triển khai 11/2026 – 08/2027 & Đầu ra công bố',
    shortDesc: 'Biểu đồ Gantt 5 giai đoạn liên kết trực tiếp với 3 sản phẩm khoa học (Báo cáo HUB, Hội thảo KHSV, Tạp chí JABES).',
    notes: [
      'Di chuột hoặc click vào từng giai đoạn trên biểu đồ Gantt để làm sáng sản phẩm khoa học đầu ra tương ứng.',
      'Nhấn mạnh tính khả thi của lộ trình 10 tháng từ chuẩn hóa bộ quy tắc gán nhãn Kappa >= 0.80 đến nghiệm thu và bài gửi JABES.',
    ],
  },
];
