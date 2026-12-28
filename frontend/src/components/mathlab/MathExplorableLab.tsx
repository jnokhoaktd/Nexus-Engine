import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import {
  AlertTriangle,
  Eye,
  EyeOff,
  Layers,
  Lock,
  Pause,
  Play,
  Presentation,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  StepBack,
  StepForward,
} from 'lucide-react';
import { useNexusStore } from '../../store/useNexusStore';
import { runAbsaSensor } from '../../services/api';
import { formatPct, formatSigned, formatVnd, formatVndCompact } from '../../utils/format';
import { FormulaEvolutionBanner } from '../ui/FormulaEvolutionBanner';

/* -------------------------------------------------------------------------- */
/* KaTeX Display & Inline Renderers                                           */
/* -------------------------------------------------------------------------- */
function LatexDisplay({ formula }: { formula: string }) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(formula, { displayMode: true, throwOnError: false });
    } catch {
      return formula;
    }
  }, [formula]);
  return <div className="overflow-x-auto py-1.5 text-sm" dangerouslySetInnerHTML={{ __html: html }} />;
}

function LatexInline({ formula }: { formula: string }) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(formula, { displayMode: false, throwOnError: false });
    } catch {
      return formula;
    }
  }, [formula]);
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}

/* -------------------------------------------------------------------------- */
/* Bret Victor-style Inline Scrubbable Number (Layer 2 Direct Manipulation)   */
/* -------------------------------------------------------------------------- */
function ScrubbableNumber({
  value,
  min,
  max,
  step = 0.5,
  unit = '%',
  locked = false,
  symbolKey,
  onHoverSymbol,
  onChange,
  label,
}: {
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  locked?: boolean;
  symbolKey?: string;
  onHoverSymbol?: (s: string | null) => void;
  onChange: (v: number) => void;
  label?: string;
}) {
  const dragRef = useRef<{ x: number; startVal: number } | null>(null);

  if (locked) {
    return (
      <span className="inline-flex items-center px-1.5 py-0.5 mx-0.5 rounded bg-white/5 border border-white/10 font-mono font-semibold text-xs text-[#EBD5AB] tabular-nums">
        {value}
        {unit}
      </span>
    );
  }

  const onPointerDown = (e: React.PointerEvent<HTMLSpanElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { x: e.clientX, startVal: value };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLSpanElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.x;
    const stepsMoved = Math.round(dx / 5);
    const raw = dragRef.current.startVal + stepsMoved * step;
    const clamped = Math.max(min, Math.min(max, Number(raw.toFixed(2))));
    onChange(clamped);
  };

  const onPointerUp = (e: React.PointerEvent<HTMLSpanElement>) => {
    dragRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  return (
    <span
      onMouseEnter={() => symbolKey && onHoverSymbol?.(symbolKey)}
      onMouseLeave={() => symbolKey && onHoverSymbol?.(null)}
      className="inline-flex items-center gap-0.5 mx-1 align-baseline"
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(min, Number((value - step).toFixed(2))))}
        className="w-4 h-4 rounded bg-white/5 hover:bg-[#C9A96E]/25 border border-white/10 text-[10px] font-mono text-slate-300 flex items-center justify-center leading-none"
        title={`Giảm ${label || ''}`}
      >
        −
      </button>
      <span
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        title={label ? `${label} — Giữ chuột kéo trái/phải để thay đổi trực tiếp` : 'Kéo trái/phải để thay đổi'}
        className="cursor-ew-resize select-none px-2 py-0.5 rounded-md bg-gradient-to-b from-[#C9A96E]/25 to-[#C9A96E]/10 border border-[#C9A96E]/70 text-[#F5F0E6] font-mono font-bold text-xs tabular-nums shadow-sm hover:border-[#EBD5AB] transition-colors"
      >
        ↔ {value}
        {unit}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, Number((value + step).toFixed(2))))}
        className="w-4 h-4 rounded bg-white/5 hover:bg-[#C9A96E]/25 border border-white/10 text-[10px] font-mono text-slate-300 flex items-center justify-center leading-none"
        title={`Tăng ${label || ''}`}
      >
        +
      </button>
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* Interactive Bidirectional Symbol Token Chip (Layer 3)                      */
/* -------------------------------------------------------------------------- */
function FormulaTokenChip({
  symKey,
  latex,
  label,
  colorHex,
  hoveredSymbol,
  onHover,
}: {
  symKey: string;
  latex: string;
  label: string;
  colorHex: string;
  hoveredSymbol: string | null;
  onHover: (s: string | null) => void;
}) {
  const active = hoveredSymbol === symKey;
  return (
    <button
      type="button"
      onMouseEnter={() => onHover(symKey)}
      onMouseLeave={() => onHover(null)}
      className={`px-2.5 py-1.5 rounded-lg border text-xs flex items-center gap-2 transition-all ${
        active
          ? 'bg-[#1a1f2b] text-white shadow-md scale-[1.02]'
          : 'bg-[#0d1016] border-white/10 text-slate-300 hover:border-white/25'
      }`}
      style={active ? { borderColor: colorHex, boxShadow: `0 0 0 1px ${colorHex}55` } : undefined}
    >
      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: colorHex }} />
      <span className="font-semibold text-white">
        <LatexInline formula={latex} />
      </span>
      <span className="text-[11px] text-slate-400">{label}</span>
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/* Deterministic 64-Bit Avalanche Hash Helper (Law 91/2025/QH15 Demo)         */
/* -------------------------------------------------------------------------- */
function compute64BitAvalanche(input: string): number[] {
  let h1 = 0x811c9dc5;
  let h2 = 0xc9a96e3b;
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + (h1 >>> 3);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 0x85ebca6b);
  h2 = Math.imul(h2 ^ (h2 >>> 13), 0xc2b2ae35);
  const bits: number[] = [];
  for (let b = 0; b < 32; b++) bits.push((h1 >>> b) & 1);
  for (let b = 0; b < 32; b++) bits.push((h2 >>> b) & 1);
  return bits;
}

function pseudoSha256Hex(salt: string, raw: string): string {
  const bits = compute64BitAvalanche(`${salt}::${raw}`);
  let hex = '';
  for (let i = 0; i < 64; i += 4) {
    const nib = (bits[i] << 3) | (bits[i + 1] << 2) | (bits[i + 2] << 1) | bits[i + 3];
    hex += nib.toString(16);
  }
  return `sha256_${hex}`;
}

function cubicSankeyRibbon(
  x0: number,
  y0Top: number,
  y0Bot: number,
  x1: number,
  y1Top: number,
  y1Bot: number
): string {
  const mx = (x0 + x1) / 2;
  return [
    `M ${x0} ${y0Top}`,
    `C ${mx} ${y0Top}, ${mx} ${y1Top}, ${x1} ${y1Top}`,
    `L ${x1} ${y1Bot}`,
    `C ${mx} ${y1Bot}, ${mx} ${y0Bot}, ${x0} ${y0Bot}`,
    'Z',
  ].join(' ');
}

const LESSONS = [
  {
    id: 1,
    code: '01 • CMᵢ',
    title: 'Biên Đóng Góp & Điểm Hòa Vốn',
    metaphor: 'Ống Dòng Tiền Sankey',
    councilCue:
      'Bài 1/5 — Giải phẫu dòng tiền thực trên từng đơn hàng: chỉ ra cách phí sàn 2026 và chi phí logistics hoàn hàng E[r]·C_ret âm thầm ăn mòn lợi nhuận nếu kế toán truyền thống bỏ sót.',
  },
  {
    id: 2,
    code: '02 • Zᵢ,ₜ',
    title: 'Định Vị Giá–Chất Lượng Ngành',
    metaphor: 'Thước Đo Đám Đông (N_c ≥ 10)',
    councilCue:
      'Bài 2/5 — Chuẩn hóa Z-Score hai chiều Giá & Chất lượng: đưa mọi sản phẩm rẻ hay đắt về cùng mặt bằng độ lệch chuẩn σ trong đúng tập đối thủ cùng ngành (bắt buộc N_c ≥ 10).',
  },
  {
    id: 3,
    code: '03 • RaR (H1)',
    title: 'Dự Báo Hoàn & Doanh Thu Rủi Ro',
    metaphor: 'Thủy Triều Mùa Vụ + Sóng Sớm ABSA',
    councilCue:
      'Bài 3/5 — Kiểm định Giả thuyết H1: kết hợp nền mùa vụ Holt-Winters với xung lệch phàn nàn Δp = p − p̄ từ cảm biến ABSA 4-bit (ràng buộc NNLS w_k ≥ 0) và quạt bất định Monte Carlo.',
  },
  {
    id: 4,
    code: '04 • CLVⱼ (H2)',
    title: 'Vòng Đời Khách Hàng Mở Rộng',
    metaphor: 'Hành Trình 12 Tháng vs. BG/NBD',
    councilCue:
      'Bài 4/5 — Kiểm định Giả thuyết H2: tích hợp RFM, độ nhạy giá và trải nghiệm khía cạnh vào xác suất sống sót ŝ giúp phát hiện sớm khách VIP sắp rời bỏ mà BG/NBD truyền thống bỏ lọt.',
  },
  {
    id: 5,
    code: '05 • 91/2025',
    title: 'Ẩn Danh SHA-256 & Chống Rò Rỉ',
    metaphor: 'Buồng Băm Bit + Bức Tường Tương Lai',
    councilCue:
      'Bài 5/5 — Tuân thủ Luật BVDLCN 91/2025/QH15 bằng băm Salted SHA-256 một chiều và huấn luyện Rolling-Origin Walk-Forward ngăn tuyệt đối rò rỉ dữ liệu tương lai (Diebold-Mariano p < 0.05).',
  },
];

const ASPECT_LABELS: Record<string, string> = {
  chat_lieu: 'Chất liệu',
  kich_co: 'Kích cỡ',
  dong_goi: 'Đóng gói',
  hau_mai: 'Hậu mãi',
};

const BASELINE_PII = 'Nguyễn Văn A | SĐT: 0901234567 | Email: nguyenvana@gmail.com';

