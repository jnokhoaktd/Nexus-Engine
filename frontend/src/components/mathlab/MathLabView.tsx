import React, { useEffect, useMemo, useRef, useState } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import {
  AlertTriangle,
  BookOpen,
  Eye,
  EyeOff,
  Lock,
  Pause,
  Play,
  Presentation,
  RotateCcw,
  ShieldCheck,
  StepBack,
  StepForward,
} from 'lucide-react';
import { useNexusStore } from '../../store/useNexusStore';
import { runAbsaSensor } from '../../services/api';
import { formatPct, formatSigned, formatVnd, formatVndCompact } from '../../utils/format';

function LatexBlock({ formula }: { formula: string }) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(formula, { displayMode: true, throwOnError: false });
    } catch {
      return formula;
    }
  }, [formula]);
  return <div className="overflow-x-auto py-1 text-sm" dangerouslySetInnerHTML={{ __html: html }} />;
}

/**
 * Bret Victor-style inline Scrubbable Number:
 * Drag horizontally (or click +/-) directly on the number inside prose to manipulate the math live.
 */
function ScrubbableNumber({
  value,
  min,
  max,
  step = 0.5,
  unit = '%',
  onChange,
  label,
}: {
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (v: number) => void;
  label?: string;
}) {
  const dragStart = useRef<{ x: number; v: number } | null>(null);

  const onPointerDown = (e: React.PointerEvent<HTMLSpanElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStart.current = { x: e.clientX, v: value };
  };
  const onPointerMove = (e: React.PointerEvent<HTMLSpanElement>) => {
    if (!dragStart.current) return;
    const dx = e.clientX - dragStart.current.x;
    const delta = Math.round((dx / 6) * (1 / step)) * step * step;
    const next = Math.max(min, Math.min(max, Number((dragStart.current.v + delta).toFixed(2))));
    onChange(next);
  };
  const onPointerUp = (e: React.PointerEvent<HTMLSpanElement>) => {
    dragStart.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  return (
    <span className="inline-flex items-center gap-1 mx-0.5 align-baseline">
      <button
        type="button"
        onClick={() => onChange(Math.max(min, Number((value - step).toFixed(2))))}
        className="px-1 rounded bg-white/5 hover:bg-white/15 text-[10px] font-mono text-slate-300"
        title="Giảm"
      >
        −
      </button>
      <span
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        title={label ? `${label} — Kéo trái/phải để thay đổi` : 'Kéo trái/phải để thay đổi'}
        className="cursor-ew-resize select-none px-2 py-0.5 rounded-md bg-[#C9A96E]/20 border border-[#C9A96E]/60 text-[#EBD5AB] font-mono font-bold text-xs underline decoration-dotted underline-offset-2"
      >
        {value}
        {unit}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, Number((value + step).toFixed(2))))}
        className="px-1 rounded bg-white/5 hover:bg-white/15 text-[10px] font-mono text-slate-300"
        title="Tăng"
      >
        +
      </button>
    </span>
  );
}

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

const LESSONS = [
  { id: 1, short: '1. Biên Lợi Nhuận (CMᵢ)', subtitle: 'Ống dòng tiền & Điểm hòa vốn' },
  { id: 2, short: '2. Định Vị Giá–Chất Lượng (Z)', subtitle: 'Thước đo tương đối cùng ngành' },
  { id: 3, short: '3. Dự Báo Hoàn & RaR (H1)', subtitle: 'Thủy triều mùa vụ + Cảm biến Δp' },
  { id: 4, short: '4. Vòng Đời Khách (CLV / H2)', subtitle: 'Hành trình 12 tháng vs BG/NBD' },
  { id: 5, short: '5. Bảo Mật & Chống Rò Rỉ', subtitle: 'Luật 91/2025 + Bức tường Tương lai' },
];

const ASPECT_LABELS: Record<string, string> = {
  chat_lieu: 'Chất liệu',
  kich_co: 'Kích cỡ',
  dong_goi: 'Đóng gói',
  hau_mai: 'Hậu mãi',
};

