import gsap from 'gsap';
import { SlideController } from './slide01';
import { tex } from '../utils/math';

interface CategoryPreset {
  key: 'fashion' | 'cosmetics' | 'electronics';
  label: string;
  priceK: number;
  baseDemand: number;
  baseReturnRate: number;
  cogsRatio: number;
  returnCostK: number;
  qualBase: number;
  sensitivity: number;
}

const CATEGORIES: Record<CategoryPreset['key'], CategoryPreset> = {
  fashion: {
    key: 'fashion',
    label: 'Thời trang',
    priceK: 320,
    baseDemand: 145,
    baseReturnRate: 0.08,
    cogsRatio: 0.48,
    returnCostK: 38,
    qualBase: 0.72,
    sensitivity: 0.85,
  },
  cosmetics: {
    key: 'cosmetics',
    label: 'Mỹ phẩm',
    priceK: 450,
    baseDemand: 110,
    baseReturnRate: 0.05,
    cogsRatio: 0.42,
    returnCostK: 44,
    qualBase: 0.86,
    sensitivity: 0.72,
  },
  electronics: {
    key: 'electronics',
    label: 'Phụ kiện ĐT',
    priceK: 290,
    baseDemand: 165,
    baseReturnRate: 0.06,
    cogsRatio: 0.50,
    returnCostK: 34,
    qualBase: 0.65,
    sensitivity: 0.92,
  },
};

