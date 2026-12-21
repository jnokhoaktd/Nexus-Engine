import gsap from 'gsap';
import { SlideController } from './slide01';
import { animateCounters, tex } from '../utils/math';

export function createSlide07(): SlideController {
  const el = document.createElement('section');
  el.className = 'slide';
  el.dataset.slide = '6';

  el.innerHTML = `
    <div class="slide-header">
      <div class="slide-header-left">
        <span class="slide-eyebrow">07 / THIẾT KẾ THỰC NGHIỆM &amp; HỆ THỐNG KIỂM ĐỊNH THỐNG KÊ</span>
        <div class="slide-title-mask">
          <h2 class="slide-title" data-anim="title">Rolling-Origin Validation &amp; Kiểm chứng chéo đa thị trường</h2>
        </div>
      </div>
      <div class="slide-header-meta">Shopee • TikTok Shop • MetaTrader 5</div>
    </div>

    <div class="slide-body">
      <div class="s7-layout">
        <!-- Top 4 Statistical Validation KPI Cards -->
        <div class="s7-top-grid" data-anim="stagger">
          <div class="ed-card ed-card--top-cobalt" style="padding:20px;">
            <span class="badge badge-cobalt" style="margin-bottom:10px;">MẪU DỮ LIỆU</span>
            <div style="font-family:var(--font-mono); font-size:34px; font-weight:800; color:var(--cobalt);">
              <span data-counter="10000" data-decimals="0">0</span>+
            </div>
            <div class="card-title" style="margin-top:6px; margin-bottom:4px;">Phản hồi &amp; Giao dịch</div>
            <p class="body-text">5.000–10.000 reviews + chuỗi ngày/tuần trên Shopee &amp; TikTok Shop (3 ngành).</p>
          </div>

          <div class="ed-card ed-card--top-emerald" style="padding:20px;">
            <span class="badge badge-emerald" style="margin-bottom:10px;">TIN CẬY GÁN NHÃN</span>
            <div style="font-family:var(--font-mono); font-size:34px; font-weight:800; color:var(--emerald);">
              κ = <span data-counter="0.84" data-decimals="2">0.00</span>
            </div>
            <div class="card-title" style="margin-top:6px; margin-bottom:4px;">Cohen's Kappa (${tex('\\ge 0.80')})</div>
            <p class="body-text">Gán nhãn độc lập 4 khía cạnh: chất liệu, kích cỡ, đóng gói, hậu mãi.</p>
          </div>

          <div class="ed-card ed-card--top-cobalt" style="padding:20px;">
            <span class="badge badge-cobalt" style="margin-bottom:10px;">CHUỖI THỜI GIAN</span>
            <div style="font-family:var(--font-mono); font-size:34px; font-weight:800; color:var(--ink-primary);">
              ADF &amp; Hurst
            </div>
            <div class="card-title" style="margin-top:6px; margin-bottom:4px;">Kiểm chứng chéo MT5</div>
            <p class="body-text">Kiểm định tính dừng ADF, số mũ Hurst và kiểm chứng chéo trên <strong>MetaTrader 5</strong>.</p>
          </div>

          <div class="ed-card ed-card--top-vermilion" style="padding:20px;">
            <span class="badge badge-vermilion" style="margin-bottom:10px;">ĐỐI CHỨNG DỰ BÁO</span>
            <div style="font-family:var(--font-mono); font-size:34px; font-weight:800; color:var(--vermilion);">
              p &lt; <span data-counter="0.01" data-decimals="2">0.00</span>
            </div>
            <div class="card-title" style="margin-top:6px; margin-bottom:4px;">Diebold-Mariano</div>
            <p class="body-text">So sánh vượt trội sai số <strong>RMSE, MAPE</strong> và kiểm soát biến mùa khuyến mãi.</p>
          </div>
        </div>

        <!-- Bottom: Animated Rolling-Origin Validation + Protocol Details -->
        <div class="s7-bottom-grid" data-anim="stagger">
          <div class="ed-card ed-card--left-cobalt" style="display:flex; flex-direction:column; justify-content:space-between; gap:14px;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <div>
                <h3 class="card-title" style="margin-bottom:4px;">Cơ chế trượt Rolling-Origin Validation</h3>
                <p class="body-text">Cửa sổ <span style="color:var(--cobalt); font-weight:700;">Train</span> → <span style="color:var(--emerald); font-weight:700;">Validation</span> → <span style="color:var(--vermilion); font-weight:700;">Test</span> tịnh tiến theo thời gian thực</p>
              </div>
              <span id="s7-fold-badge" class="badge badge-cobalt">Fold 1 / 4</span>
            </div>

            <svg id="s7-rolling-svg" viewBox="0 0 920 270" style="width:100%; height:auto;">
              <!-- Timeline Base Track -->
              <line x1="40" y1="230" x2="880" y2="230" stroke="var(--border-strong)" stroke-width="2.5"/>
              <text x="40" y="260" fill="var(--ink-secondary)" font-family="JetBrains Mono" font-size="20">Tuần 01</text>
              <text x="260" y="260" fill="var(--ink-secondary)" font-family="JetBrains Mono" font-size="20">Tuần 12</text>
              <text x="500" y="260" fill="var(--ink-secondary)" font-family="JetBrains Mono" font-size="20">Tuần 24 (Mega Sale)</text>
              <text x="775" y="260" fill="var(--ink-secondary)" font-family="JetBrains Mono" font-size="20">Tuần 36</text>

              <!-- Static Ghost Folds -->
              <g opacity="0.22">
                <rect x="40" y="34" width="260" height="36" rx="4" fill="var(--cobalt)"/>
                <rect x="306" y="34" width="90" height="36" rx="4" fill="var(--emerald)"/>
                <rect x="402" y="34" width="80" height="36" rx="4" fill="var(--vermilion)"/>

                <rect x="40" y="84" width="356" height="36" rx="4" fill="var(--cobalt)"/>
                <rect x="402" y="84" width="90" height="36" rx="4" fill="var(--emerald)"/>
                <rect x="498" y="84" width="80" height="36" rx="4" fill="var(--vermilion)"/>

                <rect x="40" y="134" width="452" height="36" rx="4" fill="var(--cobalt)"/>
                <rect x="498" y="134" width="90" height="36" rx="4" fill="var(--emerald)"/>
                <rect x="594" y="134" width="80" height="36" rx="4" fill="var(--vermilion)"/>
              </g>

              <!-- Active Animated Sliding Fold -->
              <g id="s7-active-fold" transform="translate(0, 0)">
                <rect id="s7-win-train" x="40" y="178" width="260" height="42" rx="5" fill="var(--cobalt)"/>
                <text id="s7-txt-train" x="170" y="206" text-anchor="middle" fill="#FFFFFF" font-family="JetBrains Mono" font-size="20" font-weight="700">TRAIN</text>

                <rect id="s7-win-val" x="306" y="178" width="90" height="42" rx="5" fill="var(--emerald)"/>
                <text id="s7-txt-val" x="351" y="206" text-anchor="middle" fill="#FFFFFF" font-family="JetBrains Mono" font-size="20" font-weight="700">VAL</text>

                <rect id="s7-win-test" x="402" y="178" width="85" height="42" rx="5" fill="var(--vermilion)"/>
                <text id="s7-txt-test" x="444" y="206" text-anchor="middle" fill="#FFFFFF" font-family="JetBrains Mono" font-size="20" font-weight="700">TEST</text>
              </g>
            </svg>
          </div>

          <div class="ed-card ed-card--left-emerald" style="display:flex; flex-direction:column; justify-content:space-between; gap:12px;">
            <div>
              <span class="badge badge-emerald" style="margin-bottom:10px;">QUY TRÌNH KIỂM ĐỊNH ĐỘC LẬP</span>
              <h3 class="card-title">3 Lớp kiểm soát sai số thực nghiệm</h3>
            </div>

            <div class="formula-box" style="font-size:20px;">
              <strong>1. Chống rò rỉ dữ liệu:</strong> Không xáo trộn ngẫu nhiên chuỗi thời gian; chỉ dự báo tiến trên tập Test tương lai.
            </div>
            <div class="formula-box" style="font-size:20px; border-left-color:var(--emerald);">
              <strong>2. Biến kiểm soát mùa vụ:</strong> Tách hiệu ứng ngày đôi (11.11, 12.12) để đo thuần túy đóng góp của ${tex('p_{i,k,t}')}.
            </div>
            <div class="formula-box" style="font-size:20px; border-left-color:var(--vermilion);">
              <strong>3. Tham chiếu MetaTrader 5:</strong> Kiểm chứng tính ổn định của bộ tính ADF, Hurst &amp; Holt-Winters trên chuỗi nhiễu cao.
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="slide-footer">
      <span>NEXUS ENGINE • THIẾT KẾ THỰC NGHIỆM &amp; KIỂM ĐỊNH</span>
      <span>07 / 08</span>
    </div>
  `;

  let rollTl: gsap.core.Timeline | null = null;

  const startRollingAnimation = () => {
    rollTl?.kill();
    const trainRect = el.querySelector('#s7-win-train');
    const trainTxt = el.querySelector('#s7-txt-train');
    const valRect = el.querySelector('#s7-win-val');
    const valTxt = el.querySelector('#s7-txt-val');
    const testRect = el.querySelector('#s7-win-test');
    const testTxt = el.querySelector('#s7-txt-test');
    const foldBadge = el.querySelector('#s7-fold-badge');

    const folds = [
      { trainW: 260, valX: 306, testX: 402, label: 'Fold 1 / 4' },
      { trainW: 356, valX: 402, testX: 498, label: 'Fold 2 / 4' },
      { trainW: 452, valX: 498, testX: 594, label: 'Fold 3 / 4' },
      { trainW: 548, valX: 594, testX: 690, label: 'Fold 4 / 4' },
    ];

    rollTl = gsap.timeline({ repeat: -1 });
    folds.forEach((f) => {
      rollTl!.to(
        {},
        {
          duration: 1.5,
          onStart: () => {
            if (foldBadge) foldBadge.textContent = f.label;
            gsap.to(trainRect, { attr: { width: f.trainW }, duration: 0.65, ease: 'power2.inOut' });
            gsap.to(trainTxt, { attr: { x: 40 + f.trainW / 2 }, duration: 0.65, ease: 'power2.inOut' });
            gsap.to(valRect, { attr: { x: f.valX }, duration: 0.65, ease: 'power2.inOut' });
            gsap.to(valTxt, { attr: { x: f.valX + 45 }, duration: 0.65, ease: 'power2.inOut' });
            gsap.to(testRect, { attr: { x: f.testX }, duration: 0.65, ease: 'power2.inOut' });
            gsap.to(testTxt, { attr: { x: f.testX + 42 }, duration: 0.65, ease: 'power2.inOut' });
          },
        }
      );
    });
  };

  return {
    element: el,
    enter: () => {
      gsap.fromTo(el.querySelector('[data-anim="title"]'), { y: 32, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out' });
      gsap.fromTo(el.querySelectorAll('[data-anim="stagger"]'), { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, stagger: 0.08, ease: 'power2.out' });
      animateCounters(el);
      startRollingAnimation();
    },
    leave: () => {
      rollTl?.kill();
    },
  };
}