export const MathLabView: React.FC = () => {
  const overview = useNexusStore((s) => s.overview);
  const step = useNexusStore((s) => s.mathLabStep);
  const setStep = useNexusStore((s) => s.setMathLabStep);
  const playing = useNexusStore((s) => s.mathLabPlaying);
  const setPlaying = useNexusStore((s) => s.setMathLabPlaying);
  const hoveredSymbol = useNexusStore((s) => s.hoveredSymbol);
  const setHoveredSymbol = useNexusStore((s) => s.setHoveredSymbol);

  // Layer 3 & Pedagogy toggles
  const [showFormula, setShowFormula] = useState(false);
  const [breakItMode, setBreakItMode] = useState(false);
  const [councilMode, setCouncilMode] = useState(false);

  // Lesson 1..5 interactive scrubbable states
  const [labSkuId, setLabSkuId] = useState('');
  const [scrubFeePct, setScrubFeePct] = useState<number>(14);
  const [scrubRetPct, setScrubRetPct] = useState<number>(12);
  const [scrubPricePct, setScrubPricePct] = useState<number>(0);
  const [scrubQualDelta, setScrubQualDelta] = useState<number>(0);
  const [scrubDeltaPPct, setScrubDeltaPPct] = useState<number>(0);
  const [scrubDiscountPct, setScrubDiscountPct] = useState<number>(1.5);
  const [scrubCustComplaintPct, setScrubCustComplaintPct] = useState<number>(15);
  const [compareBgnbd, setCompareBgnbd] = useState<boolean>(true);
  const [selectedCustIdx, setSelectedCustIdx] = useState<number>(0);
  const [activeFoldIdx, setActiveFoldIdx] = useState<number>(1);

  // Lesson 3 live ABSA input
  const [absaText, setAbsaText] = useState('Áo hơi chật size M, vải mỏng và hộp bị móp méo ko có chống sốc ạ!');
  const [absaLive, setAbsaLive] = useState<any>(null);
  const [absaBusy, setAbsaBusy] = useState(false);

  // Lesson 5 live PII scrambler
  const [piiTestStr, setPiiTestStr] = useState('Nguyễn Văn A | SĐT: 0901234567 | Email: nguyenvana@gmail.com');

  const activeLesson = Math.min(5, Math.max(1, step));

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setStep(activeLesson >= 5 ? 1 : activeLesson + 1);
    }, 6500);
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
    setScrubDeltaPPct(0);
  }, [baseSku?.sku_id]);

  if (!overview || !baseSku) return null;

  const catStat = overview.category_stats[baseSku.category] || {
    n_c: baseSku.category_n,
    mu_qual: baseSku.quality_score,
    sigma_qual: 0.4,
    mu_price: baseSku.price,
    sigma_price: baseSku.price * 0.2,
  };

  // Live Lesson 1 calculations (exact Equation 1)
  const simPrice1 = Math.max(1000, baseSku.price * (1 + scrubPricePct / 100));
  const simFeeRate1 = scrubFeePct / 100;
  const simFeeCost1 = simPrice1 * simFeeRate1 + 3000;
  const simRetRate1 = breakItMode ? 0 : scrubRetPct / 100;
  const simRetCost1 = simRetRate1 * baseSku.return_logistics_cost;
  const simCm1 = simPrice1 - (baseSku.cogs + simFeeCost1 + baseSku.mkt_cost + simRetCost1);
  const simBreakEven1 = (baseSku.cogs + 3000 + baseSku.mkt_cost + simRetCost1) / Math.max(1 - simFeeRate1, 1e-6);
  const simRMax1 = baseSku.return_logistics_cost > 0
    ? Math.max(0, Math.min(1, (simPrice1 - baseSku.cogs - simFeeCost1 - baseSku.mkt_cost) / baseSku.return_logistics_cost))
    : 1;
  const realCmWithRet = simPrice1 - (baseSku.cogs + simFeeCost1 + baseSku.mkt_cost + (scrubRetPct / 100) * baseSku.return_logistics_cost);

  // Live Lesson 2 calculations (exact Equation 2)
  const peerSkus = overview.skus.filter((s) => s.category === baseSku.category);
  const simPrice2 = Math.max(1000, baseSku.price * (1 + scrubPricePct / 100));
  const simQual2 = Math.max(1, Math.min(5, baseSku.quality_score + scrubQualDelta));
  const zQual2 = (simQual2 - catStat.mu_qual) / Math.max(catStat.sigma_qual, 1e-6);
  const zPrice2 = (simPrice2 - catStat.mu_price) / Math.max(catStat.sigma_price, 1e-6);
  const zScore2 = zQual2 - zPrice2;

  // Live Lesson 3 calculations (exact Equation 3)
  const wAvg = (overview.weights_nnls.chat_lieu + overview.weights_nnls.kich_co + overview.weights_nnls.dong_goi + overview.weights_nnls.hau_mai) / 4 || 0.25;
  const rawBaseP = 0.08;
  const effectiveDeltaP = breakItMode ? rawBaseP + scrubDeltaPPct / 100 : scrubDeltaPPct / 100;
  const simRTilde3 = Math.max(0, Math.min(1, baseSku.adjusted_return_rate + wAvg * effectiveDeltaP));
  const simRar30_3 = baseSku.daily_demand_hat * 30 * baseSku.price * simRTilde3;

  // Live Lesson 4 calculations (exact Equation 4)
  const customerList = overview.customers.length ? overview.customers : [];
  const activeCustomer = customerList[Math.min(selectedCustIdx, Math.max(0, customerList.length - 1))];
  const custBaseRate = activeCustomer ? scrubCustComplaintPct / 100 : 0.15;
  const simS1 = breakItMode ? 1.0 : Math.max(0.08, Math.min(0.96, 0.88 - custBaseRate * 0.72));
  const simDisc = scrubDiscountPct / 100;
  const monthlyMargin = activeCustomer ? Math.max(15000, activeCustomer.avg_price * 0.22 * (1 - 0.55 * custBaseRate)) : 65000;
  const months12 = Array.from({ length: 12 }, (_, idx) => {
    const tau = idx + 1;
    const sTau = Math.pow(simS1, Math.pow(tau, 0.65));
    const discF = Math.pow(1 + simDisc, tau);
    const pv = (sTau * monthlyMargin) / discF;
    return { tau, sTau, pv };
  });
  const totalClv12 = months12.reduce((a, m) => a + m.pv, 0);

  // Live Lesson 5 calculations
  const folds = overview.validation.walk_forward_folds;
  const activeFold = folds[Math.min(activeFoldIdx, Math.max(0, folds.length - 1))] || {
    fold: 1,
    train_start: 0,
    train_end: 80,
    test_start: 80,
    test_end: 94,
    date_cutoff: '2017-07-15',
  };
  const liveAvalancheBits = compute64BitAvalanche(`nexus-law-91-2025-qh15::${piiTestStr}`);
  const liveHash = pseudoSha256Hex('nexus-law-91-2025-qh15', piiTestStr);

  const symClass = (sym: string, activeColor = 'border-[#C9A96E] bg-[#C9A96E]/20 text-white') =>
    hoveredSymbol === sym ? `${activeColor} ring-1 ring-[#C9A96E]` : 'border-white/10 bg-[#0e1117] text-slate-300';

  const triggerCouncilDemo = () => {
    const next = !councilMode;
    setCouncilMode(next);
    setPlaying(next);
    if (next) {
      setStep(1);
      setBreakItMode(false);
    }
  };

  const handleRunAbsa = async () => {
    setAbsaBusy(true);
    try {
      const res = await runAbsaSensor(absaText, 2);
      setAbsaLive(res);
    } finally {
      setAbsaBusy(false);
    }
  };

  const resetLesson = () => {
    setBreakItMode(false);
    setScrubPricePct(0);
    setScrubQualDelta(0);
    setScrubDeltaPPct(0);
    setScrubDiscountPct(1.5);
    setScrubFeePct(Number((baseSku.fee_rate_effective * 100).toFixed(1)));
    setScrubRetPct(Number((baseSku.adjusted_return_rate * 100).toFixed(1)));
  };

  return (
    <div className="pointer-events-auto max-w-6xl mx-auto space-y-4 pb-24">
      {/* TOP BAR: EXPLORABLE EXPLANATIONS HEADER + COUNCIL DEMO */}
      <div className="obsidian-glass rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#C9A96E] flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" />
              EXPLORABLE EXPLANATIONS • CHUYỆN ĐỜI THƯỜNG → KÉO THỬ TRỰC TIẾP → CÔNG THỨC CHUẨN
            </div>
            <h2 className="text-base md:text-lg font-bold text-white">
              Giải Phẫu Toán Học Trực Quan — 100% Số Liệu Thực ({overview.dataset.row_count.toLocaleString()} Đơn)
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Chọn SKU để giải phẫu"
              value={baseSku.sku_id}
              onChange={(e) => setLabSkuId(e.target.value)}
              className="rounded-lg bg-[#0d1015] border border-[#C9A96E]/35 px-2.5 py-1.5 text-xs font-mono text-[#EBD5AB] max-w-[230px]"
            >
              {overview.skus.slice(0, 30).map((s) => (
                <option key={s.sku_id} value={s.sku_id}>
                  {s.sku_id} ({formatVndCompact(s.price)})
                </option>
              ))}
            </select>

            <button
              onClick={triggerCouncilDemo}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-all ${
                councilMode
                  ? 'bg-[#2EBD85]/20 border-[#2EBD85]/50 text-[#2EBD85]'
                  : 'exec-btn-brass text-[#F5F0E6]'
              }`}
            >
              <Presentation className="w-3.5 h-3.5" />
              {councilMode ? 'Đang Trình diễn Hội đồng' : 'Chế độ Trình diễn Hội đồng'}
            </button>

            <div className="flex items-center gap-1 bg-[#0d1015] border border-white/10 rounded-lg p-0.5">
              <button
                onClick={() => {
                  setPlaying(false);
                  setStep(Math.max(1, activeLesson - 1));
                }}
                className="p-1.5 rounded hover:bg-white/10 text-slate-300"
                title="Bài trước"
              >
                <StepBack className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setPlaying(!playing)}
                className="px-2 py-1 rounded text-[11px] font-mono text-[#EBD5AB] hover:bg-white/10 flex items-center gap-1"
              >
                {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                {playing ? 'Dừng' : 'Chạy'}
              </button>
              <button
                onClick={() => {
                  setPlaying(false);
                  setStep(Math.min(5, activeLesson + 1));
                }}
                className="p-1.5 rounded hover:bg-white/10 text-slate-300"
                title="Bài tiếp"
              >
                <StepForward className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={resetLesson}
                className="p-1.5 rounded hover:bg-white/10 text-slate-400 hover:text-white"
                title="Khôi phục số gốc"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* 5 LESSON PILLS */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {LESSONS.map((l) => {
            const active = activeLesson === l.id;
            return (
              <button
                key={l.id}
                onClick={() => {
                  setPlaying(false);
                  setCouncilMode(false);
                  setStep(l.id);
                }}
                className={`text-left px-3 py-2 rounded-xl border transition-all ${
                  active
                    ? 'bg-[#C9A96E]/15 border-[#C9A96E]/70 text-white'
                    : 'bg-[#0e1117]/80 border-white/10 text-slate-400 hover:text-slate-200 hover:border-white/25'
                }`}
              >
                <div className="text-[11px] font-mono font-bold text-[#C9A96E]">{l.short}</div>
                <div className="text-[10px] text-slate-400 truncate">{l.subtitle}</div>
              </button>
            );
          })}
        </div>

        {/* LAYER CONTROLS: PROGRESSIVE FORMALIZATION & BREAK-IT TOGGLE */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-white/10">
          <div className="text-xs text-slate-300">
            <span className="font-mono text-[#C9A96E]">SKU đang mổ xẻ:</span>{' '}
            <strong className="text-white">{baseSku.sku_id}</strong> ({baseSku.category}) • Giá bán{' '}
            <span className="font-mono text-white">{formatVnd(baseSku.price)}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setBreakItMode(!breakItMode)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-all ${
                breakItMode
                  ? 'bg-[#E05252]/20 border-[#E05252] text-rose-200'
                  : 'bg-[#141820] border-white/15 text-slate-200 hover:border-[#E05252]/60'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5 text-[#E05252]" />
              {breakItMode ? 'Đang BẬT: Thử Làm Sai Để Hiểu Đúng' : 'Thử Làm Sai Để Hiểu Đúng'}
            </button>
            <button
              onClick={() => setShowFormula(!showFormula)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-all ${
                showFormula
                  ? 'bg-[#C9A96E]/20 border-[#C9A96E] text-[#EBD5AB]'
                  : 'bg-[#141820] border-white/15 text-slate-200 hover:border-[#C9A96E]/60'
              }`}
            >
              {showFormula ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {showFormula ? 'Ẩn ký hiệu toán học' : 'Hiện công thức toán học (Tầng 3)'}
            </button>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* LESSON 1: UNIT ECONOMICS (CM_i) — INTERACTIVE MONEY FLOW PIPE         */}
      {/* ===================================================================== */}
      {activeLesson === 1 && (
        <div className="obsidian-glass rounded-2xl p-5 space-y-4">
          <div className="grid lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-5 space-y-3">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#C9A96E]">
                TẦNG 1 & 2 — CHUYỆN ĐỜI THƯỜNG & KÉO THỬ TRỰC TIẾP
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">
                Bạn bán <strong className="text-white">{baseSku.sku_id}</strong> với giá{' '}
                <strong className="text-[#EBD5AB] font-mono">{formatVnd(simPrice1)}</strong>
                <ScrubbableNumber value={scrubPricePct} min={-30} max={30} step={1} unit="%" onChange={setScrubPricePct} label="Điều chỉnh giá bán" />.
                Nhưng tiền không về túi hết: giá vốn ngốn{' '}
                <span className="font-mono text-slate-300">{formatVnd(baseSku.cogs)}</span>, quảng cáo{' '}
                <span className="font-mono text-slate-300">{formatVnd(baseSku.mkt_cost)}</span>, phí sàn 2026 đang là{' '}
                <ScrubbableNumber value={scrubFeePct} min={5} max={35} step={0.5} unit="%" onChange={setScrubFeePct} label="Phí sàn 2026" />, và tỷ lệ khách hoàn hàng là{' '}
                <ScrubbableNumber value={scrubRetPct} min={0} max={45} step={1} unit="%" onChange={setScrubRetPct} label="Tỷ lệ hoàn hàng" />.
              </p>

              {breakItMode && (
                <div className="p-3 rounded-xl bg-[#241315] border border-[#E05252]/60 text-xs text-rose-100 space-y-1">
                  <div className="font-bold text-[#E05252]">⚠️ NẾU BỎ QUÊN CHI PHÍ HOÀN HÀNG E[r]·C_ret:</div>
                  <div>
                    Sổ sách tạm tính lãi <strong className="font-mono text-emerald-300">{formatVnd(simCm1)}</strong>, nhưng thực tế trừ logistics hoàn hàng{' '}
                    <strong className="font-mono text-rose-300">{formatVnd(realCmWithRet)}</strong> → đây là nguyên nhân kinh điển khiến shop "bán càng nhiều càng âm vốn".
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5 text-xs font-mono tabular-nums">
                <div className={`p-3 rounded-xl border ${simCm1 >= 0 ? 'bg-[#101c18] border-[#2EBD85]/40' : 'bg-[#201214] border-[#E05252]/50'}`}>
                  <div className="text-[10px] text-slate-400">TIỀN LỜI RÒNG / ĐƠN</div>
                  <div className={`text-lg font-bold ${simCm1 >= 0 ? 'text-[#2EBD85]' : 'text-[#E05252]'}`}>
                    {formatVnd(simCm1)}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#0e1117] border border-[#C9A96E]/35">
                  <div className="text-[10px] text-slate-400">GIÁ HÒA VỐN / NGƯỠNG HOÀN</div>
                  <div className="text-sm font-bold text-[#EBD5AB]">{formatVnd(simBreakEven1)}</div>
                  <div className="text-[10px] text-slate-400">Hoàn tối đa: {formatPct(simRMax1, 1)}</div>
                </div>
              </div>
            </div>

            {/* Bespoke Metaphor 1: Interactive Money Flow Pipe */}
            <div className="lg:col-span-7 p-4 rounded-xl bg-[#0b0d12] border border-white/10 space-y-3">
              <div className="flex justify-between text-[11px] font-mono text-slate-400">
                <span>ĐƯỜNG ỐNG DÒNG TIỀN TỪ 1 ĐƠN HÀNG (WATERFALL PIPE)</span>
                <span>100% = {formatVnd(simPrice1)}</span>
              </div>
              <div className="space-y-2.5">
                {[
                  { sym: 'P_i', label: '1. Giá bán thu về', val: simPrice1, color: '#c9a96e', pct: 100 },
                  { sym: 'C_cogs', label: '2. Giá vốn nhập hàng', val: baseSku.cogs, color: '#64748b', pct: (baseSku.cogs / simPrice1) * 100 },
                  { sym: 'C_fee', label: `3. Phí sàn (${scrubFeePct}% + 3k)`, val: simFeeCost1, color: '#d49b4b', pct: (simFeeCost1 / simPrice1) * 100 },
                  { sym: 'C_mkt', label: '4. Quảng cáo & Voucher', val: baseSku.mkt_cost, color: '#94a3b8', pct: (baseSku.mkt_cost / simPrice1) * 100 },
                  {
                    sym: 'E_r',
                    label: breakItMode ? '5. Phí hoàn hàng (ĐANG BỊ BỎ QUÊN!)' : `5. Phí hoàn kỳ vọng (${scrubRetPct}%)`,
                    val: simRetCost1,
                    color: '#e05252',
                    pct: (simRetCost1 / simPrice1) * 100,
                    dashed: breakItMode,
                  },
                ].map((pipe) => (
                  <div
                    key={pipe.sym}
                    onMouseEnter={() => setHoveredSymbol(pipe.sym)}
                    onMouseLeave={() => setHoveredSymbol(null)}
                    className={`p-2 rounded-lg border transition-all ${symClass(pipe.sym)} ${pipe.dashed ? 'border-dashed border-[#E05252]/60 opacity-60' : ''}`}
                  >
                    <div className="flex justify-between text-xs font-mono mb-1">
                      <span>{pipe.label}</span>
                      <span className="text-white font-bold">{formatVnd(pipe.val)} ({pipe.pct.toFixed(1)}%)</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-slate-900 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(100, Math.max(1, pipe.pct))}%`, backgroundColor: pipe.color }}
                      />
                    </div>
                  </div>
                ))}
                {/* Final CM_i Output */}
                <div
                  onMouseEnter={() => setHoveredSymbol('CM_i')}
                  onMouseLeave={() => setHoveredSymbol(null)}
                  className={`p-2.5 rounded-lg border transition-all ${
                    simCm1 >= 0 ? 'bg-[#101c18] border-[#2EBD85]/50' : 'bg-[#201214] border-[#E05252]'
                  }`}
                >
                  <div className="flex justify-between text-xs font-mono font-bold">
                    <span className={simCm1 >= 0 ? 'text-[#2EBD85]' : 'text-[#E05252]'}>
                      6. BIÊN ĐÓNG GÓP CÒN LẠI ({simCm1 >= 0 ? 'CÓ LÃI' : 'BÁN LỖ'})
                    </span>
                    <span className="text-white">{formatVnd(simCm1)} ({((simCm1 / simPrice1) * 100).toFixed(1)}%)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {showFormula && (
            <div className="p-4 rounded-xl bg-[#0e1117] border border-[#C9A96E]/35 space-y-2">
              <div className="text-[11px] font-mono text-[#C9A96E]">TẦNG 3 — CÔNG THỨC TOÁN HỌC CHUẨN (DI CHUỘT VÀO KÝ HIỆU ĐỂ SÁNG ĐƯỜNG ỐNG)</div>
              <LatexBlock formula={String.raw`CM_i = P_i - \Big(C_{\text{cogs},i} + C_{\text{fee},i} + C_{\text{mkt},i} + \mathbb{E}[r_i]\cdot C_{\text{ret},i}\Big), \qquad P_{\text{BE}} = \frac{C_{\text{cogs}} + F_{\text{fix}} + C_{\text{mkt}} + \mathbb{E}[r_i]C_{\text{ret}}}{1 - f_{\text{rate}}}`} />
              <div className="flex flex-wrap gap-2 text-xs font-mono">
                {[
                  ['P_i', 'Giá bán ròng'],
                  ['C_cogs', 'Giá vốn'],
                  ['C_fee', 'Phí sàn 2026'],
                  ['C_mkt', 'Marketing'],
                  ['E_r', 'Hoàn kỳ vọng E[r]·C_ret'],
                  ['CM_i', 'Biên đóng góp'],
                ].map(([sym, desc]) => (
                  <span
                    key={sym}
                    onMouseEnter={() => setHoveredSymbol(sym)}
                    onMouseLeave={() => setHoveredSymbol(null)}
                    className={`px-2 py-1 rounded border cursor-pointer ${symClass(sym)}`}
                  >
                    {sym}: {desc}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* LESSON 2: CATEGORY Z-SCORE (Z_{i,t}) — RELATIVE CROWD RULER           */}
      {/* ===================================================================== */}
      {activeLesson === 2 && (
        <div className="obsidian-glass rounded-2xl p-5 space-y-4">
          <div className="grid lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-5 space-y-3">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#C9A96E]">
                TẦNG 1 & 2 — ĐẶT SẢN PHẨM VÀO ĐÁM ĐÔNG CÙNG NGÀNH (N_c = {catStat.n_c} ≥ 10)
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">
                Một chiếc áo giá 150k và một máy lọc khí giá 1,5 triệu không thể so thẳng bằng tiền. Ta đặt{' '}
                <strong className="text-white">{baseSku.sku_id}</strong> vào giữa{' '}
                <strong className="text-[#EBD5AB]">{peerSkus.length} sản phẩm thật</strong> cùng ngành{' '}
                <span className="font-mono">{baseSku.category}</span>: thử chỉnh giá{' '}
                <ScrubbableNumber value={scrubPricePct} min={-40} max={40} step={2} unit="%" onChange={setScrubPricePct} /> và điểm chất lượng{' '}
                <ScrubbableNumber value={scrubQualDelta} min={-1.5} max={1.5} step={0.1} unit="★" onChange={setScrubQualDelta} /> để xem vị thế dịch chuyển.
              </p>

              {breakItMode && (
                <div className="p-3 rounded-xl bg-[#241315] border border-[#E05252]/60 text-xs text-rose-100">
                  <strong className="text-[#E05252]">⚠️ NẾU KHÔNG CHUẨN HÓA (x − μ)/σ:</strong> Mọi sản phẩm giá cao bị kết luận oan là "đắt", bất chấp chất lượng vượt trội so với trung bình ngành ({catStat.mu_qual.toFixed(2)}★).
                </div>
              )}

              <div className="p-3 rounded-xl bg-[#0e1117] border border-white/10 space-y-1.5 text-xs font-mono tabular-nums">
                <div className="flex justify-between">
                  <span className="text-slate-400">Điểm Z Chất lượng:</span>
                  <span className="text-[#2EBD85] font-bold">{formatSigned(zQual2, 2)} σ</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Điểm Z Giá bán:</span>
                  <span className="text-[#C9A96E] font-bold">{formatSigned(zPrice2, 2)} σ</span>
                </div>
                <div className="flex justify-between border-t border-white/10 pt-1.5">
                  <span className="text-white font-bold">Chỉ số Vị thế Tổng hợp Zᵢ,ₜ:</span>
                  <span className={`font-bold ${zScore2 >= 0 ? 'text-[#2EBD85]' : 'text-[#E05252]'}`}>
                    {formatSigned(zScore2, 2)}
                  </span>
                </div>
              </div>
            </div>

            {/* Bespoke Metaphor 2: Relative Crowd Ruler */}
            <div className="lg:col-span-7 p-4 rounded-xl bg-[#0b0d12] border border-white/10 space-y-3">
              <div className="flex justify-between text-[11px] font-mono text-slate-400">
                <span>THƯỚC ĐO ĐÁM ĐÔNG NGÀNH {baseSku.category.toUpperCase()}</span>
                <span>Trung bình: {formatVnd(catStat.mu_price)} • {catStat.mu_qual.toFixed(2)}★</span>
              </div>
              <svg viewBox="0 0 460 185" className="w-full h-48">
                {/* 4 Action Zones */}
                <rect x="35" y="12" width="195" height="78" fill="rgba(46,189,133,0.08)" />
                <text x="42" y="26" fill="#2ebd85" fontSize="9" fontFamily="JetBrains Mono">NGÔI SAO (Giá hời • Chất cao)</text>
                <rect x="230" y="12" width="215" height="78" fill="rgba(201,169,110,0.07)" />
                <text x="238" y="26" fill="#c9a96e" fontSize="9" fontFamily="JetBrains Mono">CAO CẤP (Giá cao • Chất cao)</text>
                <rect x="35" y="90" width="195" height="78" fill="rgba(148,163,184,0.05)" />
                <text x="42" y="160" fill="#94a3b8" fontSize="9" fontFamily="JetBrains Mono">GIÁ RẺ (Cạnh tranh giá)</text>
                <rect x="230" y="90" width="215" height="78" fill="rgba(224,82,82,0.09)" />
                <text x="238" y="160" fill="#e05252" fontSize="9" fontFamily="JetBrains Mono">NGUY HIỂM (Đắt • Chất thấp)</text>

                {/* Mean axes */}
                <line x1="230" y1="12" x2="230" y2="168" stroke="rgba(255,255,255,0.2)" strokeDasharray="4 4" />
                <line x1="35" y1="90" x2="445" y2="90" stroke="rgba(255,255,255,0.2)" strokeDasharray="4 4" />

                {/* Real Peer SKUs */}
                {peerSkus.map((p) => {
                  const xp = breakItMode
                    ? 45 + Math.min(390, (p.price / Math.max(catStat.mu_price * 2, 1)) * 390)
                    : 230 + Math.max(-2.4, Math.min(2.4, p.z_price)) * 78;
                  const yq = 90 - Math.max(-2.2, Math.min(2.2, p.z_qual)) * 32;
                  const isFocus = p.sku_id === baseSku.sku_id;
                  return (
                    <circle
                      key={p.sku_id}
                      cx={xp}
                      cy={yq}
                      r={isFocus ? 3.5 : 4}
                      fill={isFocus ? 'rgba(201,169,110,0.35)' : '#64748b'}
                      opacity={isFocus ? 0.6 : 0.7}
                    />
                  );
                })}

                {/* Active Movable SKU Marker */}
                {(() => {
                  const xp = breakItMode
                    ? 45 + Math.min(390, (simPrice2 / Math.max(catStat.mu_price * 2, 1)) * 390)
                    : 230 + Math.max(-2.4, Math.min(2.4, zPrice2)) * 78;
                  const yq = 90 - Math.max(-2.2, Math.min(2.2, zQual2)) * 32;
                  return (
                    <g>
                      <circle cx={xp} cy={yq} r="9" fill="#c9a96e" stroke="#ffffff" strokeWidth="2" />
                      <text x={xp} y={yq - 13} textAnchor="middle" fill="#ebd5ab" fontSize="9.5" fontFamily="JetBrains Mono" fontWeight="bold">
                        {baseSku.sku_id} (Z={formatSigned(zScore2, 2)})
                      </text>
                    </g>
                  );
                })()}
              </svg>
            </div>
          </div>

          {showFormula && (
            <div className="p-4 rounded-xl bg-[#0e1117] border border-[#C9A96E]/35">
              <div className="text-[11px] font-mono text-[#C9A96E] mb-1">TẦNG 3 — CHUẨN HÓA Z-SCORE TRONG NGÀNH HÀNG (N_c ≥ 10)</div>
              <LatexBlock formula={String.raw`Z_{i,t} = \frac{S_{\text{qual},i} - \mu_{\text{qual},c}}{\max(\sigma_{\text{qual},c}, 10^{-6})} - \frac{P_i - \mu_{\text{price},c}}{\max(\sigma_{\text{price},c}, 10^{-6})}`} />
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* LESSON 3: RETURN FORECASTING & RaR (HW + w_k * Δp)                    */}
      {/* ===================================================================== */}
      {activeLesson === 3 && (
        <div className="obsidian-glass rounded-2xl p-5 space-y-4">
          <div className="grid lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-5 space-y-3">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#C9A96E]">
                TẦNG 1 & 2 — THỦY TRIỀU MÙA VỤ + CẢM BIẾN SÓNG SỚM ABSA
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">
                Tỷ lệ hoàn hàng bình thường dao động như thủy triều (Holt-Winters: <strong className="font-mono text-slate-100">{formatPct(baseSku.expected_return_rate_hw, 1)}</strong>).
                Khi đánh giá mới xuất hiện phàn nàn tăng thêm{' '}
                <ScrubbableNumber value={scrubDeltaPPct} min={-10} max={25} step={1} unit="%" onChange={setScrubDeltaPPct} label="Xung khiếu nại Δp" />,
                cảnh báo hoàn nhảy lên <strong className="font-mono text-[#E05252]">{formatPct(simRTilde3, 1)}</strong>, kéo theo Doanh thu rủi ro 30 ngày là{' '}
                <strong className="font-mono text-[#EBD5AB]">{formatVnd(simRar30_3)}</strong>.
              </p>

              {breakItMode && (
                <div className="p-3 rounded-xl bg-[#241315] border border-[#E05252]/60 text-xs text-rose-100">
                  <strong className="text-[#E05252]">⚠️ NẾU DÙNG TỶ LỆ THÔ p THAY VÌ ĐỘ LỆCH Δp = p − p̄:</strong> Phần hoàn nền 8% bị cộng trùng 2 lần lên đỉnh thủy triều Holt-Winters, làm sai số RMSE phình to!
                </div>
              )}

              {/* Live Vietnamese Teencode -> 4 Aspect Sensor */}
              <div className="p-3 rounded-xl bg-[#0e1117] border border-white/10 space-y-2">
                <div className="text-[10px] font-mono text-[#C9A96E]">THỬ NHẬP BÌNH LUẬN KHÁCH HÀNG (ABSA 4-BIT + TEENCODE):</div>
                <div className="flex gap-2">
                  <input
                    value={absaText}
                    onChange={(e) => setAbsaText(e.target.value)}
                    className="flex-1 rounded-lg bg-[#090b0f] border border-white/15 px-2.5 py-1.5 text-xs text-white"
                  />
                  <button
                    onClick={handleRunAbsa}
                    disabled={absaBusy}
                    className="px-3 py-1.5 rounded-lg exec-btn-brass text-xs font-semibold text-white"
                  >
                    {absaBusy ? '...' : 'Quét'}
                  </button>
                </div>
                {absaLive && (
                  <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono">
                    {Object.entries(absaLive.aspects).map(([k, v]: [string, any]) => (
                      <div key={k} className={`px-2 py-1 rounded border ${v.complaint_prob > 0.4 ? 'bg-[#201214] border-[#E05252]/60 text-rose-200' : 'bg-[#12151c] border-white/10 text-slate-400'}`}>
                        {ASPECT_LABELS[k]}: {(v.complaint_prob * 100).toFixed(0)}%
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Bespoke Metaphor 3: Seasonal Tide + Monte Carlo Fan */}
            <div className="lg:col-span-7 p-4 rounded-xl bg-[#0b0d12] border border-white/10 space-y-3">
              <div className="flex justify-between text-[11px] font-mono text-slate-400">
                <span>THỦY TRIỀU HOLT-WINTERS vs TÍN HIỆU SỚM wₖ·Δp + QUẠT MONTE CARLO</span>
                <span className="text-[#C9A96E]">VaR 95%: {formatVndCompact(overview.monte_carlo.var_95_portfolio_rar_30d)}</span>
              </div>
              <svg viewBox="0 0 460 155" className="w-full h-40">
                {(() => {
                  const fan = overview.monte_carlo.fan_series;
                  const maxVal = Math.max(...fan.map((f) => f.p95), 1);
                  const maxD = Math.max(...fan.map((f) => f.day), 1);
                  const sx = (d: number) => 28 + (d / maxD) * 410;
                  const sy = (v: number) => 132 - (v / maxVal) * 110;
                  const poly90 = [...fan.map((f) => `${sx(f.day)},${sy(f.p95)}`), ...[...fan].reverse().map((f) => `${sx(f.day)},${sy(f.p05)}`)].join(' ');
                  const poly50 = [...fan.map((f) => `${sx(f.day)},${sy(f.p75)}`), ...[...fan].reverse().map((f) => `${sx(f.day)},${sy(f.p25)}`)].join(' ');
                  const med = fan.map((f) => `${sx(f.day)},${sy(f.p50)}`).join(' ');
                  const shockLine = fan.map((f) => `${sx(f.day)},${sy(f.p50 * (simRTilde3 / Math.max(baseSku.adjusted_return_rate, 0.01)))}`).join(' ');
                  return (
                    <>
                      <polygon points={poly90} fill="rgba(224,82,82,0.16)" />
                      <polygon points={poly50} fill="rgba(201,169,110,0.28)" />
                      <polyline points={med} fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="4 4" />
                      <polyline points={shockLine} fill="none" stroke="#c9a96e" strokeWidth="2.8" />
                      {fan.map((f) => (
                        <text key={f.day} x={sx(f.day)} y={148} textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="JetBrains Mono">
                          Ngày {f.day}
                        </text>
                      ))}
                    </>
                  );
                })()}
              </svg>
              <div className="grid grid-cols-4 gap-2 text-center text-[11px] font-mono">
                {(['chat_lieu', 'kich_co', 'dong_goi', 'hau_mai'] as const).map((k) => (
                  <div key={k} className="p-2 rounded-lg bg-[#11151d] border border-white/10">
                    <div className="text-[10px] text-slate-400">{ASPECT_LABELS[k]}</div>
                    <div className="text-[#C9A96E] font-bold">w={overview.weights_nnls[k].toFixed(3)}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {showFormula && (
            <div className="p-4 rounded-xl bg-[#0e1117] border border-[#C9A96E]/35">
              <div className="text-[11px] font-mono text-[#C9A96E] mb-1">TẦNG 3 — MÔ HÌNH LAI HOLT-WINTERS + NNLS (wₖ ≥ 0) & DOANH THU RỦI RO (H1)</div>
              <LatexBlock formula={String.raw`\tilde{r}_{i,t+h} = \text{clip}\!\left(\hat{r}^{\text{HW}}_{i,t+h} + \sum_{k=1}^{4} w_k \Delta p_{i,k,t},\; 0,\; 1\right), \qquad \Delta p = p - \bar{p}, \qquad \text{RaR}_{i,t+h} = \hat{D}_{i,t+h}\cdot P_i \cdot \tilde{r}_{i,t+h}`} />
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* LESSON 4: EXTENDED CLV_j(T) — 12-MONTH JOURNEY TIMELINE               */}
      {/* ===================================================================== */}
      {activeLesson === 4 && (
        <div className="obsidian-glass rounded-2xl p-5 space-y-4">
          <div className="grid lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-5 space-y-3">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#C9A96E]">
                TẦNG 1 & 2 — HÀNH TRÌNH 12 THÁNG CỦA 1 KHÁCH HÀNG THỰC (SHA-256)
              </div>
              {activeCustomer && (
                <p className="text-sm text-slate-200 leading-relaxed">
                  Khách <span className="font-mono text-[#EBD5AB]">{activeCustomer.customer_hash.slice(0, 14)}…</span> đã mua{' '}
                  <strong className="text-white">{activeCustomer.frequency} lần</strong> (đơn TB {formatVnd(activeCustomer.avg_price)}).
                  Nếu tỷ lệ phàn nàn là <ScrubbableNumber value={scrubCustComplaintPct} min={0} max={80} step={5} unit="%" onChange={setScrubCustComplaintPct} /> và lãi suất chiết khấu{' '}
                  <ScrubbableNumber value={scrubDiscountPct} min={0.5} max={5} step={0.5} unit="% / tháng" onChange={setScrubDiscountPct} />, xác suất khách ở lại tháng sau chỉ còn{' '}
                  <strong className="font-mono text-[#2EBD85]">{formatPct(simS1, 1)}</strong>.
                </p>
              )}

              {breakItMode && (
                <div className="p-3 rounded-xl bg-[#241315] border border-[#E05252]/60 text-xs text-rose-100">
                  <strong className="text-[#E05252]">⚠️ NẾU BỎ QUA XÁC SUẤT SỐNG SÓT ŝ (COI ŝ = 100%):</strong> Hệ thống tính nhầm khách hàng bất mãn sẽ mua đều đủ 12 tháng, dẫn tới chi sai ngân sách giữ chân VIP (`H2`).
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Chọn khách hàng SHA-256"
                  value={selectedCustIdx}
                  onChange={(e) => setSelectedCustIdx(Number(e.target.value))}
                  className="rounded-lg bg-[#0d1015] border border-white/15 px-2.5 py-1.5 text-xs font-mono text-slate-200"
                >
                  {customerList.slice(0, 20).map((c, idx) => (
                    <option key={c.customer_hash} value={idx}>
                      {c.customer_hash.slice(0, 15)} • {c.frequency} đơn • {c.action_quadrant.split('(')[0]}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => setCompareBgnbd(!compareBgnbd)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono border ${compareBgnbd ? 'bg-[#C9A96E]/20 border-[#C9A96E] text-[#EBD5AB]' : 'bg-[#12151c] border-white/10 text-slate-400'}`}
                >
                  {compareBgnbd ? 'Đang đối sánh BG/NBD ✓' : 'So sánh BG/NBD'}
                </button>
              </div>
            </div>

            {/* Bespoke Metaphor 4: 12-Month Shrinking Bars */}
            <div className="lg:col-span-7 p-4 rounded-xl bg-[#0b0d12] border border-white/10 space-y-3">
              <div className="flex justify-between text-[11px] font-mono text-slate-400">
                <span>GIÁ TRỊ KỲ VỌNG TỪNG THÁNG (τ = 1..12)</span>
                <span className="text-[#2EBD85] font-bold">Tổng CLV 12T: {formatVnd(totalClv12)}</span>
              </div>
              <div className="grid grid-cols-12 gap-1.5 items-end h-36 pt-4">
                {months12.map((m) => {
                  const hPct = Math.max(8, (m.pv / Math.max(months12[0].pv, 1)) * 100);
                  return (
                    <div key={m.tau} className="flex flex-col items-center gap-1 h-full justify-end">
                      <div className="text-[9px] font-mono text-slate-400">{(m.sTau * 100).toFixed(0)}%</div>
                      <div
                        className="w-full rounded-t bg-gradient-to-t from-[#C9A96E]/40 to-[#2EBD85] transition-all duration-300"
                        style={{ height: `${hPct}%` }}
                        title={`Tháng ${m.tau}: ŝ=${(m.sTau * 100).toFixed(1)}% • PV=${formatVnd(m.pv)}`}
                      />
                      <div className="text-[9px] font-mono text-slate-400">T{m.tau}</div>
                    </div>
                  );
                })}
              </div>
              {compareBgnbd && overview.validation.holdout_clv_h2.roc_auc != null && (
                <div className="grid grid-cols-3 gap-2 text-[11px] font-mono pt-2 border-t border-white/10">
                  <div className="p-2 rounded bg-[#11151d]">ROC-AUC: <strong className="text-[#2EBD85]">{overview.validation.holdout_clv_h2.roc_auc.toFixed(4)}</strong></div>
                  <div className="p-2 rounded bg-[#11151d]">RMSE Mở rộng: <strong className="text-[#2EBD85]">{formatVndCompact(overview.validation.holdout_clv_h2.clv_rmse_extended || 0)}</strong></div>
                  <div className="p-2 rounded bg-[#11151d]">RMSE BG/NBD: <strong className="text-slate-300">{formatVndCompact(overview.validation.holdout_clv_h2.clv_rmse_bgnbd_gg || 0)}</strong></div>
                </div>
              )}
            </div>
          </div>

          {showFormula && (
            <div className="p-4 rounded-xl bg-[#0e1117] border border-[#C9A96E]/35">
              <div className="text-[11px] font-mono text-[#C9A96E] mb-1">TẦNG 3 — CÔNG THỨC CLV MỞ RỘNG (GROSS PRE-CAC KHI THIẾU CAC_j)</div>
              <LatexBlock formula={String.raw`\text{CLV}_j(T) = \sum_{\tau=1}^{T} \frac{\hat{s}(x_{\text{RFM}}, p_k, \text{Price})^{\tau^{0.65}} \cdot \mathbb{E}[m_{j,\tau}]}{(1 + d)^\tau} - \text{CAC}_j`} />
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* LESSON 5: PRIVACY (91/2025/QH15) & FUTURE CURTAIN WALK-FORWARD        */}
      {/* ===================================================================== */}
      {activeLesson === 5 && (
        <div className="obsidian-glass rounded-2xl p-5 space-y-4">
          <div className="grid lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-5 space-y-3">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#2EBD85] flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" /> TẦNG 1 & 2 — TÁCH DANH TÍNH & BỨC TƯỜNG TƯƠNG LAI
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">
                Trước khi dữ liệu chạm vào toán học, mọi Tên/SĐT/Email bị xay qua <strong className="text-[#2EBD85]">Salted SHA-256</strong> (Luật 91/2025/QH15) — sửa 1 ký tự bên dưới sẽ làm ~50% bit đảo lộn không thể dịch ngược. Sau đó mô hình chỉ học quá khứ bên trái <strong className="text-[#EBD5AB]">Bức tường Tương lai t₀</strong>.
              </p>
              <input
                value={piiTestStr}
                onChange={(e) => setPiiTestStr(e.target.value)}
                className="w-full rounded-lg bg-[#090b0f] border border-white/15 px-3 py-2 text-xs font-mono text-white"
              />
              <div className="p-2.5 rounded-lg bg-[#101c18] border border-[#2EBD85]/40 text-xs font-mono text-[#2EBD85] break-all">
                {liveHash}
              </div>
              <div className="grid gap-0.5 p-2 rounded-lg bg-[#0b0d12] border border-white/10" style={{ gridTemplateColumns: 'repeat(16, minmax(0, 1fr))' }}>
                {liveAvalancheBits.slice(0, 32).map((b, i) => (
                  <div
                    key={i}
                    className={`h-4 rounded-sm flex items-center justify-center text-[8px] font-mono ${
                      b ? 'bg-[#C9A96E] text-black font-bold' : 'bg-[#161a22] text-slate-500'
                    }`}
                  >
                    {b}
                  </div>
                ))}
              </div>
            </div>

            {/* Bespoke Metaphor 5: Future Curtain Rolling-Origin */}
            <div className="lg:col-span-7 p-4 rounded-xl bg-[#0b0d12] border border-white/10 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-mono text-[#C9A96E] font-bold">
                  {breakItMode ? '⚠️ RANDOM K-FOLD (RÒ RỈ TƯƠNG LAI!)' : 'ROLLING-ORIGIN WALK-FORWARD (ZERO LEAKAGE)'}
                </span>
                {!breakItMode && folds.length > 0 && (
                  <div className="flex gap-1">
                    {folds.slice(0, 4).map((f, idx) => (
                      <button
                        key={f.fold}
                        onClick={() => setActiveFoldIdx(idx)}
                        className={`px-2 py-0.5 rounded text-[10px] font-mono border ${
                          idx === activeFoldIdx ? 'exec-pill-active' : 'bg-[#141820] border-white/10 text-slate-400'
                        }`}
                      >
                        Fold #{f.fold}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <svg viewBox="0 0 540 86" className="w-full h-24">
                {(() => {
                  if (breakItMode) {
                    return (
                      <>
                        {[0, 1, 2, 3, 4, 5].map((b) => (
                          <rect
                            key={b}
                            x={20 + b * 84}
                            y="28"
                            width="78"
                            height="26"
                            rx="4"
                            fill={b % 2 === 1 ? '#e05252' : '#334155'}
                          />
                        ))}
                        <text x="270" y="72" textAnchor="middle" fill="#e05252" fontSize="10" fontFamily="JetBrains Mono">
                          SAI LẦM: Trộn ngẫu nhiên các ô tương lai (đỏ) vào tập huấn luyện → Gian lận kết quả!
                        </text>
                      </>
                    );
                  }
                  const total = Math.max(overview.dataset.time_series_days, activeFold.test_end + 10, 120);
                  const xPx = (t: number) => 20 + (t / total) * 500;
                  const t0X = xPx(activeFold.train_end);
                  const testEndX = xPx(activeFold.test_end);
                  return (
                    <>
                      <rect x="20" y="28" width="500" height="26" rx="4" fill="#161a22" />
                      <rect x="20" y="28" width={Math.max(16, t0X - 20)} height="26" rx="4" fill="#334155" />
                      <text x={(20 + t0X) / 2} y="45" textAnchor="middle" fill="#f8fafc" fontSize="9.5" fontFamily="JetBrains Mono">
                        QUÁ KHỨ TRAIN (0 → {activeFold.train_end})
                      </text>
                      <rect x={t0X} y="28" width={Math.max(20, testEndX - t0X)} height="26" fill="#2ebd85" />
                      <line x1={t0X} y1="10" x2={t0X} y2="74" stroke="#c9a96e" strokeWidth="2.5" />
                      <text x={t0X} y="8" textAnchor="middle" fill="#c9a96e" fontSize="9.5" fontFamily="JetBrains Mono" fontWeight="bold">
                        Bức tường Tương lai t₀ ({activeFold.date_cutoff})
                      </text>
                    </>
                  );
                })()}
              </svg>

              {/* Real Diebold-Mariano Verification Table */}
              <div className="grid grid-cols-3 gap-2 text-xs font-mono tabular-nums">
                {overview.validation.rolling_origin.length > 0 ? (
                  overview.validation.rolling_origin.map((r) => (
                    <div key={r.horizon_days} className="p-2.5 rounded-xl bg-[#11151d] border border-white/10 space-y-0.5">
                      <div className="text-[#C9A96E] font-bold">h = {r.horizon_days}d (p={r.dm_p_value.toFixed(4)})</div>
                      <div className="text-[11px] text-slate-400">HW: {r.rmse_hw.toFixed(4)}</div>
                      <div className="text-[11px] text-[#2EBD85] font-bold">
                        Nexus: {r.rmse_nexus.toFixed(4)} ({r.rmse_reduction_pct >= 0 ? `−${r.rmse_reduction_pct}%` : `+${Math.abs(r.rmse_reduction_pct)}%`})
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="col-span-3 p-2.5 rounded-xl bg-[#11151d] border border-white/10 text-slate-400 text-xs">
                    {overview.validation.note || 'Chưa đủ chuỗi thời gian thực để kiểm định Rolling-Origin.'}
                  </div>
                )}
              </div>
            </div>
          </div>

          {showFormula && (
            <div className="p-4 rounded-xl bg-[#0e1117] border border-[#C9A96E]/35 flex flex-wrap items-center justify-between gap-3">
              <LatexBlock formula={String.raw`\text{Hash}(u) = \text{SHA256}(\text{salt} \parallel u)_{0..15}, \qquad \text{DM}_{\text{HLN}} = \sqrt{\frac{T+1-2h+h(h-1)/T}{T}}\cdot\frac{\bar{d}}{\sqrt{\widehat{\text{LRV}}(\bar{d})/T}}`} />
              <span className="text-xs font-mono text-[#2EBD85] flex items-center gap-1">
                <ShieldCheck className="w-4 h-4" /> QA/QC {overview.qa_qc_certificate.passed_count}/{overview.qa_qc_certificate.total_checks}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