export function createSlide05(): SlideController {
  const el = document.createElement('section');
  el.className = 'slide';
  el.dataset.slide = '4';

  el.innerHTML = `
    <div class="slide-header">
      <div class="slide-header-left">
        <span class="slide-eyebrow">05 / PHÂN TÍCH THỊ TRƯỜNG &amp; DỰ BÁO RỦI RO SẢN PHẨM</span>
        <div class="slide-title-mask">
          <h2 class="slide-title" data-anim="title">Mô phỏng Holt-Winters 7–30 ngày &amp; Doanh thu rủi ro ${tex('RaR')}</h2>
        </div>
      </div>
      <div class="slide-header-meta">Interactive Quant Simulator • Live Parameters</div>
    </div>

    <div class="slide-body">
      <div class="s5-layout">
        <!-- Left: Interactive Holt-Winters Chart + Slider + Category Controls -->
        <div class="s5-left" data-anim="stagger">
          <div class="ed-card ed-card--top-cobalt" style="display:flex; flex-direction:column; gap:10px; flex:1; justify-content:space-between; padding:16px 22px; min-height:0;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
              <div style="display:flex; gap:10px;">
                <button class="slide-btn s5-cat-btn is-active" data-cat="fashion" style="padding:8px 16px;">Thời trang</button>
                <button class="slide-btn s5-cat-btn" data-cat="cosmetics" style="padding:8px 16px;">Mỹ phẩm</button>
                <button class="slide-btn s5-cat-btn" data-cat="electronics" style="padding:8px 16px;">Phụ kiện ĐT</button>
              </div>
              <span id="s5-status-badge" class="badge badge-emerald">Trạng thái: An toàn</span>
            </div>

            <!-- Interactive Slider -->
            <div style="background:var(--bg-surface-muted); border:1px solid var(--border-crisp); border-radius:6px; padding:10px 16px;">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                <label for="s5-slider" class="body-text-lg" style="font-weight:700;">
                  Tỷ lệ phàn nàn khía cạnh ${tex('p_{i,k,t}')} (5% → 35%):
                </label>
                <span id="s5-slider-val" class="mono-value" style="font-size:24px; color:var(--vermilion);">12.0%</span>
              </div>
              <input id="s5-slider" class="quant-slider" type="range" min="5" max="35" step="0.5" value="12" />
            </div>

            <!-- Holt-Winters 7-30 day SVG Chart -->
            <svg id="s5-chart" viewBox="0 0 880 250" style="width:100%; height:auto; max-height:260px;">
              <!-- Horizontal Grid -->
              <line x1="72" y1="25" x2="850" y2="25" stroke="var(--border-crisp)" stroke-dasharray="4 4"/>
              <line x1="72" y1="78" x2="850" y2="78" stroke="var(--border-crisp)" stroke-dasharray="4 4"/>
              <line x1="72" y1="131" x2="850" y2="131" stroke="var(--border-crisp)" stroke-dasharray="4 4"/>
              <line x1="72" y1="184" x2="850" y2="184" stroke="var(--border-strong)" stroke-width="2"/>
              <line x1="72" y1="18" x2="72" y2="184" stroke="var(--border-strong)" stroke-width="2"/>

              <!-- Forecast separator at Day 0 -->
              <line x1="340" y1="18" x2="340" y2="184" stroke="var(--cobalt)" stroke-width="2" stroke-dasharray="6 5"/>
              <text x="352" y="38" fill="var(--cobalt)" font-family="JetBrains Mono" font-size="20" font-weight="700">Chân trời dự báo 7–30 ngày</text>

              <!-- Dynamic RaR Warning Shaded Area -->
              <path id="s5-rar-area" d="" fill="var(--vermilion-soft)" opacity="0.88"/>

              <!-- Historical Baseline Return Rate -->
              <path id="s5-hw-base" d="" fill="none" stroke="var(--cobalt)" stroke-width="3.5" stroke-dasharray="8 6"/>

              <!-- Dynamic Augmented Return Forecast (HW + p_{i,k,t}) -->
              <path id="s5-hw-curve" d="" fill="none" stroke="var(--vermilion)" stroke-width="4.5" stroke-linecap="round"/>

              <!-- Y Axis Labels -->
              <text x="12" y="34" fill="var(--ink-secondary)" font-family="JetBrains Mono" font-size="20">35%</text>
              <text x="12" y="87" fill="var(--ink-secondary)" font-family="JetBrains Mono" font-size="20">25%</text>
              <text x="12" y="140" fill="var(--ink-secondary)" font-family="JetBrains Mono" font-size="20">15%</text>
              <text x="20" y="190" fill="var(--ink-secondary)" font-family="JetBrains Mono" font-size="20">5%</text>

              <!-- X Axis Labels -->
              <text x="80" y="224" fill="var(--ink-secondary)" font-family="JetBrains Mono" font-size="20">t-14d</text>
              <text x="322" y="224" fill="var(--cobalt)" font-family="JetBrains Mono" font-size="20" font-weight="700">t=0</text>
              <text x="485" y="224" fill="var(--ink-secondary)" font-family="JetBrains Mono" font-size="20">t+7d</text>
              <text x="645" y="224" fill="var(--ink-secondary)" font-family="JetBrains Mono" font-size="20">t+15d</text>
              <text x="790" y="224" fill="var(--vermilion)" font-family="JetBrains Mono" font-size="20" font-weight="700">t+30d</text>
            </svg>

            <!-- Real-time KPIs -->
            <div class="kpi-strip">
              <div class="kpi-box">
                <div class="kpi-label">Chỉ số ${tex('Z_{i,t}')}</div>
                <div id="s5-kpi-z" class="kpi-number" style="color:var(--cobalt);">+0.42</div>
              </div>
              <div class="kpi-box">
                <div class="kpi-label">Lãi đóng góp ${tex('CM_i')}</div>
                <div id="s5-kpi-cm" class="kpi-number" style="color:var(--emerald);">68.4k</div>
              </div>
              <div class="kpi-box">
                <div class="kpi-label">Rủi ro ${tex('RaR')} (30d)</div>
                <div id="s5-kpi-rar" class="kpi-number" style="color:var(--vermilion);">8.9M</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Right: 3 Core Quantitative Formulas -->
        <div class="s5-right" data-anim="stagger">
          <div class="ed-card ed-card--left-cobalt" style="padding:14px 20px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
              <span class="card-title" style="margin-bottom:0;">1. Định vị Giá – Chất lượng (${tex('Z_{i,t}')})</span>
              <span class="badge badge-cobalt">Cấu trúc ngành</span>
            </div>
            <div class="formula-box" style="margin:6px 0; padding:10px 14px;">
              ${tex('Z_{i,t} = \\frac{S_{qual,i,t} - \\mu_{qual,c}}{\\sigma_{qual,c}} - \\frac{P_i - \\mu_{price,c}}{\\sigma_{price,c}}', true)}
            </div>
            <p class="body-text">Đo lường thặng dư giá trị SKU so với trung bình phân khúc ngành hàng ${tex('c')}.</p>
          </div>

          <div class="ed-card ed-card--left-emerald" style="padding:14px 20px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
              <span class="card-title" style="margin-bottom:0;">2. Lãi đóng góp thực (${tex('CM_i')})</span>
              <span class="badge badge-emerald">Đơn vị SKU</span>
            </div>
            <div class="formula-box" style="margin:6px 0; padding:10px 14px; border-left-color:var(--emerald);">
              ${tex('CM_i = P_i - \\left(C_{cogs,i} + C_{fee,i} + C_{mkt,i} + E[r_i] \\cdot C_{ret,i}\\right)', true)}
            </div>
            <p class="body-text">Tính đủ chi phí ẩn từ tỷ lệ hoàn hàng kỳ vọng ${tex('E[r_i]')} và phí vận hành ngược ${tex('C_{ret,i}')}.</p>
          </div>

          <div class="ed-card ed-card--left-vermilion" style="padding:14px 20px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
              <span class="card-title" style="margin-bottom:0;">3. Doanh thu rủi ro (${tex('RaR_{i,t+h}')})</span>
              <span class="badge badge-vermilion">Cảnh báo sớm</span>
            </div>
            <div class="formula-box" style="margin:6px 0; padding:10px 14px; border-left-color:var(--vermilion);">
              ${tex('RaR_{i,t+h} = \\hat{D}_{i,t+h} \\cdot P_i \\cdot \\left[\\hat{r}_{i,t+h}(HW) + \\sum_{k=1}^{4} w_k p_{i,k,t}\\right]', true)}
            </div>
            <p class="body-text">Kết hợp nền chuỗi thời gian Holt-Winters ${tex('\\hat{r}_{i,t+h}(HW)')} với xung phàn nàn ABSA.</p>
          </div>
        </div>
      </div>
    </div>

    <div class="slide-footer">
      <span>NEXUS ENGINE • DỰ BÁO RỦI RO &amp; ĐỊNH LƯỢNG SKU</span>
      <span>05 / 08</span>
    </div>
  `;

  let currentCat: CategoryPreset['key'] = 'fashion';
  const slider = el.querySelector<HTMLInputElement>('#s5-slider')!;
  const sliderValEl = el.querySelector<HTMLElement>('#s5-slider-val')!;
  const statusBadge = el.querySelector<HTMLElement>('#s5-status-badge')!;
  const kpiZ = el.querySelector<HTMLElement>('#s5-kpi-z')!;
  const kpiCm = el.querySelector<HTMLElement>('#s5-kpi-cm')!;
  const kpiRar = el.querySelector<HTMLElement>('#s5-kpi-rar')!;
  const hwBasePath = el.querySelector<SVGPathElement>('#s5-hw-base')!;
  const hwCurvePath = el.querySelector<SVGPathElement>('#s5-hw-curve')!;
  const rarAreaPath = el.querySelector<SVGPathElement>('#s5-rar-area')!;

  const updateSimulator = () => {
    const pPct = Number(slider.value);
    const p = pPct / 100;
    const cat = CATEGORIES[currentCat];

    sliderValEl.textContent = `${pPct.toFixed(1)}%`;

    // Calculate live metrics
    const expectedR = Math.min(0.38, cat.baseReturnRate + p * cat.sensitivity * 0.65);
    const zScore = cat.qualBase - (p - 0.1) * 4.8;
    const cogsAndFees = cat.priceK * (cat.cogsRatio + 0.16 + 0.11); // COGS + Platform fee + Marketing
    const cm = cat.priceK - (cogsAndFees + expectedR * cat.returnCostK * 2.1);
    const rarMillion = (cat.baseDemand * 30 * (cat.priceK / 1000) * expectedR) / 100;

    kpiZ.textContent = `${zScore >= 0 ? '+' : ''}${zScore.toFixed(2)}`;
    kpiZ.style.color = zScore >= 0 ? 'var(--cobalt)' : 'var(--vermilion)';

    kpiCm.textContent = `${cm.toFixed(1)}k`;
    kpiCm.style.color = cm >= 45 ? 'var(--emerald)' : cm >= 25 ? 'var(--amber)' : 'var(--vermilion)';

    kpiRar.textContent = `${rarMillion.toFixed(1)}M`;

    // Status badge
    statusBadge.classList.remove('badge-emerald', 'badge-amber', 'badge-vermilion');
    if (pPct < 14) {
      statusBadge.classList.add('badge-emerald');
      statusBadge.textContent = 'Trạng thái: An toàn';
    } else if (pPct < 22) {
      statusBadge.classList.add('badge-amber');
      statusBadge.textContent = 'Trạng thái: Cần theo dõi';
    } else {
      statusBadge.classList.add('badge-vermilion');
      statusBadge.textContent = 'Trạng thái: Cảnh báo rủi ro cao';
    }

    // Build SVG curve coordinates: X from 72 to 850 (Day -14 to +30), Y maps 5%..35% -> 184..25
    const mapY = (ratePct: number) => {
      const clamped = Math.max(4, Math.min(36, ratePct));
      return 184 - ((clamped - 5) / 30) * 159;
    };

    const histPoints: [number, number][] = [
      [72, mapY(cat.baseReturnRate * 100 + 0.5)],
      [140, mapY(cat.baseReturnRate * 100 + 1.1)],
      [205, mapY(cat.baseReturnRate * 100 + 0.7)],
      [272, mapY(cat.baseReturnRate * 100 + 1.4)],
      [340, mapY(cat.baseReturnRate * 100 + 1.8)],
    ];

    const baseForecastPoints: [number, number][] = [
      ...histPoints,
      [430, mapY(cat.baseReturnRate * 100 + 2.2)],
      [525, mapY(cat.baseReturnRate * 100 + 2.9)],
      [635, mapY(cat.baseReturnRate * 100 + 3.1)],
      [740, mapY(cat.baseReturnRate * 100 + 3.4)],
      [845, mapY(cat.baseReturnRate * 100 + 3.6)],
    ];

    const augForecastPoints: [number, number][] = [
      ...histPoints,
      [430, mapY(cat.baseReturnRate * 100 + pPct * cat.sensitivity * 0.28 + 1.8)],
      [525, mapY(cat.baseReturnRate * 100 + pPct * cat.sensitivity * 0.45 + 2.1)],
      [635, mapY(cat.baseReturnRate * 100 + pPct * cat.sensitivity * 0.62 + 2.4)],
      [740, mapY(cat.baseReturnRate * 100 + pPct * cat.sensitivity * 0.76 + 2.6)],
      [845, mapY(cat.baseReturnRate * 100 + pPct * cat.sensitivity * 0.85 + 2.8)],
    ];

    const toPath = (pts: [number, number][]) =>
      pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');

    hwBasePath.setAttribute('d', toPath(baseForecastPoints));
    hwCurvePath.setAttribute('d', toPath(augForecastPoints));

    // Area between augForecastPoints (from t=0) and base baseline y=184
    const forecastOnly = augForecastPoints.slice(4);
    const areaD =
      `M ${forecastOnly[0][0]} 184 ` +
      forecastOnly.map(([x, y]) => `L ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ') +
      ` L ${forecastOnly[forecastOnly.length - 1][0]} 184 Z`;
    rarAreaPath.setAttribute('d', areaD);
  };

  slider.addEventListener('input', updateSimulator);
  el.querySelectorAll<HTMLButtonElement>('.s5-cat-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      el.querySelectorAll('.s5-cat-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      currentCat = (btn.dataset.cat as CategoryPreset['key']) ?? 'fashion';
      updateSimulator();
    });
  });

  updateSimulator();

  return {
    element: el,
    enter: () => {
      gsap.fromTo(el.querySelector('[data-anim="title"]'), { y: 32, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out' });
      gsap.fromTo(el.querySelectorAll('[data-anim="stagger"]'), { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, stagger: 0.08, ease: 'power2.out' });
      updateSimulator();
    },
  };
}
