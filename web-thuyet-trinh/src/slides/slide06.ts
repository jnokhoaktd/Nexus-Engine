import gsap from 'gsap';
import { SlideController } from './slide01';
import { tex } from '../utils/math';

type StrategyMode = 'all' | 'pricing' | 'inventory' | 'vip';

interface ScatterDot {
  id: number;
  group: 'pricing' | 'inventory' | 'vip' | 'neutral';
  baseX: number; // RaR: 80..760
  baseY: number; // CLV: 40..400 (inverted SVG Y)
  clusterX: number;
  clusterY: number;
}

function generateDots(): ScatterDot[] {
  const dots: ScatterDot[] = [];
  for (let i = 0; i < 36; i++) {
    const mod = i % 4;
    if (mod === 0) {
      // High CLV, Low RaR -> VIP Retention
      const x = 130 + ((i * 37) % 190);
      const y = 70 + ((i * 29) % 120);
      dots.push({ id: i, group: 'vip', baseX: x, baseY: y, clusterX: 195 + (i % 3) * 38, clusterY: 95 + Math.floor(i / 12) * 32 });
    } else if (mod === 1) {
      // High CLV, High RaR -> Dynamic Pricing & Quality Intervention
      const x = 470 + ((i * 41) % 210);
      const y = 75 + ((i * 23) % 125);
      dots.push({ id: i, group: 'pricing', baseX: x, baseY: y, clusterX: 565 + (i % 3) * 38, clusterY: 105 + Math.floor(i / 12) * 30 });
    } else if (mod === 2) {
      // Low CLV, High RaR -> Inventory & SKU Pruning
      const x = 475 + ((i * 43) % 215);
      const y = 250 + ((i * 31) % 125);
      dots.push({ id: i, group: 'inventory', baseX: x, baseY: y, clusterX: 575 + (i % 3) * 36, clusterY: 295 + Math.floor(i / 12) * 28 });
    } else {
      // Low CLV, Low RaR -> Neutral Baseline
      const x = 130 + ((i * 53) % 200);
      const y = 255 + ((i * 19) % 120);
      dots.push({ id: i, group: 'neutral', baseX: x, baseY: y, clusterX: x, clusterY: y });
    }
  }
  return dots;
}

const STRATEGY_INFO: Record<StrategyMode, { title: string; badge: string; desc: string }> = {
  all: {
    title: 'Toàn bộ 36 phân cụm Khách hàng / SKU',
    badge: '4 Góc phần tư CLV – RaR',
    desc: 'Nhấn vào 1 trong 3 nút chiến lược bên trên để gom cụm các điểm dữ liệu và phóng lớn vùng hành động tương ứng.',
  },
  pricing: {
    title: '1. Định giá động (Dynamic Pricing)',
    badge: 'Góc phần tư: CLV cao • RaR cao',
    desc: 'Điều chỉnh giá linh hoạt theo Z_{i,t} và siết ngưỡng khuyến mãi ở các SKU có biên rủi ro hoàn hàng gia tăng.',
  },
  inventory: {
    title: '2. Quản trị danh mục & Tồn kho',
    badge: 'Góc phần tư: CLV thấp • RaR cao',
    desc: 'Cảnh báo loại bỏ hoặc tái cấu trúc SKU gây lỗ ròng CM_i < 0, giảm tồn kho ứ đọng và chi phí lưu kho.',
  },
  vip: {
    title: '3. Phân bổ ngân sách giữ chân VIP',
    badge: 'Góc phần tư: CLV cao • RaR thấp',
    desc: 'Ưu tiên ngân sách chăm sóc hậu mãi cho nhóm khách hàng có xác suất sống sót s_{j,τ} cao và độ nhạy phàn nàn thấp.',
  },
};

