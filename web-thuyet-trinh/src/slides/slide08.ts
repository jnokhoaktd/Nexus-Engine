import gsap from 'gsap';
import { SlideController } from './slide01';
import { tex } from '../utils/math';

interface PhaseItem {
  id: string;
  period: string;
  duration: string;
  title: string;
  leftPct: number;
  widthPct: number;
  color: string;
  linkedProducts: string[];
  detail: string;
}

const PHASES: PhaseItem[] = [
  {
    id: 'p1',
    period: '11–12/2026 (2T)',
    duration: '2T',
    title: 'Tổng quan & Quy tắc gán nhãn κ ≥ 0.80',
    leftPct: 0,
    widthPct: 20,
    color: 'var(--cobalt)',
    linkedProducts: ['prod-report'],
    detail: 'Xây dựng tổng quan lý thuyết 4 trụ cột và bộ quy tắc gán nhãn 4 khía cạnh đạt độ đồng thuận Cohen Kappa ≥ 0.80.',
  },
  {
    id: 'p2',
    period: '01–02/2027 (2T)',
    duration: '2T',
    title: 'Thu thập, làm sạch dữ liệu 3 ngành',
    leftPct: 20,
    widthPct: 20,
    color: 'var(--cobalt)',
    linkedProducts: ['prod-report', 'prod-conf'],
    detail: 'Thu thập 5.000–10.000 phản hồi + chuỗi giao dịch Thời trang, Mỹ phẩm, Phụ kiện ĐT trên Shopee & TikTok Shop.',
  },
  {
    id: 'p3',
    period: '03–05/2027 (3T)',
    duration: '3T',
    title: 'Hệ mô hình (Z, CM_i, HW, RaR, CLV) & Nguyên mẫu lai',
    leftPct: 40,
    widthPct: 30,
    color: 'var(--emerald)',
    linkedProducts: ['prod-conf', 'prod-jabes'],
    detail: 'Huấn luyện mô-đun ABSA LoRA+RAG, lượng tử hóa 4-bit cục bộ và tích hợp lõi toán học Python thuần túy.',
  },
  {
    id: 'p4',
    period: '06–07/2027 (2T)',
    duration: '2T',
    title: 'Kiểm định (ADF, Hurst, DM) & Mô phỏng chiến lược',
    leftPct: 70,
    widthPct: 20,
    color: 'var(--vermilion)',
    linkedProducts: ['prod-jabes', 'prod-report'],
    detail: 'Thực hiện Rolling-Origin Validation, kiểm định Diebold-Mariano, kiểm chứng chéo MetaTrader 5 và mô phỏng 3 nhóm chiến lược.',
  },
  {
    id: 'p5',
    period: '08/2027 (1T)',
    duration: '1T',
    title: 'Hoàn thiện báo cáo 5 chương, công bố & nghiệm thu',
    leftPct: 90,
    widthPct: 10,
    color: 'var(--cobalt)',
    linkedProducts: ['prod-report', 'prod-conf', 'prod-jabes'],
    detail: 'Hoàn thiện báo cáo tổng kết 5 chương cấp Trường HUB, bài tham luận Kỷ yếu và bản thảo gửi Tạp chí JABES.',
  },
];

