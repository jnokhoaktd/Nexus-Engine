import gsap from 'gsap';
import { SlideController } from './slide01';
import { tex } from '../utils/math';

interface NodeSpec {
  id: string;
  stream: string;
  title: string;
  metrics: string[];
  detail: string;
}

const NODE_SPECS: Record<string, NodeSpec> = {
  raw: {
    id: 'raw',
    stream: 'LUỒNG A • INPUT NGÔN NGỮ',
    title: 'Bình luận tiếng Việt thô (Shopee / TikTok Shop)',
    metrics: ['5.000 – 10.000 reviews', 'Đa ngành: Thời trang, Mỹ phẩm, Phụ kiện ĐT', 'Chứa teencode, viết tắt, cảm xúc ẩn'],
    detail: 'Thu thập trực tiếp từ dữ liệu công khai có chọn lọc, giữ nguyên văn phong bình luận thực tế của người mua Việt Nam.',
  },
  rag: {
    id: 'rag',
    stream: 'LUỒNG A • CHUẨN HÓA ĐỘNG',
    title: 'Chuẩn hóa tiếng lóng / Teencode + RAG Từ điển',
    metrics: ['Từ điển teencode TMĐT động', 'Truy xuất ngữ cảnh ngành (RAG)', 'Giảm nhiễu token trước khi vào ABSA'],
    detail: 'Giải mã viết tắt ("ko", "okela", "sz", "móp", "auth") theo ngữ cảnh từng ngành hàng mà không làm mất sắc thái phàn nàn.',
  },
  absa: {
    id: 'absa',
    stream: 'LUỒNG A • SUY LUẬN CỤC BỘ 4-BIT',
    title: 'Mô hình ABSA 4-bit cục bộ (LoRA Fine-tuned)',
    metrics: ['Huấn luyện đám mây (LoRA)', 'Suy luận 4-bit tại máy SMEs', 'Sai lệch < 2% Macro F1'],
    detail: 'Đánh giá cảm xúc độc lập trên 4 khía cạnh: Chất liệu, Kích cỡ, Đóng gói và Hậu mãi; tuyệt đối không đẩy dữ liệu nhạy cảm lên API ngoài.',
  },
  prob: {
    id: 'prob',
    stream: 'BIẾN CẦU NỐI • SIGNAL BRIDGE',
    title: 'Xác suất phàn nàn khía cạnh p_{i,k,t}',
    metrics: ['4 chiều: k = 1..4', 'Chuẩn hóa theo cửa sổ thời gian t', 'Đầu vào định lượng trực tiếp cho Luồng B'],
    detail: 'Biến đổi văn bản phi cấu trúc thành véc-tơ xác suất rủi ro khía cạnh p_{i,k,t} sạch, minh bạch và kiểm định được.',
  },
  firewall: {
    id: 'firewall',
    stream: 'LUỒNG B • LÕI TOÁN HỌC ĐỘC LẬP',
    title: 'Engine Toán học Python Thuần túy (Tường lửa LLM)',
    metrics: ['Zero LLM Arithmetic Hallucination', 'Chạy 100% SciPy / NumPy / Statsmodels', 'Tái lập (deterministic) tuyệt đối'],
    detail: 'Tường lửa kiến trúc ngăn LLM chạm vào phép tính tài chính. Mọi chỉ số Z-Score, CM_i, Holt-Winters, RaR và CLV đều chạy bằng công thức xác định.',
  },
  outputs: {
    id: 'outputs',
    stream: 'LUỒNG B • ĐẦU RA RA QUYẾT ĐỊNH',
    title: 'Hệ chỉ số định lượng Z_{i,t}, CM_i, RaR, CLV_j',
    metrics: ['Cảnh báo sớm 7–30 ngày', 'Phân bổ ngân sách VIP & tồn kho', 'Audit trail phục vụ kiểm định HUB'],
    detail: 'Xuất đồng bộ bảng điều khiển định giá động, quản trị danh mục SKU và danh sách khách hàng cần giữ chân.',
  },
};