export const MathExplorableLab: React.FC<{ onTriggerRefresh?: () => void }> = ({ onTriggerRefresh }) => {
  const overview = useNexusStore((s) => s.overview);
  const step = useNexusStore((s) => s.mathLabStep);
  const setStep = useNexusStore((s) => s.setMathLabStep);
  const playing = useNexusStore((s) => s.mathLabPlaying);
  const setPlaying = useNexusStore((s) => s.setMathLabPlaying);
  const hoveredSymbol = useNexusStore((s) => s.hoveredSymbol);
  const setHoveredSymbol = useNexusStore((s) => s.setHoveredSymbol);

  // 3-Layer Progressive Formalization: 1 = Đời thường, 2 = Kéo thử Trực tiếp, 3 = Công thức Toán học Chuẩn
  const [depthLayer, setDepthLayer] = useState<1 | 2 | 3>(2);
  const [breakItMode, setBreakItMode] = useState<boolean>(false);
  const [councilMode, setCouncilMode] = useState<boolean>(false);

  // Real SKU & Customer selection + interactive scrubbable parameters
  const [labSkuId, setLabSkuId] = useState<string>('');
  const [scrubPricePct, setScrubPricePct] = useState<number>(0);
  const [scrubFeePct, setScrubFeePct] = useState<number>(14);
  const [scrubRetPct, setScrubRetPct] = useState<number>(12);
  const [scrubQualDelta, setScrubQualDelta] = useState<number>(0);
  const [scrubDeltaPPct, setScrubDeltaPPct] = useState<number>(6);
  const [scrubDiscountPct, setScrubDiscountPct] = useState<number>(1.5);
  const [scrubCustComplaintPct, setScrubCustComplaintPct] = useState<number>(20);
  const [scrubCacVnd, setScrubCacVnd] = useState<number>(0);
  const [compareBgnbd, setCompareBgnbd] = useState<boolean>(true);
  const [selectedCustIdx, setSelectedCustIdx] = useState<number>(0);
  const [hoveredPeerId, setHoveredPeerId] = useState<string | null>(null);
  const [activeFoldIdx, setActiveFoldIdx] = useState<number>(2);
  const [activeHorizon, setActiveHorizon] = useState<7 | 14 | 30>(14);

  // Lesson 3 Live Vietnamese ABSA Sensor
  const [absaText, setAbsaText] = useState(
    'Áo hơi chật size M, vải mỏng và hộp bị móp méo ko có chống sốc ạ!'
  );
  const [absaLive, setAbsaLive] = useState<any>(null);
  const [absaBusy, setAbsaBusy] = useState(false);

  // Lesson 5 Live PII Avalanche String
  const [piiTestStr, setPiiTestStr] = useState(BASELINE_PII);

  const activeLesson = Math.min(5, Math.max(1, step));
  const activeMeta = LESSONS[activeLesson - 1];

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setStep(activeLesson >= 5 ? 1 : activeLesson + 1);
    }, 7500);
    return () => window.clearInterval(timer);
  }, [playing, activeLesson, setStep]);

  const baseSku = useMemo(() => {
    if (!overview?.skus?.length) return null;
    const focusId = overview.math_lab_trace.focus_sku_id;
    return overview.skus.find((s) => s.sku_id === (labSkuId || focusId)) || overview.skus[0];
  }, [overview, labSkuId]);

  useEffect(() => {
    if (!baseSku) return;
    setScrubFeePct(Number((baseSku.fee_rate_effective * 100).toFixed(1)));
    setScrubRetPct(Number((baseSku.adjusted_return_rate * 100).toFixed(1)));
    setScrubPricePct(0);
    setScrubQualDelta(0);
    setScrubDeltaPPct(Number(Math.max(0, baseSku.dominant_delta_p * 100).toFixed(1)));
  }, [baseSku?.sku_id]);

  const customerList = overview?.customers || [];
  const activeCustomer = customerList[Math.min(selectedCustIdx, Math.max(0, customerList.length - 1))];

  useEffect(() => {
    if (!activeCustomer) return;
    setScrubCustComplaintPct(Number((activeCustomer.complaint_rate * 100).toFixed(0)));
    setScrubCacVnd(activeCustomer.cac ?? 0);
  }, [activeCustomer?.customer_hash]);

  if (!overview || !baseSku) return null;

  const isLockedLayer1 = depthLayer === 1;
  const showFormula = depthLayer === 3;

  const catStat = overview.category_stats[baseSku.category] || {
    n_c: baseSku.category_n,
    mu_qual: baseSku.quality_score,
    sigma_qual: 0.4,
    mu_price: baseSku.price,
    sigma_price: baseSku.price * 0.2,
  };

  /* ------------------------------------------------------------------------ */
  /* EXACT REAL-TIME PYTHON PARITY COMPUTATIONS FOR ALL 5 LESSONS             */
  /* ------------------------------------------------------------------------ */
  // Lesson 1: Unit Economics (CM_i, P_BE, r_max)
  const fixedOrderFee = Math.max(0, Math.round(baseSku.fee_cost - baseSku.price * baseSku.fee_rate_effective));
  const simPrice1 = Math.max(1000, Math.round(baseSku.price * (1 + scrubPricePct / 100)));
  const simFeeRate1 = Math.min(0.65, Math.max(0, scrubFeePct / 100));
  const simFeeCost1 = simPrice1 * simFeeRate1 + fixedOrderFee;
  const actualRetCost1 = (scrubRetPct / 100) * baseSku.return_logistics_cost;
  const simRetCost1 = breakItMode ? 0 : actualRetCost1;
  const totalCost1 = baseSku.cogs + simFeeCost1 + baseSku.mkt_cost + simRetCost1;
  const simCm1 = simPrice1 - totalCost1;
  const trueCm1 = simPrice1 - (baseSku.cogs + simFeeCost1 + baseSku.mkt_cost + actualRetCost1);
  const simBreakEven1 =
    (baseSku.cogs + fixedOrderFee + baseSku.mkt_cost + simRetCost1) / Math.max(1 - simFeeRate1, 1e-6);
  const simRMax1 =
    baseSku.return_logistics_cost > 0
      ? Math.max(
          0,
          Math.min(1, (simPrice1 - baseSku.cogs - simFeeCost1 - baseSku.mkt_cost) / baseSku.return_logistics_cost)
        )
      : 1;

  // Lesson 2: Category Price-Quality Z-Score (Z_{i,t})
  const peerSkus = overview.skus.filter((s) => s.category === baseSku.category);
  const simPrice2 = Math.max(1000, Math.round(baseSku.price * (1 + scrubPricePct / 100)));
  const simQual2 = Math.max(1, Math.min(5, Number((baseSku.quality_score + scrubQualDelta).toFixed(2))));
  const zQual2 = (simQual2 - catStat.mu_qual) / Math.max(catStat.sigma_qual, 1e-6);
  const zPrice2 = (simPrice2 - catStat.mu_price) / Math.max(catStat.sigma_price, 1e-6);
  const zScore2 = zQual2 - zPrice2;
  const rawUnnormalizedScore = (simQual2 / 5) - (simPrice2 / 1000000); // Intentionally distorted metric when breakItMode ON

  // Lesson 3: Holt-Winters Seasonal Tide + NNLS w_k * delta_p + Monte Carlo Fan
  const wMap = overview.weights_nnls;
  const activeDomKey = (baseSku.dominant_complaint_aspect || 'chat_lieu') as keyof typeof ASPECT_LABELS;
  const wDom = Number(wMap[activeDomKey as keyof typeof wMap] ?? 0.25) || 0.25;
  const baselinePBar = 0.09; // Category normal baseline complaint rate
  const userDeltaP = scrubDeltaPPct / 100;
  // If breakItMode is ON, erroneously feed raw p = (p_bar + delta_p) instead of deviation delta_p!
  const appliedSignal = breakItMode ? baselinePBar + userDeltaP : userDeltaP;
  const otherLift = Object.entries(baseSku.delta_p)
    .filter(([k]) => k !== activeDomKey)
    .reduce((acc, [k, v]) => acc + (Number(wMap[k as keyof typeof wMap] ?? 0) || 0) * v, 0);
  const simLift3 = Math.max(0, wDom * appliedSignal + otherLift);
  const simRTilde3 = Math.max(0, Math.min(1, baseSku.expected_return_rate_hw + simLift3));
  const trueRTilde3 = Math.max(0, Math.min(1, baseSku.expected_return_rate_hw + Math.max(0, wDom * userDeltaP + otherLift)));
  const simRar30_3 = baseSku.daily_demand_hat * 30 * baseSku.price * simRTilde3;
  const trueRar30_3 = baseSku.daily_demand_hat * 30 * baseSku.price * trueRTilde3;

  // Lesson 4: Extended CLV_j(T) 12-Month Customer Journey vs BG/NBD + Gamma-Gamma
  const custFreq = activeCustomer?.frequency ?? 2;
  const custAvgPrice = activeCustomer?.avg_price ?? baseSku.price;
  const custRecency = activeCustomer?.recency_days ?? 18;
  const compRatio4 = scrubCustComplaintPct / 100;
  const discRate4 = scrubDiscountPct / 100;
  // Survival probability s_1 drops sharply when complaint rate rises (unless breakItMode ignores s_hat!)
  const simS1_4 = breakItMode
    ? 0.96
    : Math.max(0.08, Math.min(0.95, 0.86 + Math.min(0.08, custFreq * 0.02) - compRatio4 * 0.72 - custRecency * 0.0015));
  // BG/NBD ignores complaint aspect p_k completely (only sees historical RFM)
  const bgnbdAlive = Math.max(0.25, Math.min(0.94, 0.82 + Math.min(0.1, custFreq * 0.025) - custRecency * 0.002));
  const monthlyOrders4 = Math.max(0.3, Math.min(2.5, custFreq / 3.2));
  const unitMargin4 = custAvgPrice * 0.24;
  const nexusMonthlyBase = monthlyOrders4 * unitMargin4 * (breakItMode ? 1.0 : Math.max(0.2, 1 - 0.55 * compRatio4));
  const bgnbdMonthlyBase = monthlyOrders4 * unitMargin4 * 0.92;

  const journey12 = Array.from({ length: 12 }, (_, idx) => {
    const tau = idx + 1;
    const sTau = Math.pow(simS1_4, Math.pow(tau, 0.65));
    const bgDecay = bgnbdAlive * Math.pow(0.93, tau - 1);
    const df = Math.pow(1 + discRate4, tau);
    const pvNexus = (sTau * nexusMonthlyBase) / df;
    const pvBgnbd = (bgDecay * bgnbdMonthlyBase) / df;
    return { tau, sTau, bgDecay, pvNexus, pvBgnbd };
  });
  const grossClvNexus = journey12.reduce((a, m) => a + m.pvNexus, 0);
  const netClvNexus = grossClvNexus - scrubCacVnd;
  const netClvBgnbd = journey12.reduce((a, m) => a + m.pvBgnbd, 0) - scrubCacVnd;

  // Lesson 5: Salted SHA-256 Avalanche + Rolling-Origin Future Curtain
  const baselineBits = useMemo(() => compute64BitAvalanche(`nexus-law-91-2025-qh15::${BASELINE_PII}`), []);
  const liveBits = useMemo(() => compute64BitAvalanche(`nexus-law-91-2025-qh15::${piiTestStr}`), [piiTestStr]);
  const flippedBitCount = liveBits.reduce((acc, b, i) => acc + (b !== baselineBits[i] ? 1 : 0), 0);
  const liveSha256 = pseudoSha256Hex('nexus-law-91-2025-qh15', piiTestStr);

  const folds = overview.validation.walk_forward_folds;
  const activeFold = folds[Math.min(activeFoldIdx, Math.max(0, folds.length - 1))] || {
    fold: 1,
    train_start: 0,
    train_end: 84,
    test_start: 84,
    test_end: 98,
    date_cutoff: '2017-08-12',
  };
  const selectedRolling =
    overview.validation.rolling_origin.find((r) => r.horizon_days === activeHorizon) ||
    overview.validation.rolling_origin[0];

  /* ------------------------------------------------------------------------ */
  /* HANDLERS                                                                 */
  /* ------------------------------------------------------------------------ */
  const toggleCouncilDemo = () => {
    const next = !councilMode;
    setCouncilMode(next);
    setPlaying(next);
    if (next) {
      setStep(1);
      setDepthLayer(3);
      setBreakItMode(false);
    }
  };

  const resetAllScrubbers = () => {
    setBreakItMode(false);
    setScrubPricePct(0);
    setScrubQualDelta(0);
    setScrubFeePct(Number((baseSku.fee_rate_effective * 100).toFixed(1)));
    setScrubRetPct(Number((baseSku.adjusted_return_rate * 100).toFixed(1)));
    setScrubDeltaPPct(Number(Math.max(0, baseSku.dominant_delta_p * 100).toFixed(1)));
    setScrubDiscountPct(1.5);
    setScrubCustComplaintPct(activeCustomer ? Number((activeCustomer.complaint_rate * 100).toFixed(0)) : 20);
    setScrubCacVnd(activeCustomer?.cac ?? 0);
    setPiiTestStr(BASELINE_PII);
  };

  const handleScanAbsa = async () => {
    setAbsaBusy(true);
    try {
      const res = await runAbsaSensor(absaText, 2);
      setAbsaLive(res);
      const probs = Object.values(res.aspects || {}).map((a: any) => Number(a.complaint_prob || 0));
      const maxProb = Math.max(...probs, 0.1);
      setScrubDeltaPPct(Number(Math.max(0, (maxProb - baselinePBar) * 35).toFixed(1)));
    } finally {
      setAbsaBusy(false);
    }
  };

  const isHighlighted = (sym: string) => hoveredSymbol === sym;

  return (
    <div className="pointer-events-auto max-w-6xl mx-auto space-y-4 pb-28">
      {/* Inline SVG Flow Animation Keyframes */}
      <style>{`
        @keyframes nexusStreamFlow {
          from { stroke-dashoffset: 36; }
          to { stroke-dashoffset: 0; }
        }
        .nexus-flow-dash {
          stroke-dasharray: 7 11;
          animation: nexusStreamFlow 1.35s linear infinite;
        }
      `}</style>

      {/* =================================================================== */}
      {/* MASTER CONTROL HEADER: 5 LESSONS + 3-LAYER FORMALIZATION + PITFALL  */}
      {/* =================================================================== */}
      <div className="obsidian-glass-strong rounded-2xl p-4 md:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-[0.15em] text-[#C9A96E] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              EXPLORABLE EXPLANATIONS STUDIO • TỪ ĐỜI THƯỜNG → KÉO THỬ TRỰC TIẾP → KÝ HIỆU CHUẨN
            </div>
            <h2 className="text-base md:text-xl font-bold text-white tracking-tight mt-0.5">
              Giải Phẫu Toán Học Định Lượng — 100% Số Liệu Thực ({overview.dataset.row_count.toLocaleString()} Đơn •{' '}
              {overview.skus.length} SKU)
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Chọn SKU thực để giải phẫu"
              value={baseSku.sku_id}
              onChange={(e) => setLabSkuId(e.target.value)}
              className="rounded-lg bg-[#0b0e14] border border-[#C9A96E]/40 px-2.5 py-1.5 text-xs font-mono text-[#EBD5AB] max-w-[235px]"
            >
              {overview.skus.slice(0, 36).map((s) => (
                <option key={s.sku_id} value={s.sku_id}>
                  {s.sku_id} • {s.category} ({formatVndCompact(s.price)})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={toggleCouncilDemo}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-all ${
                councilMode
                  ? 'bg-[#2EBD85]/20 border-[#2EBD85] text-[#2EBD85]'
                  : 'exec-btn-brass text-[#F5F0E6]'
              }`}
            >
              <Presentation className="w-3.5 h-3.5" />
              {councilMode ? 'Đang Trình diễn Hội đồng' : 'Chế độ Trình diễn Hội đồng'}
            </button>

            <div className="flex items-center gap-0.5 bg-[#0b0e14] border border-white/10 rounded-lg p-0.5">
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setStep(activeLesson <= 1 ? 5 : activeLesson - 1);
                }}
                className="p-1.5 rounded hover:bg-white/10 text-slate-300"
                title="Bài trước"
              >
                <StepBack className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setPlaying(!playing)}
                className="px-2.5 py-1 rounded text-[11px] font-mono text-[#EBD5AB] hover:bg-white/10 flex items-center gap-1"
              >
                {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                {playing ? 'Tạm dừng' : 'Tự chạy'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setStep(activeLesson >= 5 ? 1 : activeLesson + 1);
                }}
                className="p-1.5 rounded hover:bg-white/10 text-slate-300"
                title="Bài tiếp theo"
              >
                <StepForward className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={resetAllScrubbers}
                className="p-1.5 rounded hover:bg-white/10 text-slate-400 hover:text-white"
                title="Khôi phục thông số thực gốc"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Guided Council Narration Banner */}
        <AnimatePresence>
          {councilMode && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="p-3 rounded-xl bg-gradient-to-r from-[#C9A96E]/15 via-[#131720] to-[#2EBD85]/10 border border-[#C9A96E]/45 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 text-[#F5F0E6]">
                  <span className="px-2 py-0.5 rounded bg-[#C9A96E]/25 border border-[#C9A96E]/60 font-mono text-[10px] text-[#EBD5AB] shrink-0">
                    THUYẾT MINH HỘI ĐỒNG
                  </span>
                  <span>{activeMeta.councilCue}</span>
                </div>
                <span className="font-mono text-[11px] text-[#C9A96E] shrink-0">
                  {activeLesson}/5 • Tự động chuyển
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 5 BESPOKE LESSON TABS WITH SPRING INDICATOR */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
          {LESSONS.map((l) => {
            const active = activeLesson === l.id;
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setCouncilMode(false);
                  setStep(l.id);
                }}
                className={`relative text-left px-3 py-2.5 rounded-xl border transition-colors ${
                  active
                    ? 'bg-[#161b24] border-[#C9A96E]/75 text-white'
                    : 'bg-[#0c0f15]/90 border-white/10 text-slate-400 hover:text-slate-200 hover:border-white/25'
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="activeMathLessonGlow"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-xl border border-[#C9A96E] pointer-events-none"
                    style={{ boxShadow: 'inset 0 1px 0 0 rgba(201,169,110,0.35)' }}
                  />
                )}
                <div className="text-[11px] font-mono font-bold text-[#C9A96E]">{l.code}</div>
                <div className="text-xs font-semibold text-slate-100 truncate mt-0.5">{l.title}</div>
                <div className="text-[10px] font-mono text-slate-400 truncate">{l.metaphor}</div>
              </button>
            );
          })}
        </div>

        {/* 3-LAYER PROGRESSIVE FORMALIZATION BAR + "THỬ LÀM SAI ĐỂ HIỂU ĐÚNG" */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-white/10">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1 mr-1">
              <Layers className="w-3.5 h-3.5 text-[#C9A96E]" /> ĐỘ SÂU GIẢI PHẪU:
            </span>
            {(
              [
                [1, 'Tầng 1 — Đời thường (VNĐ)'],
                [2, 'Tầng 2 — Kéo thử Trực tiếp'],
                [3, 'Tầng 3 — Công thức Toán học Chuẩn'],
              ] as const
            ).map(([lv, label]) => (
              <button
                key={lv}
                type="button"
                onClick={() => setDepthLayer(lv)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${
                  depthLayer === lv
                    ? 'exec-pill-active font-semibold'
                    : 'bg-[#0d1016] border-white/10 text-slate-400 hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setBreakItMode(!breakItMode)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-all ${
                breakItMode
                  ? 'bg-[#E05252]/20 border-[#E05252] text-rose-100 pulse-coral'
                  : 'bg-[#12161f] border-white/15 text-slate-200 hover:border-[#E05252]/60'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5 text-[#E05252]" />
              {breakItMode ? 'ĐANG BẬT: Thử Làm Sai Để Hiểu Đúng' : 'Thử Làm Sai Để Hiểu Đúng'}
            </button>

            <button
              type="button"
              onClick={() => setDepthLayer(showFormula ? 2 : 3)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border bg-[#12161f] border-[#C9A96E]/40 text-[#EBD5AB] hover:border-[#C9A96E]"
            >
              {showFormula ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {showFormula ? 'Ẩn công thức toán học' : 'Hiện công thức toán học'}
            </button>
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* LESSON STAGE (ANIMATED TRANSITION ACROSS 5 BESPOKE METAPHORS)       */}
      {/* =================================================================== */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeLesson}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.24, ease: 'easeOut' }}
          className="obsidian-glass rounded-2xl p-5 space-y-5"
        >
          {/* =============================================================== */}
          {/* LESSON 1: UNIT ECONOMICS (CM_i) — ANIMATED SANKEY MONEY FLOW    */}
          {/* =============================================================== */}
          {activeLesson === 1 && (
            <>
              <div className="grid lg:grid-cols-12 gap-5 items-start">
                {/* Left Story + Inline Scrubbable Prose */}
                <div className="lg:col-span-5 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#C9A96E]">
                      {isLockedLayer1 ? 'TẦNG 1 — CÂU CHUYỆN ĐỜI THƯỜNG' : 'TẦNG 1 & 2 — KÉO SỐ TRỰC TIẾP TRONG CÂU'}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-slate-300">
                      SKU: {baseSku.sku_id}
                    </span>
                  </div>

                  <p className="text-sm text-slate-200 leading-relaxed">
                    Mỗi khi khách bấm mua <strong className="text-white">{baseSku.sku_id}</strong>, shop thu về{' '}
                    <strong className="font-mono text-[#EBD5AB]">{formatVnd(simPrice1)}</strong>
                    <ScrubbableNumber
                      value={scrubPricePct}
                      min={-30}
                      max={35}
                      step={1}
                      unit="%"
                      locked={isLockedLayer1}
                      symbolKey="P_i"
                      onHoverSymbol={setHoveredSymbol}
                      onChange={setScrubPricePct}
                      label="Điều chỉnh Giá bán P_i"
                    />
                    . Nhưng dòng tiền lập tức tách thành 4 nhánh chi phí: tiền nhập hàng{' '}
                    <span className="font-mono text-slate-300">{formatVnd(baseSku.cogs)}</span>, phí sàn TMĐT 2026 ở mức
                    <ScrubbableNumber
                      value={scrubFeePct}
                      min={4}
                      max={36}
                      step={0.5}
                      unit="%"
                      locked={isLockedLayer1}
                      symbolKey="C_fee"
                      onHoverSymbol={setHoveredSymbol}
                      onChange={setScrubFeePct}
                      label="Phí sàn 2026"
                    />
                    , chi phí quảng cáo <span className="font-mono text-slate-300">{formatVnd(baseSku.mkt_cost)}</span>,
                    và tỷ lệ đơn bị hoàn trả
                    <ScrubbableNumber
                      value={scrubRetPct}
                      min={0}
                      max={48}
                      step={1}
                      unit="%"
                      locked={isLockedLayer1}
                      symbolKey="E_r"
                      onHoverSymbol={setHoveredSymbol}
                      onChange={setScrubRetPct}
                      label="Tỷ lệ hoàn hàng E[r_i]"
                    />{' '}
                    (mỗi đơn hoàn mất <span className="font-mono text-rose-300">{formatVnd(baseSku.return_logistics_cost)}</span>{' '}
                    ship 2 chiều & đóng gói lại).
                  </p>

                  {/* Quick Tactile Sliders (Layer 2+) */}
                  {!isLockedLayer1 && (
                    <div className="p-3 rounded-xl bg-[#0c0f15] border border-white/10 space-y-2 text-xs">
                      <div className="flex items-center justify-between font-mono text-[11px]">
                        <span className="text-slate-400">Thanh trượt nhanh Phí sàn 2026:</span>
                        <span className="text-[#EBD5AB] font-bold">{scrubFeePct}% (+{formatVnd(fixedOrderFee)})</span>
                      </div>
                      <input
                        type="range"
                        min={4}
                        max={36}
                        step={0.5}
                        value={scrubFeePct}
                        onChange={(e) => setScrubFeePct(Number(e.target.value))}
                        className="w-full accent-[#C9A96E]"
                      />
                      <div className="flex items-center justify-between font-mono text-[11px]">
                        <span className="text-slate-400">Thanh trượt Tỷ lệ hoàn hàng:</span>
                        <span className="text-[#E05252] font-bold">{scrubRetPct}% (Ngưỡng gãy: {formatPct(simRMax1, 1)})</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={48}
                        step={0.5}
                        value={scrubRetPct}
                        onChange={(e) => setScrubRetPct(Number(e.target.value))}
                        className="w-full accent-[#E05252]"
                      />
                    </div>
                  )}

                  {/* Pitfall Diagnosis Callout */}
                  {breakItMode && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="p-3.5 rounded-xl bg-[#241215] border border-[#E05252] text-xs text-rose-100 space-y-1.5"
                    >
                      <div className="font-mono font-bold text-[#E05252] flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4" /> SAI LẦM KINH ĐIỂN: BỎ SÓT E[rᵢ]·C_ret
                      </div>
                      <p className="leading-relaxed">
                        Khi quên nhân xác suất hoàn hàng vào chi phí vận chuyển ngược, bảng tính báo{' '}
                        <strong className="text-emerald-300 font-mono">lãi ảo {formatVnd(simCm1)}/đơn</strong>, trong khi
                        két tiền thực tế còn{' '}
                        <strong className="text-rose-300 font-mono underline">{formatVnd(trueCm1)}/đơn</strong> (chênh lệch{' '}
                        <span className="font-mono">{formatVnd(actualRetCost1)}</span> bị rò rỉ ngầm!).
                      </p>
                    </motion.div>
                  )}

                  {/* Live Output Metric Cards */}
                  <div className="grid grid-cols-2 gap-2.5 text-xs font-mono tabular-nums">
                    <div
                      onMouseEnter={() => setHoveredSymbol('CM_i')}
                      onMouseLeave={() => setHoveredSymbol(null)}
                      className={`p-3 rounded-xl border transition-all ${
                        simCm1 >= 0
                          ? 'bg-[#0f1c18] border-[#2EBD85]/45'
                          : 'bg-[#231215] border-[#E05252] pulse-coral'
                      }`}
                    >
                      <div className="text-[10px] text-slate-400">BIÊN ĐÓNG GÓP RÒNG (CMᵢ)</div>
                      <div className={`text-lg font-bold mt-0.5 ${simCm1 >= 0 ? 'text-[#2EBD85]' : 'text-[#E05252]'}`}>
                        {formatVnd(simCm1)}
                      </div>
                      <div className="text-[10px] text-slate-300">
                        Tỷ suất: {((simCm1 / simPrice1) * 100).toFixed(1)}% {simCm1 < 0 ? '• ĐANG BÁN LỖ!' : '• An toàn'}
                      </div>
                    </div>

                    <div
                      onMouseEnter={() => setHoveredSymbol('P_BE')}
                      onMouseLeave={() => setHoveredSymbol(null)}
                      className="p-3 rounded-xl bg-[#0d1016] border border-[#C9A96E]/40"
                    >
                      <div className="text-[10px] text-slate-400">GIÁ HÒA VỐN (P_BE)</div>
                      <div className="text-lg font-bold text-[#EBD5AB] mt-0.5">{formatVnd(simBreakEven1)}</div>
                      <div className="text-[10px] text-slate-400">
                        Hoàn tối đa chịu được: <strong className="text-white">{formatPct(simRMax1, 1)}</strong>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Bespoke SVG Metaphor 1: True Proportional Sankey Money Flow Pipe */}
                <div className="lg:col-span-7 p-4 rounded-2xl bg-[#090b10] border border-white/10 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                    <span className="text-[#C9A96E] font-bold">
                      SƠ ĐỒ SANKEY DÒNG TIỀN ĐƠN HÀNG (PROPORTIONAL MONEY FLOW PIPE)
                    </span>
                    <span className="text-slate-400">
                      Tổng chi phí: <strong className="text-white">{formatVnd(totalCost1)}</strong> / Thu:{' '}
                      <strong className="text-[#EBD5AB]">{formatVnd(simPrice1)}</strong>
                    </span>
                  </div>

                  <svg viewBox="0 0 600 265" className="w-full h-64 select-none">
                    <defs>
                      <linearGradient id="sankeyTrunk" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#c9a96e" stopOpacity="0.85" />
                        <stop offset="100%" stopColor="#c9a96e" stopOpacity="0.45" />
                      </linearGradient>
                    </defs>

                    {(() => {
                      const scaleDenom = Math.max(simPrice1, totalCost1, 1);
                      const trunkH = Math.max(36, (simPrice1 / scaleDenom) * 165);
                      const trunkTop = 132 - trunkH / 2;
                      const trunkBot = trunkTop + trunkH;

                      const branches = [
                        {
                          key: 'C_cogs',
                          label: 'Giá vốn (COGS)',
                          val: baseSku.cogs,
                          color: '#64748b',
                          yTargetCenter: 34,
                        },
                        {
                          key: 'C_fee',
                          label: `Phí sàn (${scrubFeePct}%)`,
                          val: simFeeCost1,
                          color: '#d49b4b',
                          yTargetCenter: 82,
                        },
                        {
                          key: 'C_mkt',
                          label: 'Marketing & Ads',
                          val: baseSku.mkt_cost,
                          color: '#94a3b8',
                          yTargetCenter: 130,
                        },
                        {
                          key: 'E_r',
                          label: breakItMode ? 'Hoàn hàng (BỊ BỎ QUÊN!)' : `Hoàn kỳ vọng (${scrubRetPct}%)`,
                          val: breakItMode ? actualRetCost1 : simRetCost1,
                          color: '#e05252',
                          yTargetCenter: 178,
                          ghosted: breakItMode,
                        },
                        {
                          key: 'CM_i',
                          label: simCm1 >= 0 ? 'Lợi nhuận ròng CMᵢ' : 'LỖ RÒNG CMᵢ (< 0)',
                          val: Math.abs(simCm1),
                          color: simCm1 >= 0 ? '#2ebd85' : '#e05252',
                          yTargetCenter: 228,
                          isProfit: true,
                        },
                      ];

                      let curY = trunkTop;
                      return (
                        <>
                          {/* Left Main Revenue Manifold Pipe P_i */}
                          <rect
                            x="18"
                            y={trunkTop}
                            width="112"
                            height={trunkH}
                            rx="6"
                            fill="url(#sankeyTrunk)"
                            stroke={isHighlighted('P_i') ? '#ffffff' : '#c9a96e'}
                            strokeWidth={isHighlighted('P_i') ? 2.2 : 1}
                            onMouseEnter={() => setHoveredSymbol('P_i')}
                            onMouseLeave={() => setHoveredSymbol(null)}
                            className="cursor-pointer"
                          />
                          <text x="74" y={128} textAnchor="middle" fill="#090b10" fontSize="11" fontFamily="JetBrains Mono" fontWeight="bold">
                            Doanh thu Pᵢ
                          </text>
                          <text x="74" y={144} textAnchor="middle" fill="#090b10" fontSize="10.5" fontFamily="JetBrains Mono" fontWeight="bold">
                            {formatVndCompact(simPrice1)}
                          </text>

                          {/* Proportional Cubic-Bezier Sankey Ribbons */}
                          {branches.map((b) => {
                            const h = Math.max(8, (b.val / scaleDenom) * 165);
                            const y0T = Math.min(trunkBot - 4, curY);
                            const y0B = Math.min(trunkBot, y0T + h);
                            if (!b.ghosted && !(b.isProfit && simCm1 < 0)) {
                              curY = y0B;
                            }
                            const y1T = b.yTargetCenter - h / 2;
                            const y1B = b.yTargetCenter + h / 2;
                            const dPath = cubicSankeyRibbon(130, y0T, y0B, 392, y1T, y1B);
                            const midCurve = `M 130 ${(y0T + y0B) / 2} C 261 ${(y0T + y0B) / 2}, 261 ${b.yTargetCenter}, 392 ${b.yTargetCenter}`;
                            const active = isHighlighted(b.key);

                            return (
                              <g
                                key={b.key}
                                onMouseEnter={() => setHoveredSymbol(b.key)}
                                onMouseLeave={() => setHoveredSymbol(null)}
                                className="cursor-pointer"
                              >
                                <path
                                  d={dPath}
                                  fill={b.color}
                                  fillOpacity={b.ghosted ? 0.12 : active ? 0.65 : 0.36}
                                  stroke={b.color}
                                  strokeWidth={active ? 2 : 0.9}
                                  strokeDasharray={b.ghosted ? '5 4' : undefined}
                                />
                                {!b.ghosted && (
                                  <path
                                    d={midCurve}
                                    fill="none"
                                    stroke={b.color}
                                    strokeOpacity={active ? 0.95 : 0.55}
                                    strokeWidth={Math.min(4, Math.max(1.4, h * 0.18))}
                                    className="nexus-flow-dash"
                                  />
                                )}
                                <rect
                                  x="392"
                                  y={y1T}
                                  width="10"
                                  height={h}
                                  rx="2"
                                  fill={b.color}
                                  opacity={b.ghosted ? 0.35 : 0.95}
                                />
                                <text
                                  x="410"
                                  y={b.yTargetCenter - 2}
                                  fill={active ? '#ffffff' : b.isProfit ? b.color : '#e5e7eb'}
                                  fontSize="10.5"
                                  fontFamily="Inter, sans-serif"
                                  fontWeight={b.isProfit || active ? '700' : '500'}
                                >
                                  {b.label}
                                </text>
                                <text
                                  x="410"
                                  y={b.yTargetCenter + 12}
                                  fill={b.ghosted ? '#f87171' : '#94a3b8'}
                                  fontSize="10"
                                  fontFamily="JetBrains Mono"
                                >
                                  {b.isProfit && simCm1 < 0 ? '−' : ''}
                                  {formatVnd(b.val)} ({((b.val / simPrice1) * 100).toFixed(1)}%)
                                </text>
                              </g>
                            );
                          })}
                        </>
                      );
                    })()}
                  </svg>

                  {/* Continuous Break-Even Price Gauge Ruler */}
                  <div className="p-3 rounded-xl bg-[#0e1219] border border-white/10 space-y-1.5">
                    <div className="flex justify-between text-[10px] font-mono">
                      <span className="text-slate-400">THƯỚC ĐO ĐIỂM GÃY HÒA VỐN (BREAK-EVEN RULER)</span>
                      <span className={simPrice1 >= simBreakEven1 ? 'text-[#2EBD85]' : 'text-[#E05252]'}>
                        {simPrice1 >= simBreakEven1
                          ? `Dư biên an toàn +${formatVnd(simPrice1 - simBreakEven1)}`
                          : `Thiếu hụt −${formatVnd(simBreakEven1 - simPrice1)} dưới giá hòa vốn!`}
                      </span>
                    </div>
                    {(() => {
                      const maxRuler = Math.max(simPrice1, simBreakEven1) * 1.25;
                      const pPos = Math.min(98, Math.max(4, (simPrice1 / maxRuler) * 100));
                      const bePos = Math.min(98, Math.max(4, (simBreakEven1 / maxRuler) * 100));
                      return (
                        <div className="relative h-6 rounded-lg bg-[#161b24] overflow-hidden border border-white/10">
                          <div
                            className="absolute inset-y-0 left-0 bg-[#E05252]/18 border-r-2 border-[#E05252]"
                            style={{ width: `${bePos}%` }}
                          />
                          <div
                            className="absolute top-0.5 bottom-0.5 w-2.5 -ml-1.5 rounded bg-[#C9A96E] border border-white shadow"
                            style={{ left: `${pPos}%` }}
                            title={`Giá bán hiện tại: ${formatVnd(simPrice1)}`}
                          />
                          <span
                            className="absolute top-1 text-[9px] font-mono text-rose-200 px-1"
                            style={{ left: `${Math.max(2, bePos - 22)}%` }}
                          >
                            P_BE: {formatVndCompact(simBreakEven1)}
                          </span>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </div>

              {/* Layer 3 Smooth Progressive Reveal */}
              <AnimatePresence>
                {showFormula && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="p-4 rounded-xl bg-[#0c0f16] border border-[#C9A96E]/45 space-y-3">
                      <div className="text-[11px] font-mono text-[#C9A96E]">
                        TẦNG 3 — PHƯƠNG TRÌNH KINH TẾ ĐƠN VỊ CHUẨN (RÊ CHUỘT LÊN TỪNG BIẾN ĐỂ SÁNG LUỒNG SANKEY)
                      </div>
                      <LatexDisplay
                        formula={String.raw`CM_i = P_i - \Big(C_{\text{cogs},i} + C_{\text{fee},i} + C_{\text{mkt},i} + \mathbb{E}[r_i]\cdot C_{\text{ret},i}\Big), \qquad P_{\text{BE},i} = \frac{C_{\text{cogs},i} + F_{\text{fix}} + C_{\text{mkt},i} + \mathbb{E}[r_i]C_{\text{ret},i}}{1 - f_{\text{rate}}}`}
                      />
                      <div className="flex flex-wrap gap-2">
                        <FormulaTokenChip symKey="P_i" latex="P_i" label="Doanh thu ròng đơn" colorHex="#c9a96e" hoveredSymbol={hoveredSymbol} onHover={setHoveredSymbol} />
                        <FormulaTokenChip symKey="C_cogs" latex="C_{\text{cogs},i}" label="Giá vốn hàng bán" colorHex="#64748b" hoveredSymbol={hoveredSymbol} onHover={setHoveredSymbol} />
                        <FormulaTokenChip symKey="C_fee" latex="C_{\text{fee},i}" label="Phí sàn 2026" colorHex="#d49b4b" hoveredSymbol={hoveredSymbol} onHover={setHoveredSymbol} />
                        <FormulaTokenChip symKey="C_mkt" latex="C_{\text{mkt},i}" label="Chi phí Marketing" colorHex="#94a3b8" hoveredSymbol={hoveredSymbol} onHover={setHoveredSymbol} />
                        <FormulaTokenChip symKey="E_r" latex="\mathbb{E}[r_i]C_{\text{ret},i}" label="Phí hoàn kỳ vọng" colorHex="#e05252" hoveredSymbol={hoveredSymbol} onHover={setHoveredSymbol} />
                        <FormulaTokenChip symKey="CM_i" latex="CM_i" label="Biên đóng góp ròng" colorHex="#2ebd85" hoveredSymbol={hoveredSymbol} onHover={setHoveredSymbol} />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}

          {/* =============================================================== */}
          {/* LESSON 2: PRICE-QUALITY Z-SCORE — RELATIVE CROWD RULER          */}
          {/* =============================================================== */}
          {activeLesson === 2 && (
            <>
              <div className="grid lg:grid-cols-12 gap-5 items-start">
                <div className="lg:col-span-5 space-y-3.5">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[#C9A96E]">
                    THƯỚC ĐO TƯƠNG ĐỐI TRONG ĐÁM ĐÔNG CÙNG NGÀNH (N_c = {catStat.n_c} ≥ 10)
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    Đắt hay rẻ không đo bằng số tiền tuyệt đối, mà đo bằng khoảng cách tới mặt bằng chung của{' '}
                    <strong className="text-[#EBD5AB]">{peerSkus.length} đối thủ thật</strong> trong ngành{' '}
                    <span className="font-mono text-white">{baseSku.category}</span> (giá TB{' '}
                    <span className="font-mono">{formatVnd(catStat.mu_price)}</span>, sao TB{' '}
                    <span className="font-mono">{catStat.mu_qual.toFixed(2)}★</span>). Hãy kéo thử giá bán
                    <ScrubbableNumber
                      value={scrubPricePct}
                      min={-40}
                      max={45}
                      step={2}
                      unit="%"
                      locked={isLockedLayer1}
                      symbolKey="z_price"
                      onHoverSymbol={setHoveredSymbol}
                      onChange={setScrubPricePct}
                      label="Giá bán so với gốc"
                    />{' '}
                    ({formatVnd(simPrice2)}) và điểm đánh giá
                    <ScrubbableNumber
                      value={scrubQualDelta}
                      min={-1.5}
                      max={1.2}
                      step={0.1}
                      unit="★"
                      locked={isLockedLayer1}
                      symbolKey="z_qual"
                      onHoverSymbol={setHoveredSymbol}
                      onChange={setScrubQualDelta}
                      label="Độ lệch sao đánh giá"
                    />{' '}
                    ({simQual2.toFixed(2)}★) để xem sản phẩm trôi qua 4 vùng chiến lược.
                  </p>

                  {!isLockedLayer1 && (
                    <div className="p-3 rounded-xl bg-[#0c0f15] border border-white/10 space-y-2 text-xs">
                      <div className="flex justify-between font-mono text-[11px]">
                        <span className="text-slate-400">Trượt Giá bán ({formatVnd(simPrice2)}):</span>
                        <span className="text-[#C9A96E]">{formatSigned(zPrice2, 2)} σ_price</span>
                      </div>
                      <input
                        type="range"
                        min={-40}
                        max={45}
                        step={1}
                        value={scrubPricePct}
                        onChange={(e) => setScrubPricePct(Number(e.target.value))}
                        className="w-full accent-[#C9A96E]"
                      />
                      <div className="flex justify-between font-mono text-[11px]">
                        <span className="text-slate-400">Trượt Chất lượng ({simQual2.toFixed(2)}★):</span>
                        <span className="text-[#2EBD85]">{formatSigned(zQual2, 2)} σ_qual</span>
                      </div>
                      <input
                        type="range"
                        min={-1.5}
                        max={1.2}
                        step={0.05}
                        value={scrubQualDelta}
                        onChange={(e) => setScrubQualDelta(Number(e.target.value))}
                        className="w-full accent-[#2EBD85]"
                      />
                    </div>
                  )}

                  {breakItMode && (
                    <div className="p-3.5 rounded-xl bg-[#241215] border border-[#E05252] text-xs text-rose-100 space-y-1">
                      <div className="font-mono font-bold text-[#E05252]">
                        ⚠️ SAI LẦM KHI BỎ TRỪ μ VÀ CHIA σ (SO SÁNH GIÁ THÔ):
                      </div>
                      <p>
                        Không chia cho độ lệch chuẩn <span className="font-mono">σ</span> khiến biến Giá (hàng trăm nghìn VNĐ) đè bẹp biến Sao (1–5★). Điểm thô méo mó ={' '}
                        <strong className="font-mono">{rawUnnormalizedScore.toFixed(2)}</strong>, kết luận sai hoàn toàn vị thế cạnh tranh!
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-3 gap-2 text-xs font-mono tabular-nums">
                    <div
                      onMouseEnter={() => setHoveredSymbol('z_qual')}
                      onMouseLeave={() => setHoveredSymbol(null)}
                      className="p-2.5 rounded-xl bg-[#0d1016] border border-white/10"
                    >
                      <div className="text-[10px] text-slate-400">Vị thế Chất lượng</div>
                      <div className="text-sm font-bold text-[#2EBD85]">{formatSigned(zQual2, 2)} σ</div>
                    </div>
                    <div
                      onMouseEnter={() => setHoveredSymbol('z_price')}
                      onMouseLeave={() => setHoveredSymbol(null)}
                      className="p-2.5 rounded-xl bg-[#0d1016] border border-white/10"
                    >
                      <div className="text-[10px] text-slate-400">Vị thế Giá bán</div>
                      <div className="text-sm font-bold text-[#C9A96E]">{formatSigned(zPrice2, 2)} σ</div>
                    </div>
                    <div
                      onMouseEnter={() => setHoveredSymbol('Z_i')}
                      onMouseLeave={() => setHoveredSymbol(null)}
                      className={`p-2.5 rounded-xl border ${
                        zScore2 >= 0 ? 'bg-[#0f1c18] border-[#2EBD85]/50' : 'bg-[#231215] border-[#E05252]/60'
                      }`}
                    >
                      <div className="text-[10px] text-slate-400">Tổng hợp Zᵢ,ₜ</div>
                      <div className={`text-sm font-bold ${zScore2 >= 0 ? 'text-[#2EBD85]' : 'text-[#E05252]'}`}>
                        {formatSigned(zScore2, 2)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Bespoke SVG Metaphor 2: Crowd Scatter + Marginal Gaussians + 1D Z-Ruler */}
                <div className="lg:col-span-7 p-4 rounded-2xl bg-[#090b10] border border-white/10 space-y-3">
                  <div className="flex justify-between text-[11px] font-mono">
                    <span className="text-[#C9A96E] font-bold">
                      BẢN ĐỒ ĐÁM ĐÔNG CÙNG NGÀNH & PHÂN PHỐI CHUẨN GAUSS ({peerSkus.length} SKU THỰC)
                    </span>
                    <span className="text-slate-400">
                      σ_P = {formatVndCompact(catStat.sigma_price)} • σ_Q = {catStat.sigma_qual.toFixed(2)}★
                    </span>
                  </div>

                  <svg viewBox="0 0 580 250" className="w-full h-60 select-none">
                    {/* Top Marginal Price Bell Curve */}
                    <path
                      d={Array.from({ length: 45 }, (_, i) => {
                        const z = -2.5 + (i / 44) * 5;
                        const x = 295 + z * 92;
                        const y = 38 - Math.exp(-0.5 * z * z) * 26;
                        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
                      }).join(' ')}
                      fill="none"
                      stroke={isHighlighted('z_price') ? '#ebd5ab' : '#c9a96e'}
                      strokeWidth={isHighlighted('z_price') ? 2.4 : 1.4}
                      opacity={0.85}
                    />

                    {/* 4 Strategic Quadrants */}
                    <rect x="65" y="44" width="230" height="88" fill="rgba(46,189,133,0.08)" stroke="rgba(46,189,133,0.2)" />
                    <text x="74" y="60" fill="#2ebd85" fontSize="9.5" fontFamily="JetBrains Mono" fontWeight="bold">
                      1. NGÔI SAO GIÁ HỜI (Z &gt; 0 • Scale Ads)
                    </text>

                    <rect x="295" y="44" width="230" height="88" fill="rgba(201,169,110,0.07)" stroke="rgba(201,169,110,0.2)" />
                    <text x="516" y="57" textAnchor="end" fill="#c9a96e" fontSize="9.5" fontFamily="JetBrains Mono" fontWeight="bold">
                      2. CAO CẤP (Chất cao • Giá cao)
                    </text>

                    <rect x="65" y="132" width="230" height="88" fill="rgba(148,163,184,0.05)" stroke="rgba(255,255,255,0.08)" />
                    <text x="74" y="210" fill="#94a3b8" fontSize="9.5" fontFamily="JetBrains Mono">
                      3. PHỔ THÔNG (Giá rẻ • Chất TB)
                    </text>

                    <rect x="295" y="132" width="230" height="88" fill="rgba(224,82,82,0.09)" stroke="rgba(224,82,82,0.25)" />
                    <text x="304" y="210" fill="#e05252" fontSize="9.5" fontFamily="JetBrains Mono" fontWeight="bold">
                      4. BÁO ĐỘNG ĐỎ (Giá đắt • Chất thấp)
                    </text>

                    {/* Mean Crosshairs (mu_price, mu_qual) */}
                    <line x1="295" y1="38" x2="295" y2="220" stroke="rgba(255,255,255,0.28)" strokeDasharray="4 4" />
                    <line x1="65" y1="132" x2="525" y2="132" stroke="rgba(255,255,255,0.28)" strokeDasharray="4 4" />
                    <text x="295" y="236" textAnchor="middle" fill="#cbd5e1" fontSize="9.5" fontFamily="JetBrains Mono">
                      μ_price = {formatVndCompact(catStat.mu_price)} (0σ)
                    </text>

                    {/* Real Peer SKUs */}
                    {peerSkus.map((p) => {
                      const px = breakItMode
                        ? 75 + Math.min(435, (p.price / Math.max(catStat.mu_price * 2.4, 1)) * 435)
                        : 295 + Math.max(-2.35, Math.min(2.35, p.z_price)) * 92;
                      const py = breakItMode
                        ? 212 - ((p.quality_score - 1) / 4) * 40
                        : 132 - Math.max(-2.2, Math.min(2.2, p.z_qual)) * 36;
                      const isHovered = hoveredPeerId === p.sku_id;
                      return (
                        <g
                          key={p.sku_id}
                          onMouseEnter={() => setHoveredPeerId(p.sku_id)}
                          onMouseLeave={() => setHoveredPeerId(null)}
                          className="cursor-pointer"
                        >
                          <circle
                            cx={px}
                            cy={py}
                            r={isHovered ? 6.5 : 4.5}
                            fill={p.z_score >= 0 ? '#64748b' : '#7f1d1d'}
                            stroke="#cbd5e1"
                            strokeWidth={isHovered ? 1.5 : 0.6}
                            opacity={0.82}
                          />
                          {isHovered && (
                            <text x={px} y={py - 10} textAnchor="middle" fill="#ffffff" fontSize="9.5" fontFamily="JetBrains Mono">
                              {p.sku_id} ({formatVndCompact(p.price)} • {p.quality_score}★)
                            </text>
                          )}
                        </g>
                      );
                    })}

                    {/* Active SKU Spring-Animated Marker & Orthogonal Deviation Vectors */}
                    {(() => {
                      const tx = breakItMode
                        ? 75 + Math.min(435, (simPrice2 / Math.max(catStat.mu_price * 2.4, 1)) * 435)
                        : 295 + Math.max(-2.35, Math.min(2.35, zPrice2)) * 92;
                      const ty = breakItMode
                        ? 212 - ((simQual2 - 1) / 4) * 40
                        : 132 - Math.max(-2.2, Math.min(2.2, zQual2)) * 36;
                      return (
                        <g>
                          {/* Price Deviation Vector from Mean */}
                          <line
                            x1="295"
                            y1={ty}
                            x2={tx}
                            y2={ty}
                            stroke="#c9a96e"
                            strokeWidth={isHighlighted('z_price') ? 2.8 : 1.6}
                            strokeDasharray="3 3"
                          />
                          {/* Quality Deviation Vector from Mean */}
                          <line
                            x1={tx}
                            y1="132"
                            x2={tx}
                            y2={ty}
                            stroke="#2ebd85"
                            strokeWidth={isHighlighted('z_qual') ? 2.8 : 1.6}
                            strokeDasharray="3 3"
                          />
                          <circle cx={tx} cy={ty} r="13" fill="rgba(201,169,110,0.22)" />
                          <circle cx={tx} cy={ty} r="7.5" fill="#c9a96e" stroke="#ffffff" strokeWidth="2" />
                          <text
                            x={Math.min(505, Math.max(85, tx))}
                            y={ty - 15}
                            textAnchor="middle"
                            fill="#f5f0e6"
                            fontSize="10"
                            fontFamily="JetBrains Mono"
                            fontWeight="bold"
                          >
                            {baseSku.sku_id} (Z = {formatSigned(zScore2, 2)})
                          </text>
                        </g>
                      );
                    })()}
                  </svg>

                  {/* 1D Standardized Z-Score Crowd Ruler */}
                  <div className="p-2.5 rounded-xl bg-[#0e1219] border border-white/10 space-y-1">
                    <div className="flex justify-between text-[10px] font-mono text-slate-400">
                      <span>−3σ (Đắt & Kém)</span>
                      <span>0σ (Trung bình ngành)</span>
                      <span>+3σ (Ngôi sao Giá–Chất)</span>
                    </div>
                    <div className="relative h-3 rounded-full bg-gradient-to-r from-[#E05252]/45 via-slate-700 to-[#2EBD85]/55">
                      <div
                        className="absolute -top-1 w-5 h-5 -ml-2.5 rounded-full bg-[#C9A96E] border-2 border-white shadow transition-all duration-200"
                        style={{ left: `${Math.min(96, Math.max(4, ((zScore2 + 3) / 6) * 100))}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <AnimatePresence>
                {showFormula && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="p-4 rounded-xl bg-[#0c0f16] border border-[#C9A96E]/45 space-y-3">
                      <div className="text-[11px] font-mono text-[#C9A96E]">
                        TẦNG 3 — PHƯƠNG TRÌNH ĐỊNH VỊ Z-SCORE HAI CHIỀU (RÀNG BUỘC CỠ MẪU NGÀNH N_c ≥ 10)
                      </div>
                      <LatexDisplay
                        formula={String.raw`Z_{i,t} = \underbrace{\frac{S_{\text{qual},i} - \mu_{\text{qual},c}}{\max(\sigma_{\text{qual},c}, 10^{-6})}}_{\text{Vị thế Chất lượng}} \;-\; \underbrace{\frac{P_i - \mu_{\text{price},c}}{\max(\sigma_{\text{price},c}, 10^{-6})}}_{\text{Áp lực Giá đắt}}, \qquad N_c \ge 10`}
                      />
                      <div className="flex flex-wrap gap-2">
                        <FormulaTokenChip symKey="z_qual" latex="(S_{\text{qual}}-\mu_Q)/\sigma_Q" label="Độ lệch chuẩn Chất lượng" colorHex="#2ebd85" hoveredSymbol={hoveredSymbol} onHover={setHoveredSymbol} />
                        <FormulaTokenChip symKey="z_price" latex="(P_i-\mu_P)/\sigma_P" label="Độ lệch chuẩn Giá bán" colorHex="#c9a96e" hoveredSymbol={hoveredSymbol} onHover={setHoveredSymbol} />
                        <FormulaTokenChip symKey="Z_i" latex="Z_{i,t}" label="Chỉ số Lợi thế Cạnh tranh" colorHex="#f5f0e6" hoveredSymbol={hoveredSymbol} onHover={setHoveredSymbol} />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}

          {/* =============================================================== */}
          {/* LESSON 3: HOLT-WINTERS TIDE + ABSA 4-BIT SPIKE + MONTE CARLO    */}
          {/* =============================================================== */}
          {activeLesson === 3 && (
            <>
              <div className="grid lg:grid-cols-12 gap-5 items-start">
                <div className="lg:col-span-5 space-y-3.5">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[#C9A96E]">
                    GIẢ THUYẾT H1 — THỦY TRIỀU MÙA VỤ + CẢM BIẾN SÓNG SỚM ABSA 4-BIT
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    Mô hình chuỗi thời gian Holt-Winters dự báo mức nền hoàn hàng theo mùa là{' '}
                    <strong className="font-mono text-white">{formatPct(baseSku.expected_return_rate_hw, 1)}</strong>.
                    Nhưng khi khách hàng bất ngờ để lại bình luận chê khía cạnh{' '}
                    <strong className="text-[#EBD5AB]">{ASPECT_LABELS[activeDomKey]}</strong> vượt ngưỡng bình thường thêm
                    <ScrubbableNumber
                      value={scrubDeltaPPct}
                      min={-8}
                      max={30}
                      step={1}
                      unit="%"
                      locked={isLockedLayer1}
                      symbolKey="delta_p"
                      onHoverSymbol={setHoveredSymbol}
                      onChange={setScrubDeltaPPct}
                      label="Độ lệch phàn nàn Δp"
                    />
                    , cảm biến sớm đẩy tỷ lệ hoàn dự báo lên{' '}
                    <strong className="font-mono text-[#E05252]">{formatPct(simRTilde3, 1)}</strong>, làm Doanh thu rủi ro
                    30 ngày (<span className="font-mono">RaR</span>) chạm mức{' '}
                    <strong className="font-mono text-[#EBD5AB]">{formatVnd(simRar30_3)}</strong>.
                  </p>

                  {breakItMode && (
                    <div className="p-3.5 rounded-xl bg-[#241215] border border-[#E05252] text-xs text-rose-100 space-y-1">
                      <div className="font-mono font-bold text-[#E05252]">
                        ⚠️ SAI LẦM KHI CỘNG THẲNG p THAY VÌ ĐỘ LỆCH Δp = p − p̄:
                      </div>
                      <p>
                        Mức phàn nàn nền <span className="font-mono">p̄ = 9%</span> vốn đã nằm trong thủy triều Holt-Winters!
                        Cộng trùng <span className="font-mono">p</span> làm dự báo hoàn bị thổi phồng lên{' '}
                        <strong className="font-mono">{formatPct(simRTilde3, 1)}</strong> (thay vì đúng{' '}
                        <strong className="font-mono text-emerald-300">{formatPct(trueRTilde3, 1)}</strong>, sai lệch{' '}
                        {formatVnd(Math.abs(simRar30_3 - trueRar30_3))} RaR).
                      </p>
                    </div>
                  )}

                  {/* Live Vietnamese Teencode -> ABSA 4-Bit Sensor Box */}
                  <div className="p-3.5 rounded-xl bg-[#0c0f15] border border-white/10 space-y-2.5">
                    <div className="flex items-center justify-between text-[10px] font-mono">
                      <span className="text-[#C9A96E] font-bold">CẢM BIẾN TIẾNG VIỆT TEENCODE → ABSA 4-BIT</span>
                      <span className="text-slate-400">ko→không • sz→size</span>
                    </div>
                    <div className="flex gap-2">
                      <input
                        value={absaText}
                        onChange={(e) => setAbsaText(e.target.value)}
                        placeholder="Nhập bình luận tiếng Việt có viết tắt..."
                        className="flex-1 rounded-lg bg-[#080a0e] border border-white/15 px-2.5 py-1.5 text-xs text-white"
                      />
                      <button
                        type="button"
                        onClick={handleScanAbsa}
                        disabled={absaBusy}
                        className="px-3 py-1.5 rounded-lg exec-btn-brass text-xs font-semibold text-[#F5F0E6] shrink-0"
                      >
                        {absaBusy ? 'Đang bóc...' : 'Bóc tách Δp'}
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono">
                      {(['chat_lieu', 'kich_co', 'dong_goi', 'hau_mai'] as const).map((k) => {
                        const liveProb = absaLive?.aspects?.[k]?.complaint_prob;
                        const dpVal = liveProb != null ? liveProb - baselinePBar : baseSku.delta_p[k] || 0;
                        const wVal = overview.weights_nnls[k];
                        return (
                          <div
                            key={k}
                            onMouseEnter={() => setHoveredSymbol('w_k')}
                            onMouseLeave={() => setHoveredSymbol(null)}
                            className={`p-2 rounded-lg border ${
                              dpVal > 0.05
                                ? 'bg-[#221316] border-[#E05252]/55 text-rose-100'
                                : 'bg-[#11151e] border-white/10 text-slate-300'
                            }`}
                          >
                            <div className="flex justify-between text-[10px]">
                              <span>{ASPECT_LABELS[k]}</span>
                              <span className="text-[#C9A96E]">w={wVal.toFixed(3)}</span>
                            </div>
                            <div className="font-bold mt-0.5">
                              Δp = {dpVal >= 0 ? '+' : ''}
                              {(dpVal * 100).toFixed(1)}%
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Right Bespoke SVG Metaphor 3: Historical Tide + Spike Uplift + Monte Carlo Fan */}
                <div className="lg:col-span-7 p-4 rounded-2xl bg-[#090b10] border border-white/10 space-y-3">
                  <div className="flex flex-wrap justify-between gap-2 text-[11px] font-mono">
                    <span className="text-[#C9A96E] font-bold">
                      THỦY TRIỀU LỊCH SỬ (30 NGÀY) → XUNG SỚM wₖ·Δp & QUẠT BẤT ĐỊNH MONTE CARLO
                    </span>
                    <span className="text-[#E05252]">
                      VaR 95% Danh mục: {formatVndCompact(overview.monte_carlo.var_95_portfolio_rar_30d)}
                    </span>
                  </div>

                  <svg viewBox="0 0 580 250" className="w-full h-60 select-none">
                    {(() => {
                      const hist = overview.daily_series.slice(-28);
                      const fan = overview.monte_carlo.fan_series;
                      const histRates = hist.length ? hist.map((d) => d.return_rate) : [0.1, 0.12, 0.11, 0.14, 0.13];
                      const maxRate = Math.max(...histRates, simRTilde3 * 1.35, 0.28);
                      const yRate = (r: number) => 212 - (Math.min(maxRate, Math.max(0, r)) / maxRate) * 175;

                      const xSplit = 335; // Today t divider
                      const histPts = histRates
                        .map((r, i) => {
                          const x = 32 + (i / Math.max(histRates.length - 1, 1)) * (xSplit - 32);
                          return `${x.toFixed(1)},${yRate(r).toFixed(1)}`;
                        })
                        .join(' ');

                      // Smooth 3-pt moving average representing Holt-Winters seasonal tide
                      const tidePts = histRates
                        .map((r, i, arr) => {
                          const avg =
                            (arr[Math.max(0, i - 1)] + r + arr[Math.min(arr.length - 1, i + 1)]) / 3;
                          const x = 32 + (i / Math.max(arr.length - 1, 1)) * (xSplit - 32);
                          return `${x.toFixed(1)},${yRate(avg).toFixed(1)}`;
                        })
                        .join(' ');

                      const maxFanP50 = Math.max(fan[fan.length - 1]?.p50 || 1, 1);
                      const xFut = (day: number) => xSplit + (day / 30) * 220;

                      const band90 = [
                        ...fan.map((f) => {
                          const ratio = f.p95 / Math.max(f.p50, 1);
                          return `${xFut(f.day).toFixed(1)},${yRate(simRTilde3 * Math.min(1.42, ratio)).toFixed(1)}`;
                        }),
                        ...[...fan].reverse().map((f) => {
                          const ratio = f.p05 / Math.max(f.p50, 1);
                          return `${xFut(f.day).toFixed(1)},${yRate(simRTilde3 * Math.max(0.65, ratio)).toFixed(1)}`;
                        }),
                      ].join(' ');

                      const band50 = [
                        ...fan.map((f) => {
                          const ratio = f.p75 / Math.max(f.p50, 1);
                          return `${xFut(f.day).toFixed(1)},${yRate(simRTilde3 * Math.min(1.22, ratio)).toFixed(1)}`;
                        }),
                        ...[...fan].reverse().map((f) => {
                          const ratio = f.p25 / Math.max(f.p50, 1);
                          return `${xFut(f.day).toFixed(1)},${yRate(simRTilde3 * Math.max(0.8, ratio)).toFixed(1)}`;
                        }),
                      ].join(' ');

                      const yHw = yRate(baseSku.expected_return_rate_hw);
                      const yTilde = yRate(simRTilde3);

                      return (
                        <>
                          {/* Grid lines */}
                          {[0.25, 0.5, 0.75, 1].map((frac) => (
                            <g key={frac}>
                              <line
                                x1="32"
                                y1={yRate(maxRate * frac)}
                                x2="555"
                                y2={yRate(maxRate * frac)}
                                stroke="rgba(255,255,255,0.06)"
                              />
                              <text
                                x="28"
                                y={yRate(maxRate * frac) + 3}
                                textAnchor="end"
                                fill="#64748b"
                                fontSize="8.5"
                                fontFamily="JetBrains Mono"
                              >
                                {(maxRate * frac * 100).toFixed(0)}%
                              </text>
                            </g>
                          ))}

                          {/* Historical Observed + Smooth Holt-Winters Tide */}
                          <polyline points={histPts} fill="none" stroke="rgba(148,163,184,0.45)" strokeWidth="1.2" />
                          <polyline
                            points={tidePts}
                            fill="none"
                            stroke={isHighlighted('r_hw') ? '#ffffff' : '#94a3b8'}
                            strokeWidth={isHighlighted('r_hw') ? 3 : 2.2}
                          />

                          {/* Today t Vertical Divider */}
                          <line x1={xSplit} y1="24" x2={xSplit} y2="216" stroke="#c9a96e" strokeWidth="1.8" strokeDasharray="4 3" />
                          <text x={xSplit} y="16" textAnchor="middle" fill="#c9a96e" fontSize="9.5" fontFamily="JetBrains Mono" fontWeight="bold">
                            Hôm nay t (Quét ABSA) → Dự báo 30 ngày ({maxFanP50 > 1 ? `${overview.monte_carlo.runs} MC runs` : ''})
                          </text>

                          {/* Blooming Monte Carlo Sensitivity Bands */}
                          <polygon points={band90} fill="rgba(224,82,82,0.16)" />
                          <polygon points={band50} fill="rgba(201,169,110,0.26)" />

                          {/* Future Baseline Holt-Winters Tide Projection */}
                          <line
                            x1={xSplit}
                            y1={yHw}
                            x2="555"
                            y2={yHw}
                            stroke="#94a3b8"
                            strokeWidth="1.8"
                            strokeDasharray="5 4"
                          />
                          <text x="552" y={yHw + 13} textAnchor="end" fill="#94a3b8" fontSize="9" fontFamily="JetBrains Mono">
                            Nền HW: {formatPct(baseSku.expected_return_rate_hw, 1)}
                          </text>

                          {/* Future Adjusted Nexus Forecast r_tilde */}
                          <line
                            x1={xSplit}
                            y1={yTilde}
                            x2="555"
                            y2={yTilde}
                            stroke={breakItMode ? '#e05252' : '#c9a96e'}
                            strokeWidth="2.8"
                          />
                          <text
                            x="552"
                            y={Math.max(32, yTilde - 7)}
                            textAnchor="end"
                            fill="#ebd5ab"
                            fontSize="9.5"
                            fontFamily="JetBrains Mono"
                            fontWeight="bold"
                          >
                            Nexus r̃ = {formatPct(simRTilde3, 1)}
                          </text>

                          {/* Uplift Spike Arrow (+ sum w_k * delta_p) */}
                          <line x1={xSplit + 36} y1={yHw} x2={xSplit + 36} y2={yTilde} stroke="#e05252" strokeWidth="2.5" />
                          <circle cx={xSplit + 36} cy={yTilde} r="4" fill="#e05252" />
                          <text x={xSplit + 44} y={(yHw + yTilde) / 2 + 3} fill="#fca5a5" fontSize="9" fontFamily="JetBrains Mono">
                            +ΣwₖΔp
                          </text>

                          <text x="175" y="236" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="JetBrains Mono">
                            Chuỗi quan sát thực & Thủy triều mùa vụ
                          </text>
                          <text x="448" y="236" textAnchor="middle" fill="#c9a96e" fontSize="9.5" fontFamily="JetBrains Mono">
                            Vùng quạt Monte Carlo (p05–p95)
                          </text>
                        </>
                      );
                    })()}
                  </svg>
                </div>
              </div>

              <AnimatePresence>
                {showFormula && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="p-4 rounded-xl bg-[#0c0f16] border border-[#C9A96E]/45 space-y-3">
                      <div className="text-[11px] font-mono text-[#C9A96E]">
                        TẦNG 3 — PHƯƠNG TRÌNH DỰ BÁO HOÀN ĐIỀU CHỈNH NNLS (wₖ ≥ 0) & DOANH THU RỦI RO (RaR)
                      </div>
                      <LatexDisplay
                        formula={String.raw`\tilde{r}_{i,t+h} = \text{clip}\!\left(\hat{r}^{\text{HW}}_{i,t+h} + \sum_{k=1}^{4} w_k \underbrace{(p_{i,k,t} - \bar{p}_{i,k})}_{\Delta p_{i,k,t}},\; 0,\; 1\right), \quad w_k \ge 0, \qquad \text{RaR}_{i,t+h} = \hat{D}_{i,t+h}\cdot P_i \cdot \tilde{r}_{i,t+h}`}
                      />
                      <div className="flex flex-wrap gap-2">
                        <FormulaTokenChip symKey="r_hw" latex="\hat{r}^{\text{HW}}_{i,t+h}" label="Thủy triều mùa vụ Holt-Winters" colorHex="#94a3b8" hoveredSymbol={hoveredSymbol} onHover={setHoveredSymbol} />
                        <FormulaTokenChip symKey="w_k" latex="w_k \ge 0" label="Trọng số NNLS học trên tập Train" colorHex="#c9a96e" hoveredSymbol={hoveredSymbol} onHover={setHoveredSymbol} />
                        <FormulaTokenChip symKey="delta_p" latex="\Delta p_{i,k,t}" label="Xung lệch phàn nàn ABSA 4-bit" colorHex="#e05252" hoveredSymbol={hoveredSymbol} onHover={setHoveredSymbol} />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}

          {/* =============================================================== */}
          {/* LESSON 4: EXTENDED CLV_j(T) — 12-MONTH CUSTOMER JOURNEY         */}
          {/* =============================================================== */}
          {activeLesson === 4 && (
            <>
              <div className="grid lg:grid-cols-12 gap-5 items-start">
                <div className="lg:col-span-5 space-y-3.5">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[#C9A96E]">
                    GIẢ THUYẾT H2 — HÀNH TRÌNH 12 THÁNG CỦA KHÁCH HÀNG vs. BG/NBD
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    Xét khách hàng ẩn danh{' '}
                    <strong className="font-mono text-[#EBD5AB]">
                      {(activeCustomer?.customer_hash || 'sha256_vip').slice(0, 15)}…
                    </strong>{' '}
                    (đã mua <strong className="text-white">{custFreq} đơn</strong>, giá trị TB{' '}
                    <span className="font-mono">{formatVnd(custAvgPrice)}</span>). Nếu mức độ phàn nàn trải nghiệm của
                    khách là
                    <ScrubbableNumber
                      value={scrubCustComplaintPct}
                      min={0}
                      max={85}
                      step={5}
                      unit="%"
                      locked={isLockedLayer1}
                      symbolKey="s_hat"
                      onHoverSymbol={setHoveredSymbol}
                      onChange={setScrubCustComplaintPct}
                      label="Tỷ lệ phàn nàn khía cạnh p_k"
                    />
                    , lãi suất chiết khấu dòng tiền
                    <ScrubbableNumber
                      value={scrubDiscountPct}
                      min={0.5}
                      max={5.0}
                      step={0.5}
                      unit="%/tháng"
                      locked={isLockedLayer1}
                      symbolKey="disc_d"
                      onHoverSymbol={setHoveredSymbol}
                      onChange={setScrubDiscountPct}
                      label="Chiết khấu tháng d"
                    />{' '}
                    và chi phí thu hút khách ban đầu (<span className="font-mono">CAC</span>) là
                    <ScrubbableNumber
                      value={Math.round(scrubCacVnd / 1000)}
                      min={0}
                      max={300}
                      step={10}
                      unit="k₫"
                      locked={isLockedLayer1}
                      symbolKey="cac_j"
                      onHoverSymbol={setHoveredSymbol}
                      onChange={(v) => setScrubCacVnd(v * 1000)}
                      label="Chi phí CAC_j"
                    />
                    , xác suất khách quay lại tháng tới đạt{' '}
                    <strong className="font-mono text-[#2EBD85]">{formatPct(simS1_4, 1)}</strong>.
                  </p>

                  <div className="flex flex-wrap items-center gap-2">
                    {customerList.length > 0 && (
                      <select
                        aria-label="Chọn khách hàng thực SHA-256"
                        value={selectedCustIdx}
                        onChange={(e) => setSelectedCustIdx(Number(e.target.value))}
                        className="flex-1 rounded-lg bg-[#0b0e14] border border-white/15 px-2.5 py-1.5 text-xs font-mono text-slate-200"
                      >
                        {customerList.slice(0, 25).map((c, idx) => (
                          <option key={c.customer_hash} value={idx}>
                            {c.customer_hash.slice(0, 15)} • {c.frequency} đơn • {formatVndCompact(c.avg_price)}
                          </option>
                        ))}
                      </select>
                    )}
                    <button
                      type="button"
                      onClick={() => setCompareBgnbd(!compareBgnbd)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono border ${
                        compareBgnbd
                          ? 'bg-[#C9A96E]/20 border-[#C9A96E] text-[#EBD5AB]'
                          : 'bg-[#0d1016] border-white/10 text-slate-400'
                      }`}
                    >
                      {compareBgnbd ? 'Đối sánh BG/NBD: BẬT' : 'Đối sánh BG/NBD: TẮT'}
                    </button>
                  </div>

                  {breakItMode && (
                    <div className="p-3.5 rounded-xl bg-[#241215] border border-[#E05252] text-xs text-rose-100 space-y-1">
                      <div className="font-mono font-bold text-[#E05252]">
                        ⚠️ SAI LẦM CỦA MÔ HÌNH CŨ (CHỈ NHÌN LỊCH SỬ MUA MÀ MÙ TRẢI NGHIỆM):
                      </div>
                      <p>
                        Khi khách VIP vừa gặp sự cố đóng gói/chất lượng tệ, mô hình bỏ qua <span className="font-mono">pₖ</span> vẫn tưởng khách trung thành (96%), định giá vống CLV lên{' '}
                        <strong className="font-mono">{formatVnd(netClvNexus)}</strong> và phân bổ sai ngân sách giữ chân!
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2.5 text-xs font-mono tabular-nums">
                    <div className="p-3 rounded-xl bg-[#0f1c18] border border-[#2EBD85]/45">
                      <div className="text-[10px] text-slate-400">
                        NEXUS CLV 12T ({scrubCacVnd > 0 ? 'NET POST-CAC' : 'GROSS PRE-CAC'})
                      </div>
                      <div className="text-lg font-bold text-[#2EBD85] mt-0.5">{formatVnd(netClvNexus)}</div>
                    </div>
                    <div className="p-3 rounded-xl bg-[#0d1016] border border-white/10">
                      <div className="text-[10px] text-slate-400">BENCHMARK BG/NBD + GG</div>
                      <div className="text-lg font-bold text-slate-300 mt-0.5">{formatVnd(netClvBgnbd)}</div>
                    </div>
                  </div>
                </div>

                {/* Right Bespoke SVG Metaphor 4: 12-Month Shrinking Bars + Survival Curve */}
                <div className="lg:col-span-7 p-4 rounded-2xl bg-[#090b10] border border-white/10 space-y-3">
                  <div className="flex flex-wrap justify-between gap-2 text-[11px] font-mono">
                    <span className="text-[#C9A96E] font-bold">
                      DÒNG TIỀN CHIẾT KHẤU 12 THÁNG (τ = 1..12) & ĐƯỜNG CONG SỐNG SÓT ŝ(τ)
                    </span>
                    <span className="text-slate-400">
                      Tháng 12 còn giữ chân: <strong className="text-[#2EBD85]">{formatPct(journey12[11].sTau, 1)}</strong>
                    </span>
                  </div>

                  <svg viewBox="0 0 580 235" className="w-full h-56 select-none">
                    {(() => {
                      const maxBar = Math.max(
                        ...journey12.map((m) => Math.max(m.pvNexus, compareBgnbd ? m.pvBgnbd : 0)),
                        10000
                      );
                      const xCol = (idx: number) => 44 + idx * 43;
                      const yBar = (v: number) => 195 - (v / maxBar) * 148;
                      const ySurv = (s: number) => 195 - s * 148;

                      const survCurve = journey12
                        .map((m, idx) => `${xCol(idx) + 12},${ySurv(m.sTau).toFixed(1)}`)
                        .join(' ');

                      return (
                        <>
                          <line x1="34" y1="195" x2="562" y2="195" stroke="rgba(255,255,255,0.18)" />
                          {journey12.map((m, idx) => {
                            const x = xCol(idx);
                            const yn = yBar(m.pvNexus);
                            const yb = yBar(m.pvBgnbd);
                            return (
                              <g key={m.tau}>
                                {compareBgnbd && (
                                  <rect
                                    x={x + 15}
                                    y={yb}
                                    width="12"
                                    height={Math.max(2, 195 - yb)}
                                    rx="2"
                                    fill="rgba(148,163,184,0.28)"
                                    stroke="#64748b"
                                    strokeWidth="0.8"
                                  />
                                )}
                                <rect
                                  x={x}
                                  y={yn}
                                  width={compareBgnbd ? 14 : 24}
                                  height={Math.max(2, 195 - yn)}
                                  rx="2.5"
                                  fill={isHighlighted('disc_d') ? '#c9a96e' : '#2ebd85'}
                                  fillOpacity={0.82}
                                />
                                <text
                                  x={x + 12}
                                  y="212"
                                  textAnchor="middle"
                                  fill="#94a3b8"
                                  fontSize="9.5"
                                  fontFamily="JetBrains Mono"
                                >
                                  T{m.tau}
                                </text>
                              </g>
                            );
                          })}

                          {/* Overlaid Survival Curve s_hat */}
                          <polyline
                            points={survCurve}
                            fill="none"
                            stroke="#c9a96e"
                            strokeWidth={isHighlighted('s_hat') ? 3.2 : 2.2}
                          />
                          {journey12.map((m, idx) => (
                            <circle
                              key={`pt-${m.tau}`}
                              cx={xCol(idx) + 12}
                              cy={ySurv(m.sTau)}
                              r="3"
                              fill="#ebd5ab"
                            />
                          ))}

                          <text x="48" y="24" fill="#2ebd85" fontSize="9.5" fontFamily="JetBrains Mono">
                            ■ Cột xanh: Dòng tiền Nexus CLV
                          </text>
                          {compareBgnbd && (
                            <text x="238" y="24" fill="#94a3b8" fontSize="9.5" fontFamily="JetBrains Mono">
                              ■ Cột xám: BG/NBD truyền thống
                            </text>
                          )}
                          <text x="425" y="24" fill="#c9a96e" fontSize="9.5" fontFamily="JetBrains Mono">
                            ● Đường vàng: Xác suất ở lại ŝ(τ)
                          </text>
                        </>
                      );
                    })()}
                  </svg>

                  {/* Real Python 70/30 Holdout Verification Strip */}
                  <div className="grid grid-cols-3 gap-2 text-[11px] font-mono tabular-nums">
                    <div className="p-2.5 rounded-xl bg-[#0e1219] border border-white/10">
                      <span className="text-slate-400">Holdout ROC-AUC:</span>{' '}
                      <strong className="text-[#2EBD85]">
                        {overview.validation.holdout_clv_h2.roc_auc != null
                          ? overview.validation.holdout_clv_h2.roc_auc.toFixed(4)
                          : 'N/A'}
                      </strong>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#0e1219] border border-white/10">
                      <span className="text-slate-400">RMSE Nexus:</span>{' '}
                      <strong
                        className={
                          (overview.validation.holdout_clv_h2.clv_rmse_extended ?? 0) <=
                          (overview.validation.holdout_clv_h2.clv_rmse_bgnbd_gg ?? 0)
                            ? 'text-[#2EBD85]'
                            : 'text-slate-100'
                        }
                      >
                        {overview.validation.holdout_clv_h2.clv_rmse_extended != null
                          ? formatVndCompact(overview.validation.holdout_clv_h2.clv_rmse_extended)
                          : 'N/A'}
                      </strong>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#0e1219] border border-white/10">
                      <span className="text-slate-400">RMSE BG/NBD:</span>{' '}
                      <strong className="text-slate-300">
                        {overview.validation.holdout_clv_h2.clv_rmse_bgnbd_gg != null
                          ? formatVndCompact(overview.validation.holdout_clv_h2.clv_rmse_bgnbd_gg)
                          : 'N/A'}
                      </strong>
                    </div>
                  </div>
                </div>
              </div>

              <AnimatePresence>
                {showFormula && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="p-4 rounded-xl bg-[#0c0f16] border border-[#C9A96E]/45 space-y-3">
                      <div className="text-[11px] font-mono text-[#C9A96E]">
                        TẦNG 3 — PHƯƠNG TRÌNH GIÁ TRỊ VÒNG ĐỜI KHÁCH HÀNG MỞ RỘNG (EXTENDED CLV_j)
                      </div>
                      <LatexDisplay
                        formula={String.raw`\text{CLV}_j(T) = \sum_{\tau=1}^{T} \frac{\hat{s}\!\left(\mathbf{x}_{\text{RFM},j}, \mathbf{p}_{k,j}, \bar{P}_j\right)^{\tau^{0.65}} \cdot \mathbb{E}[m_{j,\tau}]}{(1 + d)^\tau} - \text{CAC}_j`}
                      />
                      <div className="flex flex-wrap gap-2">
                        <FormulaTokenChip symKey="s_hat" latex="\hat{s}(\text{RFM}, p_k, P)" label="Xác suất duy trì gắn trải nghiệm" colorHex="#c9a96e" hoveredSymbol={hoveredSymbol} onHover={setHoveredSymbol} />
                        <FormulaTokenChip symKey="disc_d" latex="1/(1+d)^\tau" label="Hệ số chiết khấu dòng tiền" colorHex="#2ebd85" hoveredSymbol={hoveredSymbol} onHover={setHoveredSymbol} />
                        <FormulaTokenChip symKey="cac_j" latex="\text{CAC}_j" label="Chi phí thu hút khách (Gross nếu khuyết)" colorHex="#94a3b8" hoveredSymbol={hoveredSymbol} onHover={setHoveredSymbol} />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}

          {/* =============================================================== */}
          {/* LESSON 5: PRIVACY SHA-256 + FUTURE CURTAIN WALK-FORWARD         */}
          {/* =============================================================== */}
          {activeLesson === 5 && (
            <>
              <div className="grid lg:grid-cols-12 gap-5 items-start">
                {/* Left: Salted SHA-256 Avalanche Chamber */}
                <div className="lg:col-span-5 space-y-3.5">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[#2EBD85] flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5" /> LUẬT BVDLCN 91/2025/QH15 — BUỒNG BĂM SALTED SHA-256
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    Hãy thử xóa hoặc sửa <strong className="text-white">chỉ 1 chữ cái</strong> trong dòng thông tin nhạy
                    cảm bên dưới: hiệu ứng tuyết lở mật mã làm đảo lộn gần 50% số bit đầu ra (màu vàng sáng), biến danh
                    tính thật thành mã băm một chiều bất khả nghịch trước khi đưa vào huấn luyện.
                  </p>

                  <input
                    value={piiTestStr}
                    onChange={(e) => setPiiTestStr(e.target.value)}
                    className="w-full rounded-lg bg-[#080a0e] border border-[#C9A96E]/40 px-3 py-2 text-xs font-mono text-white"
                  />

                  <div className="p-2.5 rounded-xl bg-[#0f1c18] border border-[#2EBD85]/45 flex items-center justify-between gap-2 text-xs font-mono">
                    <span className="text-[#2EBD85] truncate">{liveSha256}</span>
                    <span className="px-2 py-0.5 rounded bg-black/40 text-[#EBD5AB] text-[10px] shrink-0">
                      Đảo {flippedBitCount}/64 bit ({Math.round((flippedBitCount / 64) * 100)}%)
                    </span>
                  </div>

                  {/* 64-Bit Avalanche Matrix (4 rows x 16 cols) */}
                  <div
                    className="grid gap-1 p-2.5 rounded-xl bg-[#090b10] border border-white/10"
                    style={{ gridTemplateColumns: 'repeat(16, minmax(0, 1fr))' }}
                  >
                    {liveBits.map((bit, idx) => {
                      const flipped = bit !== baselineBits[idx];
                      return (
                        <div
                          key={idx}
                          className={`h-4 rounded-sm flex items-center justify-center text-[8.5px] font-mono transition-colors ${
                            flipped
                              ? 'bg-[#C9A96E] text-[#090b10] font-bold'
                              : bit
                              ? 'bg-[#1e2636] text-slate-200'
                              : 'bg-[#11151d] text-slate-500'
                          }`}
                          title={`Bit #${idx}: ${bit}${flipped ? ' (Đã đảo bit!)' : ''}`}
                        >
                          {bit}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right: Sliding "Future Curtain" Rolling-Origin Pipeline */}
                <div className="lg:col-span-7 p-4 rounded-2xl bg-[#090b10] border border-white/10 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-mono font-bold text-[#C9A96E]">
                      {breakItMode
                        ? '⚠️ RANDOM K-FOLD: VỠ BỨC TƯỜNG TƯƠNG LAI (DATA LEAKAGE!)'
                        : 'BỨC TƯỜNG TƯƠNG LAI t₀ — ROLLING-ORIGIN WALK-FORWARD'}
                    </span>
                    <div className="flex items-center gap-1">
                      {([7, 14, 30] as const).map((h) => (
                        <button
                          key={h}
                          type="button"
                          onClick={() => setActiveHorizon(h)}
                          className={`px-2 py-0.5 rounded text-[10px] font-mono border ${
                            activeHorizon === h
                              ? 'exec-pill-active font-bold'
                              : 'bg-[#12161f] border-white/10 text-slate-400'
                          }`}
                        >
                          h={h}d
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Interactive Fold Scrubber */}
                  {!breakItMode && folds.length > 1 && (
                    <div className="flex items-center gap-2 text-xs font-mono">
                      <span className="text-[10px] text-slate-400 shrink-0">Trượt Bức tường t₀:</span>
                      <input
                        type="range"
                        min={0}
                        max={folds.length - 1}
                        step={1}
                        value={Math.min(activeFoldIdx, folds.length - 1)}
                        onChange={(e) => setActiveFoldIdx(Number(e.target.value))}
                        className="flex-1 accent-[#C9A96E]"
                      />
                      <span className="text-[11px] text-[#EBD5AB] shrink-0">
                        Fold #{activeFold.fold} ({activeFold.date_cutoff})
                      </span>
                    </div>
                  )}

                  <svg viewBox="0 0 580 185" className="w-full h-44 select-none">
                    {(() => {
                      if (breakItMode) {
                        return (
                          <>
                            {[0, 1, 2, 3, 4, 5].map((blk) => {
                              const isFutureLeak = blk % 2 === 1;
                              const x = 24 + blk * 88;
                              return (
                                <g key={blk}>
                                  <rect
                                    x={x}
                                    y="52"
                                    width="80"
                                    height="42"
                                    rx="5"
                                    fill={isFutureLeak ? 'rgba(224,82,82,0.28)' : '#1e293b'}
                                    stroke={isFutureLeak ? '#e05252' : '#475569'}
                                    strokeWidth="1.5"
                                  />
                                  <text
                                    x={x + 40}
                                    y="77"
                                    textAnchor="middle"
                                    fill={isFutureLeak ? '#fecaca' : '#cbd5e1'}
                                    fontSize="9.5"
                                    fontFamily="JetBrains Mono"
                                  >
                                    {isFutureLeak ? 'TƯƠNG LAI' : 'QUÁ KHỨ'}
                                  </text>
                                </g>
                              );
                            })}
                            <path
                              d="M 420 50 Q 250 10, 70 50"
                              fill="none"
                              stroke="#e05252"
                              strokeWidth="2.2"
                              strokeDasharray="5 4"
                            />
                            <text
                              x="290"
                              y="135"
                              textAnchor="middle"
                              fill="#fca5a5"
                              fontSize="10.5"
                              fontFamily="JetBrains Mono"
                              fontWeight="bold"
                            >
                              RÒ RỈ NGƯỢC THỜI GIAN: Mô hình nhìn trộm dữ liệu tháng sau để đoán tháng trước!
                            </text>
                          </>
                        );
                      }

                      const totalDays = Math.max(overview.dataset.time_series_days, activeFold.test_end + 12, 120);
                      const xMap = (d: number) => 24 + (d / totalDays) * 532;
                      const t0X = xMap(activeFold.train_end);
                      const testEndX = xMap(activeFold.train_start + activeFold.train_end + activeHorizon - activeFold.train_start);

                      const actCurve = selectedRolling?.latest_window_actual || [];
                      const nxCurve = selectedRolling?.latest_window_nexus || [];
                      const maxC = Math.max(...actCurve, ...nxCurve, 0.25);

                      return (
                        <>
                          {/* Timeline Base Track */}
                          <rect x="24" y="38" width="532" height="36" rx="6" fill="#131822" stroke="rgba(255,255,255,0.08)" />

                          {/* Expanding Past Train Window [0, t_0) */}
                          <rect x="24" y="38" width={Math.max(24, t0X - 24)} height="36" rx="6" fill="#283548" />
                          <text
                            x={(24 + t0X) / 2}
                            y="60"
                            textAnchor="middle"
                            fill="#f8fafc"
                            fontSize="9.5"
                            fontFamily="JetBrains Mono"
                          >
                            TẬP TRAIN QUÁ KHỨ (0 → t₀={activeFold.train_end})
                          </text>

                          {/* Out-of-Sample Horizon [t_0, t_0 + h) */}
                          <rect
                            x={t0X}
                            y="38"
                            width={Math.max(22, Math.min(556 - t0X, testEndX - t0X))}
                            height="36"
                            fill="rgba(46,189,133,0.75)"
                          />

                          {/* Locked Unseen Future */}
                          <text
                            x={Math.min(500, Math.max(t0X + 42, testEndX + 12))}
                            y="60"
                            fill="#64748b"
                            fontSize="9"
                            fontFamily="JetBrains Mono"
                          >
                            🔒 Tương lai khóa kín
                          </text>

                          {/* Solid Metallic Future Curtain Wall at t_0 (spans timeline track cleanly) */}
                          <line x1={t0X} y1="20" x2={t0X} y2="84" stroke="#c9a96e" strokeWidth="3" />
                          <rect x={t0X - 72} y="4" width="144" height="16" rx="4" fill="#1b1812" stroke="#c9a96e" />
                          <text
                            x={t0X}
                            y="15"
                            textAnchor="middle"
                            fill="#ebd5ab"
                            fontSize="9"
                            fontFamily="JetBrains Mono"
                            fontWeight="bold"
                          >
                            BỨC TƯỜNG t₀ ({activeFold.date_cutoff})
                          </text>

                          {/* Mini Out-of-Sample Forecast Trace below timeline */}
                          {actCurve.length > 1 && (
                            <g>
                              <polyline
                                points={actCurve
                                  .map((v, i) => `${34 + (i / (actCurve.length - 1)) * 510},${172 - (v / maxC) * 58}`)
                                  .join(' ')}
                                fill="none"
                                stroke="#94a3b8"
                                strokeWidth="1.5"
                              />
                              <polyline
                                points={nxCurve
                                  .map((v, i) => `${34 + (i / (nxCurve.length - 1)) * 510},${172 - (v / maxC) * 58}`)
                                  .join(' ')}
                                fill="none"
                                stroke="#2ebd85"
                                strokeWidth="2.2"
                              />
                              <text x="36" y="104" fill="#94a3b8" fontSize="8.5" fontFamily="JetBrains Mono">
                                Đối chứng ngoài mẫu (h={activeHorizon}d): Thực tế (xám) vs. Nexus HW+Δp (xanh ngọc)
                              </text>
                            </g>
                          )}
                        </>
                      );
                    })()}
                  </svg>

                  {/* Real Diebold-Mariano HLN Multi-Horizon Proof Cards */}
                  <div className="grid grid-cols-3 gap-2 text-xs font-mono tabular-nums">
                    {overview.validation.rolling_origin.length > 0 ? (
                      overview.validation.rolling_origin.map((r) => (
                        <div
                          key={r.horizon_days}
                          className={`p-2.5 rounded-xl border ${
                            r.horizon_days === activeHorizon
                              ? 'bg-[#141a24] border-[#C9A96E]/60'
                              : 'bg-[#0e1219] border-white/10'
                          }`}
                        >
                          <div className="flex justify-between text-[10px]">
                            <span className="text-[#C9A96E] font-bold">h = {r.horizon_days}d</span>
                            <span className="text-slate-300">p = {r.dm_p_value.toFixed(4)}</span>
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5">HW: {r.rmse_hw.toFixed(4)}</div>
                          <div
                            className={`text-[11px] font-bold ${
                              r.rmse_reduction_pct > 0 ? 'text-[#2EBD85]' : 'text-slate-200'
                            }`}
                          >
                            Nexus: {r.rmse_nexus.toFixed(4)} (
                            {r.rmse_reduction_pct >= 0
                              ? `−${r.rmse_reduction_pct}%`
                              : `+${Math.abs(r.rmse_reduction_pct)}%`}
                            )
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="col-span-3 p-2.5 rounded-xl bg-[#0e1219] border border-white/10 text-slate-400">
                        {overview.validation.note || 'Chưa đủ chuỗi thời gian thực để chạy Rolling-Origin.'}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <AnimatePresence>
                {showFormula && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="p-4 rounded-xl bg-[#0c0f16] border border-[#C9A96E]/45 flex flex-wrap items-center justify-between gap-3">
                      <div className="space-y-1 flex-1 min-w-[280px]">
                        <div className="text-[11px] font-mono text-[#C9A96E]">
                          TẦNG 3 — HÀM BĂM MỘT CHIỀU SALTED SHA-256 & THỐNG KÊ DIEBOLD-MARIANO (HLN)
                        </div>
                        <LatexDisplay
                          formula={String.raw`\text{ID}_j = \text{SHA256}(\text{salt} \parallel \text{PII}_j)_{0..15}, \qquad \text{DM}_{\text{HLN}} = \sqrt{\frac{T+1-2h+h(h-1)/T}{T}}\cdot\frac{\bar{d}}{\sqrt{\widehat{\text{LRV}}(\bar{d})/T}}`}
                        />
                      </div>
                      <div className="px-3 py-2 rounded-xl bg-[#0f1c18] border border-[#2EBD85]/45 text-xs font-mono text-[#2EBD85] flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4" />
                        QA/QC Gate: {overview.qa_qc_certificate.passed_count}/{overview.qa_qc_certificate.total_checks} Verified
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Permanent v1_Baseline vs v2_Challenger Formula Evolution Comparison */}
      <FormulaEvolutionBanner onTriggerRefresh={onTriggerRefresh} compact />
    </div>
  );
};