export function createSlide08(): SlideController {
  const el = document.createElement('section');
  el.className = 'slide';
  el.dataset.slide = '7';

  el.innerHTML = `
    <div class="slide-header">
      <div class="slide-header-left">
        <span class="slide-eyebrow">08 / KẾ HOẠCH 10 THÁNG &amp; DỰ KIẾN SẢN PHẨM KHOA HỌC</span>
        <div class="slide-title-mask">
          <h2 class="slide-title" data-anim="title">Lộ trình triển khai 11/2026 – 08/2027 &amp; Đầu ra công bố</h2>
        </div>
      </div>
      <div class="slide-header-meta">Di chuột hoặc click giai đoạn Gantt để xem sản phẩm</div>
    </div>

    <div class="slide-body">
      <div class="s8-layout">
        <!-- Left: Interactive 5-Phase Gantt Chart -->
        <div class="ed-card ed-card--top-cobalt" style="display:flex; flex-direction:column; justify-content:space-between; gap:10px; padding:18px 22px; min-height:0;" data-anim="stagger">
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border-crisp); padding-bottom:10px;">
            <span class="mono-tag">BIỂU ĐỒ GANTT 5 GIAI ĐOẠN (10 THÁNG)</span>
            <span class="badge badge-cobalt">11/2026 – 08/2027</span>
          </div>

          <div style="display:flex; flex-direction:column; gap:6px;">
            ${PHASES.map(
              (p, idx) => `
              <div class="gantt-row ${idx === 2 ? 'is-active' : ''}" data-phase="${p.id}">
                <div>
                  <div class="mono-value" style="font-size:20px; color:var(--cobalt);">${p.period}</div>
                  <div class="body-text" style="color:var(--ink-primary); font-weight:700; line-height:1.3;">${p.title}</div>
                </div>
                <div class="gantt-track">
                  <div class="gantt-bar" data-width="${p.widthPct}" style="left:${p.leftPct}%; width:0%; background:${p.color};">
                    ${p.duration}
                  </div>
                </div>
              </div>
            `
            ).join('')}
          </div>

          <div id="s8-phase-detail" class="formula-box" style="font-size:20px; padding:10px 14px;">
            <strong id="s8-detail-title">Giai đoạn 03–05/2027 (3T):</strong>
            <span id="s8-detail-text">Huấn luyện mô-đun ABSA LoRA+RAG, lượng tử hóa 4-bit cục bộ và tích hợp lõi toán học Python thuần túy (${tex('Z, CM_i, HW, RaR, CLV')}).</span>
          </div>
        </div>

        <!-- Right: 3 Expected Scientific Deliverables -->
        <div style="display:flex; flex-direction:column; justify-content:space-between; gap:12px; min-height:0;" data-anim="stagger">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span class="badge badge-emerald">SẢN PHẨM KHOA HỌC DỰ KIẾN</span>
            <span class="mono-value" style="font-size:22px; color:var(--ink-primary);">03 ĐẦU RA</span>
          </div>

          <div id="prod-report" class="ed-card ed-card--left-cobalt s8-prod-card" style="padding:16px 20px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
              <span class="mono-value" style="font-size:26px; color:var(--cobalt);">01</span>
              <span class="badge badge-cobalt">CẤP TRƯỜNG HUB</span>
            </div>
            <div class="card-title" style="margin-bottom:4px;">Báo cáo tổng kết NCKH sinh viên</div>
            <p class="body-text">Báo cáo đầy đủ 5 chương kèm bộ mã nguồn nguyên mẫu lai Nexus Engine và phụ lục kiểm định thống kê.</p>
          </div>

          <div id="prod-conf" class="ed-card ed-card--left-emerald s8-prod-card is-selected-emerald" style="padding:16px 20px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
              <span class="mono-value" style="font-size:26px; color:var(--emerald);">01</span>
              <span class="badge badge-emerald">HỘI THẢO KHSV HUB</span>
            </div>
            <div class="card-title" style="margin-bottom:4px;">Bài tham luận Kỷ yếu Hội thảo khoa học</div>
            <p class="body-text">Công bố kiến trúc tính toán lai 4-bit cục bộ và tường lửa tách bạch LLM khỏi lõi toán học Python.</p>
          </div>

          <div id="prod-jabes" class="ed-card ed-card--left-vermilion s8-prod-card is-selected-vermilion" style="padding:16px 20px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
              <span class="mono-value" style="font-size:26px; color:var(--vermilion);">01</span>
              <span class="badge badge-vermilion">TẠP CHÍ JABES</span>
            </div>
            <div class="card-title" style="margin-bottom:4px;">Bài báo khoa học dự kiến gửi JABES</div>
            <p class="body-text"><em>Tạp chí Kinh tế và Ngân hàng châu Á (JABES)</em> — thực nghiệm tích hợp ABSA vào dự báo rủi ro hoàn hàng &amp; CLV.</p>
          </div>
        </div>
      </div>
    </div>

    <div class="slide-footer">
      <span>NEXUS ENGINE • TRƯỜNG ĐẠI HỌC NGÂN HÀNG TP.HCM (HUB)</span>
      <span>Trân trọng cảm ơn Quý Hội đồng khoa học! • 08 / 08</span>
    </div>
  `;

  const rows = el.querySelectorAll<HTMLElement>('.gantt-row');
  const prodCards = el.querySelectorAll<HTMLElement>('.s8-prod-card');
  const detailTitle = el.querySelector<HTMLElement>('#s8-detail-title');
  const detailText = el.querySelector<HTMLElement>('#s8-detail-text');

  const activatePhase = (phaseId: string) => {
    const phase = PHASES.find((p) => p.id === phaseId);
    if (!phase) return;

    rows.forEach((r) => r.classList.toggle('is-active', r.dataset.phase === phaseId));
    if (detailTitle) detailTitle.textContent = `Giai đoạn ${phase.period}: `;
    if (detailText) detailText.textContent = phase.detail;

    prodCards.forEach((c) => {
      c.classList.remove('is-selected', 'is-selected-emerald', 'is-selected-vermilion');
      if (phase.linkedProducts.includes(c.id)) {
        if (c.id === 'prod-conf') c.classList.add('is-selected-emerald');
        else if (c.id === 'prod-jabes') c.classList.add('is-selected-vermilion');
        else c.classList.add('is-selected');
        gsap.to(c, { opacity: 1, scale: 1.015, duration: 0.25 });
      } else {
        gsap.to(c, { opacity: 0.55, scale: 1, duration: 0.25 });
      }
    });
  };

  rows.forEach((row) => {
    const id = row.dataset.phase ?? 'p3';
    row.addEventListener('mouseenter', () => activatePhase(id));
    row.addEventListener('click', () => activatePhase(id));
  });

  return {
    element: el,
    enter: () => {
      gsap.fromTo(el.querySelector('[data-anim="title"]'), { y: 32, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out' });
      gsap.fromTo(el.querySelectorAll('[data-anim="stagger"]'), { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, stagger: 0.08, ease: 'power2.out' });

      // Auto-draw Gantt bars
      el.querySelectorAll<HTMLElement>('.gantt-bar').forEach((bar, idx) => {
        const w = bar.dataset.width ?? '20';
        gsap.fromTo(
          bar,
          { width: '0%' },
          { width: `${w}%`, duration: 0.7, delay: 0.2 + idx * 0.1, ease: 'power2.out' }
        );
      });
      activatePhase('p3');
    },
  };
}
