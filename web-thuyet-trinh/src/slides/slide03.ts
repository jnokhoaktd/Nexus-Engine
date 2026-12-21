import gsap from 'gsap';
import { SlideController } from './slide01';
import { tex } from '../utils/math';

export function createSlide03(): SlideController {
  const el = document.createElement('section');
  el.className = 'slide';
  el.dataset.slide = '2';

  el.innerHTML = `
    <div class="slide-header">
      <div class="slide-header-left">
        <span class="slide-eyebrow">03 / MỤC TIÊU, CÂU HỎI &amp; GIẢ THUYẾT NGHIÊN CỨU</span>
        <div class="slide-title-mask">
          <h2 class="slide-title" data-anim="title">Khung nghiên cứu 4 trụ cột &amp; Hệ giả thuyết định lượng</h2>
        </div>
      </div>
      <div class="slide-header-meta">Click thẻ giả thuyết (H1–H3) để kiểm tra liên kết</div>
    </div>

    <div class="slide-body">
      <div style="display:flex; flex-direction:column; gap:26px; height:100%; justify-content:space-between;">
        <!-- 4 Pillars Diagram with animated SVG light particles -->
        <div class="ed-card" data-anim="stagger" style="padding: 26px 28px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:18px;">
            <span class="mono-tag">CHUỖI GIÁ TRỊ PHÂN TÍCH ĐỊNH LƯỢNG 4 TRỤ CỘT</span>
            <span class="badge badge-cobalt">Luồng tín hiệu khép kín</span>
          </div>

          <div style="position:relative;">
            <div class="s3-pillars" style="margin-bottom:0; position:relative; z-index:2;">
              <div class="ed-card ed-card--top-cobalt s3-pillar" data-pillar="1" style="padding:20px;">
                <span class="badge badge-cobalt" style="margin-bottom:10px;">TRỤ CỘT 01</span>
                <div class="card-title">Cấu trúc thị trường</div>
                <p class="body-text">Định vị Giá – Chất lượng (${tex('Z_{i,t}')}) theo phân khúc ngành hàng.</p>
              </div>

              <div class="ed-card ed-card--top-vermilion s3-pillar" data-pillar="2" style="padding:20px;">
                <span class="badge badge-vermilion" style="margin-bottom:10px;">TRỤ CỘT 02</span>
                <div class="card-title">Hiệu quả &amp; Rủi ro SP</div>
                <p class="body-text">Lãi đóng góp thực (${tex('CM_i')}) và Doanh thu rủi ro (${tex('RaR')}).</p>
              </div>

              <div class="ed-card ed-card--top-emerald s3-pillar" data-pillar="3" style="padding:20px;">
                <span class="badge badge-emerald" style="margin-bottom:10px;">TRỤ CỘT 03</span>
                <div class="card-title">Hành vi khách hàng</div>
                <p class="body-text">Giá trị vòng đời (${tex('CLV_j')}) gắn RFM và trải nghiệm khía cạnh.</p>
              </div>

              <div class="ed-card ed-card--top-cobalt s3-pillar" data-pillar="4" style="padding:20px;">
                <span class="badge badge-cobalt" style="margin-bottom:10px;">TRỤ CỘT 04</span>
                <div class="card-title">Chiến lược kinh doanh</div>
                <p class="body-text">Định giá động, tồn kho an toàn &amp; ngân sách giữ chân VIP.</p>
              </div>
            </div>

            <!-- Flowing light particles SVG overlay across gaps -->
            <svg id="s3-flow-svg" viewBox="0 0 1712 180" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:3;">
              <defs>
                <marker id="s3-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--cobalt)" />
                </marker>
              </defs>
              <!-- 3 Connector arrows between 4 columns -->
              <line x1="406" y1="90" x2="438" y2="90" stroke="var(--cobalt)" stroke-width="3" marker-end="url(#s3-arrow)"/>
              <line x1="840" y1="90" x2="872" y2="90" stroke="var(--cobalt)" stroke-width="3" marker-end="url(#s3-arrow)"/>
              <line x1="1274" y1="90" x2="1306" y2="90" stroke="var(--cobalt)" stroke-width="3" marker-end="url(#s3-arrow)"/>

              <!-- Light particles cycling continuously -->
              <circle class="s3-particle" data-x1="398" data-x2="444" cx="398" cy="90" r="6" fill="var(--vermilion)"/>
              <circle class="s3-particle" data-x1="832" data-x2="878" cx="832" cy="90" r="6" fill="var(--emerald)"/>
              <circle class="s3-particle" data-x1="1266" data-x2="1312" cx="1266" cy="90" r="6" fill="var(--cobalt)"/>
            </svg>
          </div>
        </div>

        <!-- 3 Interactive Hypothesis Cards -->
        <div class="s3-hypotheses">
          <div class="ed-card ed-card--left-vermilion is-interactive s3-hyp-card is-selected-vermilion" data-hyp="h1" data-pillars="1,2" data-anim="stagger">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
              <span class="badge badge-vermilion">RQ1 / GIẢ THUYẾT H1</span>
              <span class="mono-value" style="font-size:20px; color:var(--vermilion);">RMSE • MAPE</span>
            </div>
            <div class="card-title">Tích hợp tín hiệu trải nghiệm (ABSA) vào chuỗi thời gian</div>
            <p class="body-text" style="margin-bottom:16px;">
              Bổ sung xác suất phàn nàn khía cạnh ${tex('p_{i,k,t}')} vào mô hình Holt-Winters giúp <strong>giảm có ý nghĩa thống kê</strong> sai số dự báo hoàn hàng và ${tex('RaR')}.
            </p>
            <div class="formula-box" style="font-size:20px;">
              Kiểm định: <strong>RMSE / MAPE</strong> &amp; <strong>Diebold-Mariano</strong>
            </div>
          </div>

          <div class="ed-card ed-card--left-emerald is-interactive s3-hyp-card" data-hyp="h2" data-pillars="3,4" data-anim="stagger">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
              <span class="badge badge-emerald">RQ2 / GIẢ THUYẾT H2</span>
              <span class="mono-value" style="font-size:20px; color:var(--emerald);">CLV • RFM</span>
            </div>
            <div class="card-title">Kết hợp RFM, độ nhạy giá &amp; hài lòng khía cạnh</div>
            <p class="body-text" style="margin-bottom:16px;">
              Đưa trực tiếp biến phản hồi khía cạnh và độ nhạy giá vào xác suất duy trì khách hàng giúp <strong>nâng cao độ chính xác ước lượng CLV</strong>.
            </p>
            <div class="formula-box" style="font-size:20px; border-left-color:var(--emerald);">
              Kiểm định: <strong>Độ chính xác CLV</strong> &amp; <strong>Tỷ suất giữ chân VIP</strong>
            </div>
          </div>

          <div class="ed-card ed-card--left-cobalt is-interactive s3-hyp-card" data-hyp="h3" data-pillars="2,4" data-anim="stagger">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
              <span class="badge badge-cobalt">RQ3 / GIẢ THUYẾT H3</span>
              <span class="mono-value" style="font-size:20px; color:var(--cobalt);">&lt; 2% Macro F1</span>
            </div>
            <div class="card-title">Kiến trúc lai cục bộ 4-bit &amp; Bảo mật nội bộ SMEs</div>
            <p class="body-text" style="margin-bottom:16px;">
              Lượng tử hóa 4-bit chạy cục bộ duy trì sai lệch trích xuất biến phụ trợ <strong>&lt; 2% Macro F1</strong> so với bản đám mây, đồng thời bảo vệ dữ liệu giao dịch.
            </p>
            <div class="formula-box" style="font-size:20px;">
              Kiểm định: <strong>Sai lệch &lt; 2% Macro F1</strong> • <strong>Zero Cloud Leak</strong>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="slide-footer">
      <span>NEXUS ENGINE • MỤC TIÊU &amp; GIẢ THUYẾT</span>
      <span>03 / 08</span>
    </div>
  `;

  let particleTweens: gsap.core.Tween[] = [];
  const startParticles = () => {
    particleTweens.forEach((t) => t.kill());
    particleTweens = [];
    el.querySelectorAll<SVGCircleElement>('.s3-particle').forEach((dot, idx) => {
      const x1 = Number(dot.dataset.x1);
      const x2 = Number(dot.dataset.x2);
      gsap.set(dot, { attr: { cx: x1 }, opacity: 0.2 });
      const tw = gsap.to(dot, {
        attr: { cx: x2 },
        opacity: 1,
        duration: 1.05,
        repeat: -1,
        delay: idx * 0.28,
        ease: 'power1.inOut',
      });
      particleTweens.push(tw);
    });
  };

  const hypCards = el.querySelectorAll<HTMLElement>('.s3-hyp-card');
  const pillars = el.querySelectorAll<HTMLElement>('.s3-pillar');

  const highlightPillars = (pillarIds: string[]) => {
    pillars.forEach((p) => {
      const pid = p.dataset.pillar ?? '';
      if (pillarIds.includes(pid)) {
        p.classList.add('is-selected');
        gsap.to(p, { y: -4, opacity: 1, duration: 0.25 });
      } else {
        p.classList.remove('is-selected');
        gsap.to(p, { y: 0, opacity: 0.55, duration: 0.25 });
      }
    });
  };

  hypCards.forEach((card) => {
    card.addEventListener('click', () => {
      hypCards.forEach((c) => {
        c.classList.remove('is-selected', 'is-selected-vermilion', 'is-selected-emerald');
      });
      const hyp = card.dataset.hyp;
      if (hyp === 'h1') card.classList.add('is-selected-vermilion');
      else if (hyp === 'h2') card.classList.add('is-selected-emerald');
      else card.classList.add('is-selected');

      const ids = (card.dataset.pillars ?? '').split(',');
      highlightPillars(ids);
    });
  });

  return {
    element: el,
    enter: () => {
      gsap.fromTo(el.querySelector('[data-anim="title"]'), { y: 32, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out' });
      gsap.fromTo(el.querySelectorAll('[data-anim="stagger"]'), { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, stagger: 0.08, ease: 'power2.out' });
      highlightPillars(['1', '2']);
      startParticles();
    },
    leave: () => {
      particleTweens.forEach((t) => t.kill());
    },
  };
}