export function createSlide04(): SlideController {
  const el = document.createElement('section');
  el.className = 'slide';
  el.dataset.slide = '3';

  el.innerHTML = `
    <div class="slide-header">
      <div class="slide-header-left">
        <span class="slide-eyebrow">04 / KIẾN TRÚC HỆ THỐNG &amp; TÍNH TOÁN LAI (HYBRID COMPUTE)</span>
        <div class="slide-title-mask">
          <h2 class="slide-title" data-anim="title">Tách bạch LLM khỏi lõi toán học: Tường lửa chống ảo giác số học</h2>
        </div>
      </div>
      <div class="slide-header-meta">Cloud Train • Local 4-bit Inference</div>
    </div>

    <div class="slide-body">
      <div class="s4-layout">
        <div class="s4-toolbar" data-anim="stagger">
          <div style="display:flex; align-items:center; gap:14px;">
            <span class="badge badge-cobalt">Mô phỏng luồng gói tin trực tiếp</span>
            <span class="body-text">Click vào từng node trong sơ đồ để xem thông số kỹ thuật</span>
          </div>
          <button id="s4-speed-btn" class="slide-btn">⚡ Tăng tốc mô phỏng luồng dữ liệu (1x)</button>
        </div>

        <div class="s4-middle" data-anim="stagger">
          <!-- Interactive Dual-Stream Bezier SVG Diagram -->
          <div class="ed-card" style="padding:12px 16px; display:flex; align-items:center; justify-content:center; height:100%; min-height:0;">
            <svg id="s4-arch-svg" viewBox="0 0 1160 470" style="width:100%; height:100%; max-height:430px;">
              <!-- Stream Containers -->
              <rect x="14" y="14" width="1132" height="198" rx="8" fill="var(--cobalt-soft)" stroke="var(--cobalt-mid)" stroke-width="1.5"/>
              <text x="32" y="46" fill="var(--cobalt)" font-family="JetBrains Mono" font-size="20" font-weight="700">LUỒNG A: XỬ LÝ NGÔN NGỮ ABSA CỤC BỘ 4-BIT (BẢO MẬT DỮ LIỆU)</text>

              <rect x="14" y="238" width="1132" height="218" rx="8" fill="var(--emerald-soft)" stroke="var(--emerald-mid)" stroke-width="1.5"/>
              <text x="32" y="270" fill="var(--emerald)" font-family="JetBrains Mono" font-size="20" font-weight="700">LUỒNG B: LÕI TOÁN HỌC PYTHON THUẦN TÚY (TƯỜNG LỬA CHỐNG ẢO GIÁC LLM)</text>

              <!-- Bezier Paths -->
              <path id="s4-path-a1" d="M 255 128 C 285 128, 290 128, 318 128" fill="none" stroke="var(--cobalt)" stroke-width="3"/>
              <path id="s4-path-a2" d="M 555 128 C 585 128, 590 128, 618 128" fill="none" stroke="var(--cobalt)" stroke-width="3"/>
              <path id="s4-path-a3" d="M 855 128 C 885 128, 890 128, 918 128" fill="none" stroke="var(--cobalt)" stroke-width="3"/>

              <!-- Bridge from Stream A p_{i,k,t} down to Stream B Math Engine -->
              <path id="s4-path-bridge" d="M 1025 178 C 1025 225, 620 205, 620 296" fill="none" stroke="var(--vermilion)" stroke-width="3.5" stroke-dasharray="7 5"/>

              <!-- Stream B paths -->
              <path id="s4-path-b1" d="M 320 356 C 375 356, 405 356, 455 356" fill="none" stroke="var(--emerald)" stroke-width="3"/>
              <path id="s4-path-b2" d="M 790 356 C 825 356, 845 356, 880 356" fill="none" stroke="var(--emerald)" stroke-width="3"/>

              <!-- Stream A Nodes -->
              <g class="s4-node" data-node="raw" style="cursor:pointer;">
                <rect x="34" y="76" width="220" height="102" rx="6" fill="var(--bg-surface)" stroke="var(--cobalt)" stroke-width="2.5"/>
                <text x="144" y="114" text-anchor="middle" fill="var(--ink-primary)" font-family="Be Vietnam Pro" font-size="20" font-weight="700">Bình luận VN thô</text>
                <text x="144" y="146" text-anchor="middle" fill="var(--ink-secondary)" font-family="JetBrains Mono" font-size="20">Shopee • TikTok</text>
              </g>

              <g class="s4-node" data-node="rag" style="cursor:pointer;">
                <rect x="318" y="76" width="236" height="102" rx="6" fill="var(--bg-surface)" stroke="var(--cobalt)" stroke-width="2.5"/>
                <text x="436" y="114" text-anchor="middle" fill="var(--ink-primary)" font-family="Be Vietnam Pro" font-size="20" font-weight="700">Teencode + RAG</text>
                <text x="436" y="146" text-anchor="middle" fill="var(--ink-secondary)" font-family="JetBrains Mono" font-size="20">Chuẩn hóa ngữ cảnh</text>
              </g>

              <g class="s4-node" data-node="absa" style="cursor:pointer;">
                <rect x="618" y="76" width="236" height="102" rx="6" fill="var(--bg-surface)" stroke="var(--cobalt)" stroke-width="2.5"/>
                <text x="736" y="114" text-anchor="middle" fill="var(--ink-primary)" font-family="Be Vietnam Pro" font-size="20" font-weight="700">ABSA 4-bit cục bộ</text>
                <text x="736" y="146" text-anchor="middle" fill="var(--ink-secondary)" font-family="JetBrains Mono" font-size="20">LoRA • 4 khía cạnh</text>
              </g>

              <g class="s4-node" data-node="prob" style="cursor:pointer;">
                <rect x="918" y="76" width="212" height="102" rx="6" fill="var(--bg-surface)" stroke="var(--vermilion)" stroke-width="2.5"/>
                <text x="1024" y="114" text-anchor="middle" fill="var(--vermilion)" font-family="JetBrains Mono" font-size="22" font-weight="700">p_{i,k,t}</text>
                <text x="1024" y="146" text-anchor="middle" fill="var(--ink-secondary)" font-family="Be Vietnam Pro" font-size="20">Xác suất phàn nàn</text>
              </g>

              <!-- Stream B Nodes -->
              <g class="s4-node" data-node="raw" style="cursor:pointer;">
                <rect x="34" y="302" width="286" height="110" rx="6" fill="var(--bg-surface)" stroke="var(--emerald)" stroke-width="2.5"/>
                <text x="177" y="344" text-anchor="middle" fill="var(--ink-primary)" font-family="Be Vietnam Pro" font-size="20" font-weight="700">Dữ liệu giao dịch SKU</text>
                <text x="177" y="378" text-anchor="middle" fill="var(--ink-secondary)" font-family="JetBrains Mono" font-size="20">Giá, Chi phí, RFM</text>
              </g>

              <g class="s4-node" data-node="firewall" style="cursor:pointer;">
                <rect x="455" y="294" width="335" height="126" rx="6" fill="var(--bg-surface)" stroke="var(--vermilion)" stroke-width="3"/>
                <text x="622" y="334" text-anchor="middle" fill="var(--vermilion)" font-family="JetBrains Mono" font-size="20" font-weight="700">TƯỜNG LỬA CHỐNG ẢO GIÁC</text>
                <text x="622" y="366" text-anchor="middle" fill="var(--ink-primary)" font-family="Be Vietnam Pro" font-size="21" font-weight="700">Engine Toán học Python</text>
                <text x="622" y="396" text-anchor="middle" fill="var(--ink-secondary)" font-family="JetBrains Mono" font-size="20">Deterministic Quant Core</text>
              </g>

              <g class="s4-node" data-node="outputs" style="cursor:pointer;">
                <rect x="880" y="302" width="250" height="110" rx="6" fill="var(--bg-surface)" stroke="var(--emerald)" stroke-width="2.5"/>
                <text x="1005" y="342" text-anchor="middle" fill="var(--emerald)" font-family="JetBrains Mono" font-size="20" font-weight="700">Z, CM_i, RaR, CLV</text>
                <text x="1005" y="376" text-anchor="middle" fill="var(--ink-secondary)" font-family="Be Vietnam Pro" font-size="20">Ra quyết định SMEs</text>
              </g>

              <!-- Animated Data Packets -->
              <circle class="s4-pkt" data-path="s4-path-a1" r="7" fill="var(--cobalt)"/>
              <circle class="s4-pkt" data-path="s4-path-a2" r="7" fill="var(--cobalt)"/>
              <circle class="s4-pkt" data-path="s4-path-a3" r="7" fill="var(--vermilion)"/>
              <circle class="s4-pkt" data-path="s4-path-bridge" r="8" fill="var(--vermilion)"/>
              <circle class="s4-pkt" data-path="s4-path-b1" r="7" fill="var(--emerald)"/>
              <circle class="s4-pkt" data-path="s4-path-b2" r="8" fill="var(--emerald)"/>
            </svg>
          </div>

          <!-- Technical Inspector Panel -->
          <div id="s4-inspector" class="ed-card ed-card--top-vermilion" style="display:flex; flex-direction:column; justify-content:space-between; gap:8px; padding:16px 20px; height:100%; min-height:0;">
            <div>
              <span id="s4-spec-stream" class="badge badge-vermilion" style="margin-bottom:8px;">LUỒNG B • LÕI TOÁN HỌC ĐỘC LẬP</span>
              <h3 id="s4-spec-title" class="card-title" style="margin-bottom:6px;">Engine Toán học Python Thuần túy (Tường lửa LLM)</h3>
              <p id="s4-spec-detail" class="body-text" style="margin-bottom:10px; line-height:1.38;">
                Tường lửa kiến trúc ngăn LLM chạm vào phép tính tài chính. Mọi chỉ số Z-Score, CM_i, Holt-Winters, RaR và CLV đều chạy bằng công thức xác định.
              </p>
              <div id="s4-spec-metrics" style="display:flex; flex-direction:column; gap:6px;">
                <div class="formula-box" style="font-size:20px; padding:8px 12px; border-left-color:var(--vermilion);">Zero LLM Arithmetic Hallucination</div>
                <div class="formula-box" style="font-size:20px; padding:8px 12px;">Chạy 100% SciPy / NumPy / Statsmodels</div>
                <div class="formula-box" style="font-size:20px; padding:8px 12px;">Tái lập (deterministic) tuyệt đối</div>
              </div>
            </div>
            <div style="font-family:var(--font-mono); font-size:20px; color:var(--ink-muted);">
              Biến cầu nối: ${tex('p_{i,k,t} \\in [0, 1]')}
            </div>
          </div>
        </div>

        <!-- 3 Architecture Highlights -->
        <div class="s4-highlights" data-anim="stagger">
          <div class="ed-card ed-card--left-cobalt" style="padding:14px 18px;">
            <div class="card-title" style="margin-bottom:4px;">1. Huấn luyện đám mây – Suy luận cục bộ 4-bit</div>
            <p class="body-text">Bảo mật tuyệt đối dữ liệu doanh thu, biên lợi nhuận và danh sách khách hàng nội bộ của SMEs.</p>
          </div>
          <div class="ed-card ed-card--left-vermilion" style="padding:14px 18px;">
            <div class="card-title" style="margin-bottom:4px;">2. Tách bạch thuật toán toán học khỏi LLM</div>
            <p class="body-text">Triệt tiêu hoàn toàn sai lệch suy diễn số học; LLM chỉ đóng vai trò trích xuất tín hiệu ngữ nghĩa.</p>
          </div>
          <div class="ed-card ed-card--left-emerald" style="padding:14px 18px;">
            <div class="card-title" style="margin-bottom:4px;">3. Mô-đun ABSA (LoRA + RAG) 4 khía cạnh</div>
            <p class="body-text">Chuẩn hóa tiếng lóng/teencode động trên 4 khía cạnh: <em>chất liệu, kích cỡ, đóng gói, hậu mãi</em>.</p>
          </div>
        </div>
      </div>
    </div>

    <div class="slide-footer">
      <span>NEXUS ENGINE • KIẾN TRÚC HYBRID COMPUTE</span>
      <span>04 / 08</span>
    </div>
  `;

  let fastMode = false;
  let packetTweens: gsap.core.Tween[] = [];

  const runPackets = () => {
    packetTweens.forEach((t) => t.kill());
    packetTweens = [];

    const dur = fastMode ? 0.55 : 1.55;
    el.querySelectorAll<SVGCircleElement>('.s4-pkt').forEach((pkt, idx) => {
      const pathId = pkt.dataset.path ?? '';
      const pathEl = el.querySelector<SVGPathElement>(`#${pathId}`);
      if (!pathEl) return;
      const total = pathEl.getTotalLength();
      const state = { prog: 0 };

      const tw = gsap.to(state, {
        prog: 1,
        duration: dur,
        repeat: -1,
        delay: (idx % 3) * (dur * 0.25),
        ease: 'none',
        onUpdate: () => {
          const pt = pathEl.getPointAtLength(state.prog * total);
          pkt.setAttribute('cx', pt.x.toFixed(1));
          pkt.setAttribute('cy', pt.y.toFixed(1));
        },
      });
      packetTweens.push(tw);
    });
  };

  const speedBtn = el.querySelector<HTMLButtonElement>('#s4-speed-btn');
  speedBtn?.addEventListener('click', () => {
    fastMode = !fastMode;
    speedBtn.classList.toggle('is-active', fastMode);
    speedBtn.textContent = fastMode
      ? '⚡ Đang mô phỏng tốc độ cao (3x)'
      : '⚡ Tăng tốc mô phỏng luồng dữ liệu (1x)';
    runPackets();
  });

  const nodes = el.querySelectorAll<SVGGElement>('.s4-node');
  nodes.forEach((node) => {
    node.addEventListener('click', () => {
      const key = node.dataset.node ?? 'firewall';
      const spec = NODE_SPECS[key];
      if (!spec) return;
      const streamEl = el.querySelector('#s4-spec-stream');
      const titleEl = el.querySelector('#s4-spec-title');
      const detailEl = el.querySelector('#s4-spec-detail');
      const metricsEl = el.querySelector('#s4-spec-metrics');
      if (streamEl) streamEl.textContent = spec.stream;
      if (titleEl) titleEl.textContent = spec.title;
      if (detailEl) detailEl.textContent = spec.detail;
      if (metricsEl) {
        metricsEl.innerHTML = spec.metrics
          .map((m) => `<div class="formula-box" style="font-size:20px; padding:8px 12px;">${m}</div>`)
          .join('');
      }
      gsap.fromTo('#s4-inspector', { scale: 0.985 }, { scale: 1, duration: 0.25, ease: 'power2.out' });
    });
  });

  return {
    element: el,
    enter: () => {
      gsap.fromTo(el.querySelector('[data-anim="title"]'), { y: 32, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out' });
      gsap.fromTo(el.querySelectorAll('[data-anim="stagger"]'), { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, stagger: 0.08, ease: 'power2.out' });
      runPackets();
    },
    leave: () => {
      packetTweens.forEach((t) => t.kill());
    },
  };
}