export function createSlide06(): SlideController {
  const el = document.createElement('section');
  el.className = 'slide';
  el.dataset.slide = '5';

  const dots = generateDots();

  el.innerHTML = `
    <div class="slide-header">
      <div class="slide-header-left">
        <span class="slide-eyebrow">06 / PHÂN TÍCH HÀNH VI KHÁCH HÀNG &amp; CHIẾN LƯỢC KINH DOANH</span>
        <div class="slide-title-mask">
          <h2 class="slide-title" data-anim="title">Ma trận phân bổ ${tex('CLV_j')} – ${tex('RaR')} &amp; 3 nhóm chiến lược hành động</h2>
        </div>
      </div>
      <div class="slide-header-meta">36 Phân cụm Khách hàng / SKU</div>
    </div>

    <div class="slide-body">
      <div class="s6-layout">
        <!-- Left: Interactive 4-Quadrant Scatter Plot -->
        <div class="ed-card ed-card--top-emerald" style="display:flex; flex-direction:column; justify-content:space-between; gap:14px;" data-anim="stagger">
          <div style="display:flex; gap:10px; flex-wrap:wrap; align-items:center;">
            <button class="slide-btn s6-strat-btn" data-mode="pricing">Định giá động</button>
            <button class="slide-btn s6-strat-btn" data-mode="inventory">Quản trị tồn kho</button>
            <button class="slide-btn s6-strat-btn" data-mode="vip">Giữ chân VIP</button>
            <button class="slide-btn s6-strat-btn is-active" data-mode="all">Tất cả (36)</button>
          </div>

          <svg id="s6-scatter" viewBox="0 0 820 440" style="width:100%; height:auto;">
            <!-- Quadrant Highlight Regions -->
            <rect id="s6-q-vip" x="85" y="25" width="325" height="190" fill="var(--emerald-soft)" opacity="0.55" rx="4"/>
            <rect id="s6-q-pricing" x="410" y="25" width="375" height="190" fill="var(--cobalt-soft)" opacity="0.45" rx="4"/>
            <rect id="s6-q-inventory" x="410" y="215" width="375" height="190" fill="var(--vermilion-soft)" opacity="0.55" rx="4"/>
            <rect id="s6-q-neutral" x="85" y="215" width="325" height="190" fill="var(--bg-surface-muted)" opacity="0.45" rx="4"/>

            <!-- Quadrant Dividers -->
            <line x1="410" y1="25" x2="410" y2="405" stroke="var(--border-strong)" stroke-width="2" stroke-dasharray="6 5"/>
            <line x1="85" y1="215" x2="785" y2="215" stroke="var(--border-strong)" stroke-width="2" stroke-dasharray="6 5"/>

            <!-- Axes -->
            <line x1="85" y1="25" x2="85" y2="405" stroke="var(--ink-primary)" stroke-width="2"/>
            <line x1="85" y1="405" x2="785" y2="405" stroke="var(--ink-primary)" stroke-width="2"/>

            <!-- Quadrant Labels (>= 20px) -->
            <text x="102" y="56" fill="var(--emerald)" font-family="Be Vietnam Pro" font-size="20" font-weight="700">GIỮ CHÂN VIP</text>
            <text x="428" y="56" fill="var(--cobalt)" font-family="Be Vietnam Pro" font-size="20" font-weight="700">ĐỊNH GIÁ ĐỘNG</text>
            <text x="428" y="390" fill="var(--vermilion)" font-family="Be Vietnam Pro" font-size="20" font-weight="700">QUẢN TRỊ TỒN KHO</text>
            <text x="102" y="390" fill="var(--ink-secondary)" font-family="Be Vietnam Pro" font-size="20" font-weight="600">THEO DÕI CHUẨN</text>

            <!-- Axis Titles -->
            <text x="18" y="220" fill="var(--ink-primary)" font-family="JetBrains Mono" font-size="20" font-weight="700" transform="rotate(-90 28 220)" text-anchor="middle">CLV_j (Giá trị vòng đời)</text>
            <text x="435" y="434" fill="var(--ink-primary)" font-family="JetBrains Mono" font-size="20" font-weight="700" text-anchor="middle">RaR (Doanh thu rủi ro) ➔</text>

            <!-- 36 Scatter Points -->
            <g id="s6-dots-layer">
              ${dots
                .map((d) => {
                  const color =
                    d.group === 'vip'
                      ? 'var(--emerald)'
                      : d.group === 'pricing'
                      ? 'var(--cobalt)'
                      : d.group === 'inventory'
                      ? 'var(--vermilion)'
                      : 'var(--ink-muted)';
                  return `<circle class="s6-dot" data-id="${d.id}" data-group="${d.group}" cx="${d.baseX}" cy="${d.baseY}" r="9" fill="${color}" stroke="#FFFFFF" stroke-width="2" opacity="0.9"/>`;
                })
                .join('')}
            </g>
          </svg>

          <div id="s6-active-banner" class="formula-box" style="display:flex; justify-content:space-between; align-items:center; gap:16px;">
            <div>
              <strong id="s6-banner-title" style="color:var(--ink-primary);">Toàn bộ 36 phân cụm Khách hàng / SKU</strong>
              <div id="s6-banner-desc" class="body-text">Nhấn vào 1 trong 3 nút chiến lược để gom cụm dữ liệu và phóng lớn vùng hành động.</div>
            </div>
            <span id="s6-banner-badge" class="badge badge-cobalt">4 Góc phần tư</span>
          </div>
        </div>

        <!-- Right: CLV Formula & 3 Strategic Pillars -->
        <div style="display:flex; flex-direction:column; justify-content:space-between; gap:16px;" data-anim="stagger">
          <div class="ed-card ed-card--left-emerald" style="padding:20px 24px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
              <span class="card-title" style="margin-bottom:0;">Ước lượng giá trị vòng đời (${tex('CLV_j')})</span>
              <span class="badge badge-emerald">RQ2 / H2</span>
            </div>
            <div class="formula-box" style="margin-bottom:10px; border-left-color:var(--emerald);">
              ${tex('CLV_j = \\sum_{\\tau=1}^{T} \\frac{E[M_{j,\\tau}] \\cdot \\hat{s}_{j,\\tau}(RFM, p_{j,k})}{(1 + d)^\\tau} - CAC_j', true)}
            </div>
            <p class="body-text">Xác suất duy trì ${tex('\\hat{s}_{j,\\tau}')} kết hợp đồng thời hành vi <strong>RFM</strong> và lịch sử phàn nàn khía cạnh ${tex('p_{j,k}')}.</p>
          </div>

          <div class="ed-card ed-card--left-cobalt" style="padding:18px 22px;">
            <div class="card-title" style="margin-bottom:6px;">Nhóm 1: Định giá động (Dynamic Pricing)</div>
            <p class="body-text">Tăng biên lợi nhuận ở SKU có ${tex('Z_{i,t} > 0')}; điều chỉnh chiết khấu có kiểm soát khi ${tex('RaR')} tiệm cận ngưỡng cảnh báo.</p>
          </div>

          <div class="ed-card ed-card--left-vermilion" style="padding:18px 22px;">
            <div class="card-title" style="margin-bottom:6px;">Nhóm 2: Quản trị danh mục &amp; Tồn kho</div>
            <p class="body-text">Ngưng nhập bổ sung SKU có tỷ lệ hoàn hàng kép cao, tránh bẫy "doanh thu ảo – lỗ thực ${tex('CM_i < 0')}".</p>
          </div>

          <div class="ed-card ed-card--left-emerald" style="padding:18px 22px;">
            <div class="card-title" style="margin-bottom:6px;">Nhóm 3: Phân bổ ngân sách giữ chân VIP</div>
            <p class="body-text">Tập trung voucher và chăm sóc chủ động cho nhóm khách hàng ${tex('CLV_j')} cao đang gặp sự cố đóng gói/hậu mãi.</p>
          </div>
        </div>
      </div>
    </div>

    <div class="slide-footer">
      <span>NEXUS ENGINE • HÀNH VI KHÁCH HÀNG &amp; CHIẾN LƯỢC</span>
      <span>06 / 08</span>
    </div>
  `;

  let driftTweens: gsap.core.Tween[] = [];
  let currentMode: StrategyMode = 'all';

  const startDrift = () => {
    driftTweens.forEach((t) => t.kill());
    driftTweens = [];

    el.querySelectorAll<SVGCircleElement>('.s6-dot').forEach((dotEl, idx) => {
      const tw = gsap.to(dotEl, {
        x: (idx % 2 === 0 ? 1 : -1) * (4 + (idx % 4)),
        y: (idx % 3 === 0 ? -1 : 1) * (3 + (idx % 3)),
        duration: 2.2 + (idx % 5) * 0.35,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
      driftTweens.push(tw);
    });
  };

  const applyMode = (mode: StrategyMode) => {
    currentMode = mode;
    const info = STRATEGY_INFO[mode];
    const titleEl = el.querySelector('#s6-banner-title');
    const descEl = el.querySelector('#s6-banner-desc');
    const badgeEl = el.querySelector('#s6-banner-badge');
    if (titleEl) titleEl.textContent = info.title;
    if (descEl) descEl.textContent = info.desc;
    if (badgeEl) badgeEl.textContent = info.badge;

    // Highlight quadrants
    const qMap: Record<string, Element | null> = {
      vip: el.querySelector('#s6-q-vip'),
      pricing: el.querySelector('#s6-q-pricing'),
      inventory: el.querySelector('#s6-q-inventory'),
      neutral: el.querySelector('#s6-q-neutral'),
    };
    Object.entries(qMap).forEach(([k, rect]) => {
      if (!rect) return;
      const op = mode === 'all' ? 0.5 : mode === k ? 0.92 : 0.16;
      gsap.to(rect, { opacity: op, duration: 0.35 });
    });

    // Cluster or restore 36 points
    el.querySelectorAll<SVGCircleElement>('.s6-dot').forEach((dotEl) => {
      const idx = Number(dotEl.dataset.id);
      const d = dots[idx];
      if (!d) return;
      const isMatch = mode === 'all' || d.group === mode;
      const targetCx = mode === 'all' ? d.baseX : isMatch ? d.clusterX : d.baseX;
      const targetCy = mode === 'all' ? d.baseY : isMatch ? d.clusterY : d.baseY;
      const targetR = mode === 'all' ? 9 : isMatch ? 14 : 6;
      const targetOp = mode === 'all' ? 0.9 : isMatch ? 1 : 0.25;

      gsap.to(dotEl, {
        attr: { cx: targetCx, cy: targetCy, r: targetR },
        opacity: targetOp,
        duration: 0.6,
        ease: 'power3.out',
      });
    });
  };

  el.querySelectorAll<HTMLButtonElement>('.s6-strat-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      el.querySelectorAll('.s6-strat-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      applyMode((btn.dataset.mode as StrategyMode) ?? 'all');
    });
  });

  return {
    element: el,
    enter: () => {
      gsap.fromTo(el.querySelector('[data-anim="title"]'), { y: 32, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out' });
      gsap.fromTo(el.querySelectorAll('[data-anim="stagger"]'), { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, stagger: 0.08, ease: 'power2.out' });
      applyMode(currentMode);
      startDrift();
    },
    leave: () => {
      driftTweens.forEach((t) => t.kill());
    },
  };
}
