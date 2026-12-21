import gsap from 'gsap';
import { SlideController } from './slide01';
import { animateStrokeDraw } from '../utils/math';

export function createSlide02(): SlideController {
  const el = document.createElement('section');
  el.className = 'slide';
  el.dataset.slide = '1';

  el.innerHTML = `
    <div class="slide-header">
      <div class="slide-header-left">
        <span class="slide-eyebrow">02 / BỐI CẢNH THỰC TIỄN &amp; KHOẢNG TRỐNG NGHIÊN CỨU</span>
        <div class="slide-title-mask">
          <h2 class="slide-title" data-anim="title">Từ quản trị hậu kiểm sang cảnh báo rủi ro sớm theo SKU</h2>
        </div>
      </div>
      <div class="slide-header-meta">SMEs TMĐT Việt Nam • Gap Analysis</div>
    </div>

    <div class="slide-body">
      <div class="s2-layout">
        <!-- Left: Animated Comparison Chart -->
        <div class="ed-card ed-card--top-cobalt s2-chart-card" data-anim="stagger">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:12px;">
            <div>
              <h3 class="card-title" style="margin-bottom:4px;">Quản trị hậu kiểm vs. Cảnh báo sớm Nexus</h3>
              <p class="body-text">So sánh phản ứng biên lợi nhuận ròng khi tỷ lệ hoàn hàng tăng ngầm</p>
            </div>
            <button id="s2-replay-btn" class="slide-btn">↻ Phát lại xung</button>
          </div>

          <svg id="s2-svg" viewBox="0 0 820 420" style="width:100%; height:auto; overflow:visible;">
            <!-- Grid lines -->
            <line x1="70" y1="60" x2="780" y2="60" stroke="var(--border-crisp)" stroke-width="1" stroke-dasharray="4 4"/>
            <line x1="70" y1="150" x2="780" y2="150" stroke="var(--border-crisp)" stroke-width="1" stroke-dasharray="4 4"/>
            <line x1="70" y1="240" x2="780" y2="240" stroke="var(--border-crisp)" stroke-width="1" stroke-dasharray="4 4"/>
            <line x1="70" y1="330" x2="780" y2="330" stroke="var(--border-strong)" stroke-width="2"/>
            <line x1="70" y1="40" x2="70" y2="330" stroke="var(--border-strong)" stroke-width="2"/>

            <!-- Threshold Line -->
            <line x1="70" y1="215" x2="780" y2="215" stroke="var(--vermilion)" stroke-width="1.5" stroke-dasharray="8 6" opacity="0.7"/>
            <text x="82" y="205" fill="var(--vermilion)" font-family="JetBrains Mono" font-size="20" font-weight="600">Ngưỡng cảnh báo biên CM_i</text>

            <!-- Breakpoint zone -->
            <rect x="495" y="45" width="120" height="285" fill="var(--vermilion-soft)" opacity="0.6"/>
            <text x="555" y="74" text-anchor="middle" fill="var(--vermilion)" font-family="JetBrains Mono" font-size="20" font-weight="700">Điểm gãy lỗ</text>

            <!-- Early warning window -->
            <rect x="260" y="45" width="120" height="285" fill="var(--cobalt-soft)" opacity="0.55"/>
            <text x="320" y="74" text-anchor="middle" fill="var(--cobalt)" font-family="JetBrains Mono" font-size="20" font-weight="700">Xung sớm t-14d</text>

            <!-- Legacy Lagging Curve: Flat then abrupt crash -->
            <path class="svg-draw" d="M 85 110 L 470 112 Q 520 112 545 190 T 630 295 L 760 308"
              fill="none" stroke="var(--vermilion)" stroke-width="4.5" stroke-linecap="round"/>

            <!-- Nexus Early Warning & Stabilization Curve -->
            <path class="svg-draw" d="M 85 128 Q 220 132 300 175 Q 355 205 420 155 Q 510 115 620 105 L 760 96"
              fill="none" stroke="var(--cobalt)" stroke-width="4.5" stroke-linecap="round"/>

            <!-- Early pulse ring -->
            <circle id="s2-pulse-ring" cx="320" cy="184" r="10" fill="none" stroke="var(--cobalt)" stroke-width="3"/>
            <circle cx="320" cy="184" r="7" fill="var(--cobalt)"/>

            <!-- Crash point marker -->
            <circle cx="555" cy="212" r="8" fill="var(--vermilion)"/>

            <!-- Axis Labels (strict >= 20px) -->
            <text x="85" y="366" fill="var(--ink-secondary)" font-family="JetBrains Mono" font-size="20">t = 0</text>
            <text x="275" y="366" fill="var(--cobalt)" font-family="JetBrains Mono" font-size="20" font-weight="700">Cảnh báo ABSA</text>
            <text x="505" y="366" fill="var(--vermilion)" font-family="JetBrains Mono" font-size="20" font-weight="700">Báo cáo kế toán</text>
            <text x="710" y="366" fill="var(--ink-secondary)" font-family="JetBrains Mono" font-size="20">t + 30d</text>
          </svg>

          <div style="display:flex; gap:24px; flex-wrap:wrap; padding-top:8px; border-top:1px solid var(--border-crisp);">
            <div style="display:flex; align-items:center; gap:10px;">
              <span style="width:28px; height:5px; background:var(--vermilion); display:inline-block; border-radius:2px;"></span>
              <span class="body-text" style="color:var(--ink-primary); font-weight:600;">Quản trị hậu kiểm truyền thống (trễ nhịp)</span>
            </div>
            <div style="display:flex; align-items:center; gap:10px;">
              <span style="width:28px; height:5px; background:var(--cobalt); display:inline-block; border-radius:2px;"></span>
              <span class="body-text" style="color:var(--ink-primary); font-weight:600;">Nexus Engine cảnh báo sớm &amp; điều chỉnh</span>
            </div>
          </div>
        </div>

        <!-- Right: 3 Pain Points + 2 Research Gaps Interactive Cards -->
        <div class="s2-cards-col">
          <div style="display:flex; justify-content:space-between; align-items:center;" data-anim="stagger">
            <span class="badge badge-vermilion">3 NỖI ĐAU CỦA SMEs TMĐT VIỆT NAM</span>
            <span class="body-text" style="font-family:var(--font-mono);">Click thẻ để nhấn mạnh</span>
          </div>

          <div class="s2-subgrid">
            <div class="ed-card ed-card--left-vermilion is-interactive s2-focus-card" data-anim="stagger" style="padding:18px 22px;">
              <div class="card-title" style="margin-bottom:6px;">01. Phụ thuộc báo cáo kế toán hậu kiểm (Lagging Indicators)</div>
              <p class="body-text">Chỉ phát hiện lỗ ròng sau kỳ đối soát sàn, không kịp chặn đà tăng chi phí hoàn hàng &amp; phí sàn.</p>
            </div>

            <div class="ed-card ed-card--left-vermilion is-interactive s2-focus-card" data-anim="stagger" style="padding:18px 22px;">
              <div class="card-title" style="margin-bottom:6px;">02. Thiếu thước đo định vị Giá – Chất lượng từng SKU</div>
              <p class="body-text">Ra quyết định giảm giá cảm tính theo đối thủ, đánh mất biên lợi nhuận trên các SKU có điểm chất lượng cao.</p>
            </div>

            <div class="ed-card ed-card--left-vermilion is-interactive s2-focus-card" data-anim="stagger" style="padding:18px 22px;">
              <div class="card-title" style="margin-bottom:6px;">03. Tách rời dữ liệu hành vi giao dịch khỏi định giá &amp; hoàn hàng</div>
              <p class="body-text">Dữ liệu RFM khách hàng nằm rời rạc, không liên kết với tỷ lệ hoàn hàng hay ngân sách giữ chân VIP.</p>
            </div>
          </div>

          <div style="margin-top:4px;" data-anim="stagger">
            <span class="badge badge-cobalt">2 KHOẢNG TRỐNG NGHIÊN CỨU HỌC THUẬT</span>
          </div>

          <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
            <div class="ed-card ed-card--top-cobalt is-interactive s2-focus-card" data-anim="stagger" style="padding:18px 20px;">
              <div class="card-title" style="margin-bottom:6px;">Khoảng trống 1</div>
              <p class="body-text">Nghiên cứu TMĐT hiện nay tách rời dự báo sản phẩm, rủi ro hoàn hàng và vòng đời khách hàng (CLV).</p>
            </div>
            <div class="ed-card ed-card--top-emerald is-interactive s2-focus-card" data-anim="stagger" style="padding:18px 20px;">
              <div class="card-title" style="margin-bottom:6px;">Khoảng trống 2</div>
              <p class="body-text">Mô hình truyền thống bỏ qua tín hiệu cảnh báo sớm từ phản hồi trải nghiệm người mua (ABSA).</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="slide-footer">
      <span>NEXUS ENGINE • BỐI CẢNH &amp; KHOẢNG TRỐNG</span>
      <span>02 / 08</span>
    </div>
  `;

  let pulseTween: gsap.core.Tween | null = null;
  const playAnimations = () => {
    animateStrokeDraw(el.querySelector('#s2-svg'));
    const ring = el.querySelector('#s2-pulse-ring');
    if (ring) {
      pulseTween?.kill();
      pulseTween = gsap.fromTo(
        ring,
        { attr: { r: 8 }, opacity: 0.95 },
        { attr: { r: 34 }, opacity: 0, duration: 1.5, repeat: -1, ease: 'power1.out' }
      );
    }
  };

  el.querySelector('#s2-replay-btn')?.addEventListener('click', playAnimations);

  const cards = el.querySelectorAll<HTMLElement>('.s2-focus-card');
  cards.forEach((card) => {
    card.addEventListener('click', () => {
      const wasSelected = card.classList.contains('is-selected');
      cards.forEach((c) => {
        c.classList.remove('is-selected');
        gsap.to(c, { scale: 1, opacity: 1, duration: 0.25 });
      });
      if (!wasSelected) {
        card.classList.add('is-selected');
        cards.forEach((c) => {
          if (c !== card) gsap.to(c, { scale: 0.985, opacity: 0.72, duration: 0.25 });
        });
        gsap.fromTo(card, { scale: 0.98 }, { scale: 1.02, duration: 0.28, ease: 'back.out(1.7)' });
      }
    });
  });

  return {
    element: el,
    enter: () => {
      gsap.fromTo(el.querySelector('[data-anim="title"]'), { y: 32, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out' });
      gsap.fromTo(el.querySelectorAll('[data-anim="stagger"]'), { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, stagger: 0.08, ease: 'power2.out' });
      playAnimations();
    },
    leave: () => {
      pulseTween?.kill();
    },
  };
}
