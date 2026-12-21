import PptxGenJS from 'pptxgenjs';
import { SLIDES_META } from '../data/slidesMeta';

const C = {
  paper: 'F7F6F2',
  white: 'FFFFFF',
  muted: 'EFECE4',
  border: 'DCDAD3',
  ink: '111318',
  slate: '4B5563',
  cobalt: '0F4C81',
  vermilion: 'D9480F',
  emerald: '059669',
};

function addHeader(slide: PptxGenJS.Slide, eyebrow: string, title: string, meta: string): void {
  slide.background = { color: C.paper };

  slide.addText(eyebrow, {
    x: 0.6,
    y: 0.35,
    w: 9.5,
    h: 0.32,
    fontFace: 'Be Vietnam Pro',
    fontSize: 12,
    bold: true,
    color: C.cobalt,
  });

  slide.addText(title, {
    x: 0.6,
    y: 0.65,
    w: 9.8,
    h: 0.52,
    fontFace: 'Be Vietnam Pro',
    fontSize: 22,
    bold: true,
    color: C.ink,
  });

  slide.addShape('rect', {
    x: 10.6,
    y: 0.52,
    w: 2.13,
    h: 0.42,
    fill: { color: C.white },
    line: { color: C.border, width: 1 },
  });

  slide.addText(meta, {
    x: 10.6,
    y: 0.52,
    w: 2.13,
    h: 0.42,
    align: 'center',
    valign: 'middle',
    fontFace: 'Consolas',
    fontSize: 10,
    bold: true,
    color: C.slate,
  });

  slide.addShape('line', {
    x: 0.6,
    y: 1.24,
    w: 12.13,
    h: 0,
    line: { color: C.border, width: 1.5 },
  });
}

function addFooter(slide: PptxGenJS.Slide, num: string): void {
  slide.addShape('line', {
    x: 0.6,
    y: 6.95,
    w: 12.13,
    h: 0,
    line: { color: C.border, width: 1 },
  });
  slide.addText('NEXUS ENGINE • ĐỀ TÀI NCKH SINH VIÊN • ĐẠI HỌC NGÂN HÀNG TP.HCM (HUB)', {
    x: 0.6,
    y: 7.02,
    w: 9.5,
    h: 0.3,
    fontFace: 'Consolas',
    fontSize: 10,
    color: C.slate,
  });
  slide.addText(`${num} / 08`, {
    x: 11.2,
    y: 7.02,
    w: 1.53,
    h: 0.3,
    align: 'right',
    fontFace: 'Consolas',
    fontSize: 10,
    bold: true,
    color: C.ink,
  });
}

function addCard(
  slide: PptxGenJS.Slide,
  x: number,
  y: number,
  w: number,
  h: number,
  accentColor: string,
  title: string,
  body: string,
  accentSide: 'top' | 'left' = 'left'
): void {
  slide.addShape('rect', {
    x,
    y,
    w,
    h,
    fill: { color: C.white },
    line: { color: C.border, width: 1 },
  });

  if (accentSide === 'top') {
    slide.addShape('rect', { x, y, w, h: 0.06, fill: { color: accentColor }, line: { color: accentColor, width: 0 } });
  } else {
    slide.addShape('rect', { x, y, w: 0.07, h, fill: { color: accentColor }, line: { color: accentColor, width: 0 } });
  }

  slide.addText(title, {
    x: x + 0.2,
    y: y + 0.16,
    w: w - 0.36,
    h: 0.38,
    fontFace: 'Be Vietnam Pro',
    fontSize: 14,
    bold: true,
    color: C.ink,
  });

  slide.addText(body, {
    x: x + 0.2,
    y: y + 0.56,
    w: w - 0.36,
    h: h - 0.72,
    fontFace: 'Be Vietnam Pro',
    fontSize: 12,
    color: C.slate,
    valign: 'top',
  });
}

export async function exportSlidesToPptx(onProgress: (msg: string) => void): Promise<void> {
  onProgress('Đang khởi tạo file PowerPoint 8 slide...');

  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE';
  pptx.author = 'Trần Đăng Khoa & Trần Kim Mỹ Duyên — HUB';
  pptx.title = 'NEXUS ENGINE — NCKH Sinh viên HUB';

  // SLIDE 01: Cover
  const s1 = pptx.addSlide();
  s1.background = { color: C.paper };
  s1.addShape('rect', { x: 0.65, y: 0.85, w: 7.4, h: 0.48, fill: { color: C.white }, line: { color: C.border, width: 1 } });
  s1.addShape('rect', { x: 0.65, y: 0.85, w: 0.08, h: 0.48, fill: { color: C.cobalt }, line: { color: C.cobalt, width: 0 } });
  s1.addText('ĐỀ TÀI NCKH SINH VIÊN • TRƯỜNG ĐẠI HỌC NGÂN HÀNG TP.HCM (HUB)', {
    x: 0.85,
    y: 0.85,
    w: 7.1,
    h: 0.48,
    valign: 'middle',
    fontFace: 'Consolas',
    fontSize: 11,
    bold: true,
    color: C.cobalt,
  });

  s1.addText('NEXUS ENGINE', {
    x: 0.65,
    y: 1.65,
    w: 7.4,
    h: 1.1,
    fontFace: 'Be Vietnam Pro',
    fontSize: 44,
    bold: true,
    color: C.ink,
  });

  s1.addText(
    'Nền tảng phân tích định lượng dựa trên điện toán đám mây phục vụ dự báo rủi ro và hỗ trợ ra quyết định',
    {
      x: 0.65,
      y: 2.85,
      w: 7.2,
      h: 1.2,
      fontFace: 'Be Vietnam Pro',
      fontSize: 18,
      color: C.slate,
    }
  );

  // Team card on right
  s1.addShape('rect', { x: 8.3, y: 1.2, w: 4.4, h: 4.9, fill: { color: C.white }, line: { color: C.border, width: 1 } });
  s1.addShape('rect', { x: 8.3, y: 1.2, w: 4.4, h: 0.08, fill: { color: C.cobalt }, line: { color: C.cobalt, width: 0 } });
  s1.addText(
    [
      { text: 'HỒ SƠ NHÓM NGHIÊN CỨU\n\n', options: { fontFace: 'Consolas', fontSize: 12, bold: true, color: C.cobalt } },
      { text: 'CHỦ NHIỆM ĐỀ TÀI\n', options: { fontFace: 'Consolas', fontSize: 10, bold: true, color: C.cobalt } },
      { text: 'Trần Đăng Khoa\n', options: { fontSize: 15, bold: true, color: C.ink } },
      { text: 'Lớp DH42KH01 — MSSV: 031342260024\n\n', options: { fontFace: 'Consolas', fontSize: 11, color: C.slate } },
      { text: 'THÀNH VIÊN\n', options: { fontFace: 'Consolas', fontSize: 10, bold: true, color: C.cobalt } },
      { text: 'Trần Kim Mỹ Duyên\n', options: { fontSize: 15, bold: true, color: C.ink } },
      { text: 'Lớp DH42TM01 — MSSV: 031542260009\n\n', options: { fontFace: 'Consolas', fontSize: 11, color: C.slate } },
      { text: 'GIẢNG VIÊN HƯỚNG DẪN\n', options: { fontFace: 'Consolas', fontSize: 10, bold: true, color: C.cobalt } },
      { text: 'Đinh Nguyễn Duy Hải\n', options: { fontSize: 15, bold: true, color: C.ink } },
      { text: 'Khoa Khoa học dữ liệu trong kinh doanh — HUB', options: { fontSize: 11, color: C.slate } },
    ],
    { x: 8.6, y: 1.5, w: 3.85, h: 4.4, fontFace: 'Be Vietnam Pro', valign: 'top' }
  );
  addFooter(s1, '01');
  s1.addNotes(SLIDES_META[0].notes.join('\n'));

  // SLIDE 02
  const s2 = pptx.addSlide();
  addHeader(s2, SLIDES_META[1].eyebrow, SLIDES_META[1].title, 'Gap Analysis');
  addCard(
    s2,
    0.6,
    1.5,
    5.8,
    5.2,
    C.cobalt,
    'So sánh: Hậu kiểm truyền thống vs. Nexus Cảnh báo sớm',
    '• Quản trị hậu kiểm: Đường lợi nhuận giữ phẳng giả tạo rồi sụt giảm đột ngột khi báo cáo kế toán ghi nhận lỗ ròng do hoàn hàng.\n\n• Nexus Engine: Phát xung cảnh báo sớm từ dữ liệu ABSA ở t - 14 ngày trước điểm gãy, giúp điều chỉnh giá & tồn kho kịp thời.',
    'top'
  );
  addCard(s2, 6.7, 1.5, 6.03, 1.12, C.vermilion, 'Nỗi đau 01: Phụ thuộc báo cáo kế toán hậu kiểm', 'Chỉ phát hiện lỗ ròng sau kỳ đối soát sàn (lagging indicators).');
  addCard(s2, 6.7, 2.75, 6.03, 1.12, C.vermilion, 'Nỗi đau 02: Thiếu thước đo Giá – Chất lượng SKU', 'Giảm giá cảm tính, mất biên lợi nhuận trên SKU chất lượng cao.');
  addCard(s2, 6.7, 4.0, 6.03, 1.12, C.vermilion, 'Nỗi đau 03: Tách rời dữ liệu hành vi & định giá', 'RFM tách rời khỏi quyết định định giá và kiểm soát hoàn hàng.');
  addCard(s2, 6.7, 5.28, 2.9, 1.42, C.cobalt, 'Khoảng trống 1', 'Tách rời dự báo SP, rủi ro hoàn hàng và CLV.', 'top');
  addCard(s2, 9.83, 5.28, 2.9, 1.42, C.emerald, 'Khoảng trống 2', 'Bỏ qua tín hiệu sớm từ phản hồi trải nghiệm.', 'top');
  addFooter(s2, '02');
  s2.addNotes(SLIDES_META[1].notes.join('\n'));

  // SLIDE 03
  const s3 = pptx.addSlide();
  addHeader(s3, SLIDES_META[2].eyebrow, SLIDES_META[2].title, '4 Pillars & H1–H3');
  const pillars = [
    ['1. Cấu trúc thị trường', 'Định vị Giá – Chất lượng Z_{i,t}', C.cobalt],
    ['2. Hiệu quả & Rủi ro SP', 'Lãi đóng góp CM_i & RaR', C.vermilion],
    ['3. Hành vi khách hàng', 'Vòng đời CLV_j & RFM', C.emerald],
    ['4. Chiến lược kinh doanh', 'Định giá, tồn kho & VIP', C.cobalt],
  ];
  pillars.forEach(([t, b, col], idx) => {
    addCard(s3, 0.6 + idx * 3.1, 1.5, 2.83, 1.8, col, t, b, 'top');
  });
  addCard(
    s3,
    0.6,
    3.6,
    3.85,
    3.05,
    C.vermilion,
    'RQ1 / H1: Tín hiệu ABSA + Chuỗi thời gian',
    'Tích hợp tín hiệu trải nghiệm vào chuỗi thời gian giảm có ý nghĩa thống kê sai số dự báo hoàn hàng & RaR (RMSE, MAPE).',
    'left'
  );
  addCard(
    s3,
    4.74,
    3.6,
    3.85,
    3.05,
    C.emerald,
    'RQ2 / H2: RFM + Độ nhạy giá + Hài lòng',
    'Kết hợp RFM, độ nhạy giá và hài lòng khía cạnh nâng cao độ chính xác ước lượng CLV.',
    'left'
  );
  addCard(
    s3,
    8.88,
    3.6,
    3.85,
    3.05,
    C.cobalt,
    'RQ3 / H3: Kiến trúc lai cục bộ 4-bit',
    'Duy trì sai lệch biến phụ trợ < 2% Macro F1 so với đám mây và bảo mật dữ liệu nội bộ SMEs.',
    'left'
  );
  addFooter(s3, '03');
  s3.addNotes(SLIDES_META[2].notes.join('\n'));

  // SLIDE 04
  const s4 = pptx.addSlide();
  addHeader(s4, SLIDES_META[3].eyebrow, SLIDES_META[3].title, 'Hybrid Compute');
  addCard(
    s4,
    0.6,
    1.5,
    12.13,
    1.55,
    C.cobalt,
    'Luồng A: Bình luận VN thô → Teencode + RAG → ABSA 4-bit cục bộ → Xác suất p_{i,k,t}',
    'Chuẩn hóa tiếng lóng/teencode động trên 4 khía cạnh (chất liệu, kích cỡ, đóng gói, hậu mãi). Huấn luyện LoRA trên đám mây, suy luận 4-bit tại máy SMEs.',
    'left'
  );
  addCard(
    s4,
    0.6,
    3.25,
    12.13,
    1.65,
    C.vermilion,
    'Luồng B: Dữ liệu giao dịch + p_{i,k,t} → Engine Toán học Python → Z_{i,t}, CM_i, RaR, CLV_j',
    'TƯỜNG LỬA CHỐNG ẢO GIÁC SỐ HỌC LLM: Tách bạch hoàn toàn thuật toán toán học khỏi LLM; mọi phép tính chạy deterministic trong Python.',
    'left'
  );
  addCard(s4, 0.6, 5.15, 3.85, 1.5, C.cobalt, 'Bảo mật cục bộ', 'Dữ liệu doanh thu & khách hàng không rời hạ tầng SMEs.', 'top');
  addCard(s4, 4.74, 5.15, 3.85, 1.5, C.vermilion, 'Zero LLM Math', 'Loại bỏ hoàn toàn sai số suy diễn số học của LLM.', 'top');
  addCard(s4, 8.88, 5.15, 3.85, 1.5, C.emerald, 'ABSA LoRA + RAG', 'Xử lý chính xác teencode & viết tắt TMĐT Việt Nam.', 'top');
  addFooter(s4, '04');
  s4.addNotes(SLIDES_META[3].notes.join('\n'));

  // SLIDE 05
  const s5 = pptx.addSlide();
  addHeader(s5, SLIDES_META[4].eyebrow, SLIDES_META[4].title, 'Holt-Winters & RaR');
  addCard(
    s5,
    0.6,
    1.5,
    5.8,
    5.15,
    C.cobalt,
    'Dự báo Holt-Winters 7–30 ngày & Xung p_{i,k,t}',
    '• Mô hình dự báo động phản ứng tức thì theo biến tỷ lệ phàn nàn khía cạnh p_{i,k,t} (5% → 35%) trên 3 ngành: Thời trang, Mỹ phẩm, Phụ kiện ĐT.\n\n• Khi p_{i,k,t} vượt ngưỡng, vùng rủi ro RaR dâng cao và lãi đóng góp CM_i giảm mạnh, kích hoạt cảnh báo sớm.',
    'top'
  );
  addCard(
    s5,
    6.65,
    1.5,
    6.08,
    1.58,
    C.cobalt,
    '1. Định vị Giá – Chất lượng (Z_{i,t})',
    'Z_{i,t} = (S_{qual,i,t} - μ_{qual,c}) / σ_{qual,c}  −  (P_i - μ_{price,c}) / σ_{price,c}'
  );
  addCard(
    s5,
    6.65,
    3.28,
    6.08,
    1.58,
    C.emerald,
    '2. Lãi đóng góp thực (CM_i)',
    'CM_i = P_i − (C_{cogs,i} + C_{fee,i} + C_{mkt,i} + E[r_i] · C_{ret,i})'
  );
  addCard(
    s5,
    6.65,
    5.06,
    6.08,
    1.58,
    C.vermilion,
    '3. Doanh thu rủi ro (RaR_{i,t+h})',
    'RaR_{i,t+h} = D̂_{i,t+h} · P_i · [ r̂_{i,t+h}(HW) + Σ_{k=1..4} w_k · p_{i,k,t} ]'
  );
  addFooter(s5, '05');
  s5.addNotes(SLIDES_META[4].notes.join('\n'));

  // SLIDE 06
  const s6 = pptx.addSlide();
  addHeader(s6, SLIDES_META[5].eyebrow, SLIDES_META[5].title, 'CLV – RaR Matrix');
  addCard(
    s6,
    0.6,
    1.5,
    5.8,
    5.15,
    C.emerald,
    'Ma trận 4 góc phần tư CLV_j – RaR',
    '• CLV cao / RaR thấp: Giữ chân VIP — ưu tiên ngân sách chăm sóc.\n• CLV cao / RaR cao: Định giá động & xử lý chất lượng khía cạnh.\n• CLV thấp / RaR cao: Quản trị tồn kho, siết hoặc loại bỏ SKU lỗ thực.\n• CLV thấp / RaR thấp: Theo dõi chuẩn hóa.',
    'top'
  );
  addCard(
    s6,
    6.65,
    1.5,
    6.08,
    1.45,
    C.emerald,
    'Công thức Giá trị vòng đời (CLV_j)',
    'CLV_j = Σ_{τ=1..T} [ E[M_{j,τ}] · ŝ_{j,τ}(RFM, p_{j,k}) / (1 + d)^τ ] − CAC_j'
  );
  addCard(s6, 6.65, 3.12, 6.08, 1.08, C.cobalt, 'Nhóm 1: Định giá động', 'Tối ưu giá bán theo Z_{i,t} và giới hạn khuyến mãi theo ngưỡng RaR.');
  addCard(s6, 6.65, 4.34, 6.08, 1.08, C.vermilion, 'Nhóm 2: Quản trị danh mục & tồn kho', 'Ngưng nhập SKU gây lỗ ròng CM_i < 0 và hoàn hàng kép cao.');
  addCard(s6, 6.65, 5.56, 6.08, 1.08, C.emerald, 'Nhóm 3: Ngân sách giữ chân VIP', 'Phân bổ ngân sách giữ chân đúng đối tượng CLV_j cao.');
  addFooter(s6, '06');
  s6.addNotes(SLIDES_META[5].notes.join('\n'));

  // SLIDE 07
  const s7 = pptx.addSlide();
  addHeader(s7, SLIDES_META[6].eyebrow, SLIDES_META[6].title, 'Experimental Design');
  addCard(s7, 0.6, 1.5, 2.85, 2.1, C.cobalt, 'Mẫu dữ liệu', '5.000–10.000 phản hồi + chuỗi giao dịch Shopee & TikTok Shop (3 ngành).', 'top');
  addCard(s7, 3.69, 1.5, 2.85, 2.1, C.emerald, "Cohen's Kappa", 'Gán nhãn độc lập 4 khía cạnh, độ tin cậy κ ≥ 0.80 (đạt 0.84).', 'top');
  addCard(s7, 6.78, 1.5, 2.85, 2.1, C.cobalt, 'Chuỗi thời gian', 'Kiểm định ADF, Hurst; kiểm chứng chéo trên dữ liệu tài chính MetaTrader 5.', 'top');
  addCard(s7, 9.87, 1.5, 2.86, 2.1, C.vermilion, 'Diebold-Mariano', 'Đối chứng RMSE, MAPE (p < 0.01) với kiểm soát mùa khuyến mãi.', 'top');
  addCard(
    s7,
    0.6,
    3.85,
    12.13,
    2.8,
    C.cobalt,
    'Quy trình kiểm định trượt Rolling-Origin Validation (Train → Validation → Test)',
    '• Bảo toàn trật tự thời gian, loại bỏ hoàn toàn rò rỉ dữ liệu tương lai.\n• Tách biệt hiệu ứng ngày đôi Mega Sale để đo chính xác đóng góp của tín hiệu ABSA.\n• Xác thực độ ổn định của engine toán học trên cả dữ liệu TMĐT và thị trường tài chính MT5.',
    'left'
  );
  addFooter(s7, '07');
  s7.addNotes(SLIDES_META[6].notes.join('\n'));

  // SLIDE 08
  const s8 = pptx.addSlide();
  addHeader(s8, SLIDES_META[7].eyebrow, SLIDES_META[7].title, '10-Month Roadmap');
  const ganttText = [
    '• 11–12/2026 (2T): Tổng quan & quy tắc gán nhãn κ ≥ 0.80',
    '• 01–02/2027 (2T): Thu thập, làm sạch dữ liệu 3 ngành',
    '• 03–05/2027 (3T): Xây dựng hệ mô hình (Z, CM_i, HW, RaR, CLV) & nguyên mẫu lai',
    '• 06–07/2027 (2T): Kiểm định thống kê (ADF, Hurst, DM) & mô phỏng chiến lược',
    '• 08/2027 (1T): Hoàn thiện báo cáo 5 chương, bài công bố & nghiệm thu',
  ].join('\n\n');
  addCard(s8, 0.6, 1.5, 7.2, 5.15, C.cobalt, 'Lộ trình 5 giai đoạn (11/2026 – 08/2027 = 10 tháng)', ganttText, 'top');
  addCard(s8, 8.05, 1.5, 4.68, 1.55, C.cobalt, '01 Báo cáo tổng kết NCKH (HUB)', 'Báo cáo 5 chương cấp Trường kèm mã nguồn & kiểm định.');
  addCard(s8, 8.05, 3.3, 4.68, 1.55, C.emerald, '01 Bài tham luận Hội thảo KHSV HUB', 'Kỷ yếu Hội thảo khoa học sinh viên HUB.');
  addCard(s8, 8.05, 5.1, 4.68, 1.55, C.vermilion, '01 Bài báo khoa học gửi JABES', 'Tạp chí Kinh tế và Ngân hàng châu Á (JABES).');
  addFooter(s8, '08');
  s8.addNotes(SLIDES_META[7].notes.join('\n'));

  onProgress('Đang tải xuống Nexus_Engine_Thuyet_Minh_NCKH.pptx...');
  await pptx.writeFile({ fileName: 'Nexus_Engine_Thuyet_Minh_NCKH.pptx' });
}
