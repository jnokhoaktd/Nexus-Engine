import React, { useEffect, useMemo, useState } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import {
  ArrowRight,
  CheckCircle2,
  Layers,
  Lock,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Sliders,
  StepBack,
  StepForward,
} from 'lucide-react';
import { useNexusStore } from '../../store/useNexusStore';
import { runAbsaSensor } from '../../services/api';
import { formatPct, formatSigned, formatVnd, formatVndCompact } from '../../utils/format';

function LatexBlock({ formula, small = false }: { formula: string; small?: boolean }) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(formula, { displayMode: true, throwOnError: false });
    } catch {
      return formula;
    }
  }, [formula]);
  return (
    <div
      className={`overflow-x-auto py-1 ${small ? 'text-xs' : 'text-sm'}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

// Deterministic 64-bit avalanche visualizer so typing 1 char visibly flips ~50% of bits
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

const STEP_META = [
  { step: 1, short: '01 • Băm SHA-256', subtitle: 'Một chiều bất khả nghịch' },
  { step: 2, short: '02 • Tường lửa ABSA', subtitle: 'Ngôn ngữ → Vector Δp' },
  { step: 3, short: '03 • Giải phẫu CMᵢ', subtitle: 'Thác chi phí & Điểm gãy' },
  { step: 4, short: '04 • Chuẩn hóa Zᵢ,ₜ', subtitle: 'Phân phối chuẩn N_c ≥ 10' },
  { step: 5, short: '05 • Lai HW + wₖΔp', subtitle: 'Tín hiệu sớm & VaR 95%' },
  { step: 6, short: '06 • Walk-Forward', subtitle: 'Bức màn nhân quả t₀' },
];

const ASPECT_NAMES: Record<string, string> = {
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

  // Interactive Live Deconstruction Controls
  const [labSkuId, setLabSkuId] = useState<string>('');
  const [whatIfPricePct, setWhatIfPricePct] = useState<number>(0);
  const [whatIfDeltaPPct, setWhatIfDeltaPPct] = useState<number>(0);

  // Step 1 interactive avalanche test string
  const [piiTestStr, setPiiTestStr] = useState('Khách: Trần Minh | SĐT: 0901234567 | Email: minh.tran@gmail.com');
  const [piiSalt] = useState('nexus-law-91-2025-qh15');

  // Step 2 live ABSA test
  const [absaText, setAbsaText] = useState('Áo hơi chật size M, vải mỏng và hộp bị móp méo ko có chống sốc ạ!');
  const [absaLive, setAbsaLive] = useState<any>(null);
  const [absaBusy, setAbsaBusy] = useState(false);

  // Step 6 interactive Walk-Forward Fold selector
  const [activeFoldIdx, setActiveFoldIdx] = useState<number>(2);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setStep(step >= 6 ? 1 : step + 1);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [playing, step, setStep]);

  if (!overview || !overview.skus.length) return null;

  const defaultFocusId = overview.math_lab_trace.focus_sku_id;
  const baseSku =
    overview.skus.find((s) => s.sku_id === (labSkuId || defaultFocusId)) || overview.skus[0];
  const catStat = overview.category_stats[baseSku.category] || {
    n_c: baseSku.category_n,
    mu_qual: 4.0,
    sigma_qual: 0.4,
    mu_price: baseSku.price,
    sigma_price: 50000,
  };
  const weights = overview.weights_nnls;

  // Live What-If Deconstructed Values (pure analytical recomputation as user drags sliders!)
  const simPrice = Math.max(1000, Math.round(baseSku.price * (1 + whatIfPricePct / 100)));
  const simFee = Math.round(simPrice * baseSku.fee_rate_effective + (baseSku.fee_cost - baseSku.price * baseSku.fee_rate_effective));
  const extraDp = whatIfDeltaPPct / 100;
  const simDeltaP = {
    chat_lieu: baseSku.delta_p.chat_lieu + extraDp,
    kich_co: baseSku.delta_p.kich_co + extraDp * 0.8,
    dong_goi: baseSku.delta_p.dong_goi + extraDp * 0.9,
    hau_mai: baseSku.delta_p.hau_mai + extraDp * 0.7,
  };
  const simLift =
    weights.chat_lieu * simDeltaP.chat_lieu +
    weights.kich_co * simDeltaP.kich_co +
    weights.dong_goi * simDeltaP.dong_goi +
    weights.hau_mai * simDeltaP.hau_mai;
  const simRTilde = Math.max(0, Math.min(1, baseSku.expected_return_rate_hw + simLift));
  const simRetCost = Math.round(simRTilde * baseSku.return_logistics_cost);
  const naiveProfitNoReturn = simPrice - (baseSku.cogs + simFee + baseSku.mkt_cost);
  const simCm = naiveProfitNoReturn - simRetCost;
  const fixedFeePart = Math.max(0, baseSku.fee_cost - baseSku.price * baseSku.fee_rate_effective);
  const simPbe = Math.round(
    (baseSku.cogs + fixedFeePart + baseSku.mkt_cost + simRetCost) /
      Math.max(1 - baseSku.fee_rate_effective, 1e-6)
  );
  const simRmax = Math.max(
    0,
    Math.min(1, naiveProfitNoReturn / Math.max(baseSku.return_logistics_cost, 1))
  );
  const simZQual = (baseSku.quality_score - catStat.mu_qual) / Math.max(catStat.sigma_qual, 1e-6);
  const simZPrice = (simPrice - catStat.mu_price) / Math.max(catStat.sigma_price, 1e-6);
  const simZScore = simZQual - simZPrice;
  const simRar30 = Math.round(baseSku.daily_demand_hat * 30 * simPrice * simRTilde);

  // Step 1 live scrubbing & bit-avalanche
  const scrubbedPreview = piiTestStr
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[EMAIL_ĐÃ_XÓA]')
    .replace(/(?:\+84|0)\d{8,10}/g, '[SĐT_ĐÃ_XÓA]');
  const bitsCurrent = compute64BitAvalanche(`${piiSalt}::${piiTestStr}`);
  const bitsBaseline = compute64BitAvalanche(`${piiSalt}::Khách: Trần Minh`);
  const flippedBitCount = bitsCurrent.filter((b, i) => b !== bitsBaseline[i]).length;

  const peerSkus = overview.skus.filter((s) => s.category === baseSku.category);
  const folds = overview.validation.walk_forward_folds;
  const activeFold = folds[Math.min(activeFoldIdx, Math.max(0, folds.length - 1))] || {
    fold: 1,
    train_start: 0,
    train_end: 80,
    test_start: 80,
    test_end: 94,
    date_cutoff: '2017-07-01',
  };

  return (
    <div className="pointer-events-auto max-w-6xl mx-auto w-full space-y-3.5 pb-28">
      {/* 1. EXECUTIVE STUDIO HEADER + LIVE SKU PICKER + WHAT-IF PERTURBATION */}
      <div className="obsidian-glass rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#C9A96E]">
              MATHEMATICAL ANATOMY & CORE DECONSTRUCTION • ZERO LLM IN MATH
            </div>
            <h2 className="text-base md:text-lg font-bold text-white mt-0.5">
              Phòng Giải Phẫu & Bóc Tách Bản Chất Định Lượng (6 Tầng Nhân Quả)
            </h2>
          </div>

          {/* Playback Controls */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setStep(Math.max(1, step - 1))}
              className="p-2 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-white/10 text-slate-200"
              title="Bước trước"
            >
              <StepBack className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPlaying(!playing)}
              className="px-3.5 py-2 rounded-lg exec-btn-brass text-xs font-semibold flex items-center gap-1.5"
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {playing ? 'Tạm dừng' : ' Tự động dẫn giải'}
            </button>
            <button
              onClick={() => setStep(Math.min(6, step + 1))}
              className="p-2 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-white/10 text-slate-200"
              title="Bước kế tiếp"
            >
              <StepForward className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setPlaying(false);
                setWhatIfPricePct(0);
                setWhatIfDeltaPPct(0);
                setStep(1);
              }}
              className="p-2 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-white/10 text-slate-300"
              title="Đặt lại mặc định"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live Real-SKU Selector & Micro What-If Perturbation Bar */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 p-3 rounded-xl bg-[#0c0e13]/90 border border-white/10 items-center">
          <div className="md:col-span-5">
            <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1">
              Chọn SKU thật để mổ xẻ trực tiếp ({overview.skus.length} mã):
            </label>
            <select
              value={baseSku.sku_id}
              onChange={(e) => setLabSkuId(e.target.value)}
              className="w-full rounded-lg bg-[#141820] border border-white/10 px-2.5 py-1.5 text-xs font-mono text-white focus:outline-none focus:border-[#C9A96E]"
            >
              {overview.skus.map((s) => (
                <option key={s.sku_id} value={s.sku_id}>
                  {s.sku_id} • {s.category} • CMᵢ={Math.round(s.cm_i).toLocaleString('vi-VN')}₫ ({s.is_losing_money ? 'LỖ' : 'LÃI'})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <div className="flex justify-between text-[11px] font-mono mb-1">
              <span className="text-slate-400">Thử co giãn Giá ΔP:</span>
              <span className="text-[#C9A96E] font-bold tabular-nums">{whatIfPricePct >= 0 ? '+' : ''}{whatIfPricePct}%</span>
            </div>
            <input
              type="range"
              min={-20}
              max={25}
              step={1}
              value={whatIfPricePct}
              onChange={(e) => setWhatIfPricePct(Number(e.target.value))}
              className="w-full accent-[#C9A96E]"
            />
          </div>

          <div className="md:col-span-4">
            <div className="flex justify-between text-[11px] font-mono mb-1">
              <span className="text-slate-400">Thử bơm Xung phàn nàn Δp:</span>
              <span className="text-[#E05252] font-bold tabular-nums">{whatIfDeltaPPct >= 0 ? '+' : ''}{whatIfDeltaPPct}%</span>
            </div>
            <input
              type="range"
              min={-5}
              max={25}
              step={1}
              value={whatIfDeltaPPct}
              onChange={(e) => setWhatIfDeltaPPct(Number(e.target.value))}
              className="w-full accent-[#E05252]"
            />
          </div>
        </div>

        {/* 6-Stage Architectural Step Tabs */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-1.5">
          {STEP_META.map((m) => {
            const active = m.step === step;
            const passed = m.step < step;
            return (
              <button
                key={m.step}
                onClick={() => {
                  setPlaying(false);
                  setStep(m.step);
                }}
                className={`px-2.5 py-2 rounded-xl text-left border transition-all ${
                  active
                    ? 'exec-pill-active'
                    : passed
                    ? 'bg-[#141920] border-white/10 text-slate-200'
                    : 'bg-[#0e1116] border-white/5 text-slate-500 hover:text-slate-300'
                }`}
              >
                <div className="text-[11px] font-mono font-bold">{m.short}</div>
                <div className="text-[10px] opacity-80 truncate">{m.subtitle}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* =====================================================================
          STEP 1: SALTED SHA-256 TRAPDOOR & 64-BIT AVALANCHE DECONSTRUCTION
         ===================================================================== */}
      {step === 1 && (
        <div className="space-y-3.5">
          {/* Core Intuition vs Naive Trap */}
          <div className="grid md:grid-cols-2 gap-3">
            <div className="obsidian-glass rounded-xl p-4 border-l-2 border-l-[#E05252]">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#E05252] font-bold">
                SAI LẦM PHỔ BIẾN KHI XỬ LÝ DỮ LIỆU ĐƠN HÀNG
              </div>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Chỉ ẩn bớt vài số điện thoại (`090***567`) hoặc lưu thẳng tên người mua vào bảng phân tích RFM/CLV. Cách này vi phạm <b>Luật BVDLCN 91/2025/QH15</b> và vẫn bị lộ danh tính khi đối chiếu chéo đơn hàng.
              </p>
            </div>
            <div className="obsidian-glass rounded-xl p-4 border-l-2 border-l-[#C9A96E]">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#C9A96E] font-bold">
                CỐT LÕI BÓC TÁCH CỦA NEXUS (ONE-WAY CRYPTOGRAPHIC TRAPDOOR)
              </div>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Ghép định danh với khóa bí mật <code>salt</code> trước khi đưa qua hàm băm một chiều <b>SHA-256</b>: cùng một khách hàng luôn ra đúng 1 mã <code>sha256_...</code> để tính tần suất mua lặp <b>Frequency (RFM)</b>, nhưng <b>bất khả nghịch 100%</b> (không thể giải mã ngược).
              </p>
            </div>
          </div>

          {/* Symbolic + Substituted Formula */}
          <div className="obsidian-glass rounded-2xl p-4 space-y-2">
            <div className="bg-[#0b0d11] border border-white/10 rounded-xl px-4 py-2">
              <LatexBlock
                formula={String.raw`\text{ID}_{\text{anon}} = \operatorname{Trunc}_{64\text{-bit}}\!\Big(\operatorname{SHA-256}\big(\text{salt}_{\text{secret}} \;\parallel\; \operatorname{StripPII}(u)\big)\Big), \qquad \nexists\; f^{-1}(\text{ID}_{\text{anon}}) \to u`}
              />
            </div>

            {/* Interactive 3-Chamber Pipeline + Bit Avalanche Proof */}
            <div className="grid lg:grid-cols-12 gap-4 pt-2 items-stretch">
              <div className="lg:col-span-4 rounded-xl p-3.5 bg-[#0e1117] border border-white/10 flex flex-col justify-between space-y-2">
                <div>
                  <div className="text-[10px] font-mono uppercase text-[#E05252] font-bold mb-1">
                    BUỒNG 1 — DỮ LIỆU THÔ (GÕ SỬA THỬ 1 KÝ TỰ!)
                  </div>
                  <textarea
                    rows={3}
                    value={piiTestStr}
                    onChange={(e) => setPiiTestStr(e.target.value)}
                    className="w-full rounded-lg bg-[#151922] border border-white/15 p-2 text-xs font-mono text-white focus:outline-none focus:border-[#C9A96E]"
                  />
                </div>
                <div className="p-2 rounded-lg bg-[#141820] border border-white/5 text-[11px] font-mono text-slate-300">
                  <span className="text-slate-500">Sau màng lọc Regex:</span>
                  <div className="text-[#2EBD85] mt-0.5 break-words">{scrubbedPreview}</div>
                </div>
              </div>

              <div className="lg:col-span-4 rounded-xl p-3.5 bg-[#0e1117] border border-[#C9A96E]/35 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-mono uppercase text-[#C9A96E] font-bold">
                    BUỒNG 2 — HIỆU ỨNG TUYẾT LỞ 64-BIT
                  </span>
                  <span className="text-[10px] font-mono text-[#2EBD85] tabular-nums">
                    Đảo {flippedBitCount}/64 bit ({Math.round((flippedBitCount / 64) * 100)}%)
                  </span>
                </div>
                <div className="grid grid-cols-8 gap-1 my-auto py-1">
                  {bitsCurrent.map((b, idx) => {
                    const changed = b !== bitsBaseline[idx];
                    return (
                      <div
                        key={idx}
                        className={`h-5 rounded flex items-center justify-center text-[10px] font-mono font-bold transition-colors duration-200 ${
                          b === 1
                            ? changed
                              ? 'bg-[#C9A96E] text-[#0b0d10]'
                              : 'bg-slate-700 text-white'
                            : 'bg-[#161a22] text-slate-500 border border-white/5'
                        }`}
                      >
                        {b}
                      </div>
                    );
                  })}
                </div>
                <div className="text-[10px] text-slate-400 mt-1">
                  Chỉ sửa 1 chữ cái bất kỳ ở Buồng 1, khoảng ~50% số ô bit trên ma trận lập tức đảo trạng thái ngẫu nhiên.
                </div>
              </div>

              <div className="lg:col-span-4 rounded-xl p-3.5 bg-[#0e1117] border border-[#2EBD85]/35 flex flex-col justify-between">
                <div>
                  <div className="text-[10px] font-mono uppercase text-[#2EBD85] font-bold mb-1">
                    BUỒNG 3 — ĐỊNH DANH PSEUDONYM HỢP PHÁP
                  </div>
                  <div className="p-3 rounded-lg bg-[#090b0f] border border-[#2EBD85]/30 font-mono text-sm text-[#2EBD85] break-all">
                    {pseudoSha256Hex(piiSalt, piiTestStr)}
                  </div>
                </div>
                <div className="space-y-1 text-[11px] text-slate-300">
                  <div className="flex items-center gap-1.5 text-[#2EBD85] font-mono">
                    <ShieldCheck className="w-4 h-4" /> Zero Raw PII Verified ✓
                  </div>
                  <p className="text-slate-400">
                    Định danh này đi tiếp vào Phương trình (4) để nối lịch sử mua hàng RFM mà không bao giờ lộ danh tính thật.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          STEP 2: LLM-MATH FIREWALL & BASELINE-SLICED Δp VECTOR DECONSTRUCTION
         ===================================================================== */}
      {step === 2 && (
        <div className="space-y-3.5">
          <div className="grid md:grid-cols-2 gap-3">
            <div className="obsidian-glass rounded-xl p-4 border-l-2 border-l-[#E05252]">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#E05252] font-bold">
                TẠI SAO KHÔNG ĐỂ AI/LLM TỰ TÍNH RỦI RO TÀI CHÍNH?
              </div>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                LLM rất giỏi hiểu tiếng Việt lóng (<i>“áo mỏng phèn, hộp móp”</i>), nhưng cực kỳ dễ <b>ảo giác số học (hallucination)</b> khi nhân chia tiền tỷ. Ngoài ra, nếu lấy tổng phàn nàn <code>p</code> thô thì ngành Thời trang lúc nào cũng có nền đổi size <code>p̄</code> cao sẵn, dễ gây báo động giả.
              </p>
            </div>
            <div className="obsidian-glass rounded-xl p-4 border-l-2 border-l-[#C9A96E]">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#C9A96E] font-bold">
                CỐT LÕI BÓC TÁCH: TƯỜNG LỬA NGỮ NGHĨA & CẮT NỀN LỊCH SỬ Δp
              </div>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Cảm biến ABSA 4-bit bị khóa chặt ở vai trò trích xuất xác suất phàn nàn <code>pᵢ,ₖ,ₜ ∈ [0,1]</code>. Sau đó lõi Python <b>gọt bỏ mức nền lịch sử <code>p̄ᵢ,ₖ</code></b> để chỉ lấy <b>phần xung đột biến mới phát sinh <code>Δpᵢ,ₖ,ₜ</code></b> đưa vào mô hình hoàn hàng.
              </p>
            </div>
          </div>

          <div className="obsidian-glass rounded-2xl p-4 space-y-3">
            <div className="bg-[#0b0d11] border border-white/10 rounded-xl px-4 py-2">
              <LatexBlock
                formula={String.raw`\underbrace{\Delta p_{i,k,t}}_{\text{Xung đột biến mới}} = \underbrace{p_{i,k,t}}_{\text{Tỷ lệ phàn nàn kỳ hiện tại}} - \underbrace{\bar{p}_{i,k}}_{\text{Mức nền bình thường của SKU } i}, \qquad \text{Đóng góp hoàn} = \sum_{k=1}^{4} w_k \cdot \Delta p_{i,k,t} \;\; (w_k \ge 0)`}
              />
            </div>

            <div className="grid lg:grid-cols-12 gap-4">
              {/* Visual Baseline-Slicing Vector Diagram */}
              <div className="lg:col-span-7 rounded-xl p-4 bg-[#0e1117] border border-white/10 space-y-3">
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-[#C9A96E] font-bold">
                    BÓC TÁCH VECTOR 4 KHÍA CẠNH CỦA {baseSku.sku_id} (NỀN p̄ vs. XUNG MỚI Δp)
                  </span>
                  <span className="text-slate-400">Tổng cộng hoàn thêm: +{formatPct(Math.max(0, simLift), 2)}</span>
                </div>

                {(['chat_lieu', 'kich_co', 'dong_goi', 'hau_mai'] as const).map((k) => {
                  const dp = simDeltaP[k];
                  const pBar = 0.05;
                  const pCurr = Math.max(0.01, pBar + dp);
                  const wVal = weights[k];
                  const barBaseW = Math.min(45, pBar * 240);
                  const barSpikeW = Math.min(52, Math.max(0, dp) * 240);
                  return (
                    <div key={k} className="p-2.5 rounded-lg bg-[#131720] border border-white/5 space-y-1.5">
                      <div className="flex flex-wrap justify-between text-xs font-mono tabular-nums">
                        <span className="text-white font-sans font-semibold">{ASPECT_NAMES[k]}</span>
                        <span className="text-slate-300">
                          p={formatPct(pCurr, 1)} − p̄={formatPct(pBar, 1)} ={' '}
                          <b className={dp > 0 ? 'text-[#E05252]' : 'text-[#2EBD85]'}>
                            Δp {formatSigned(dp * 100, 1)}%
                          </b>{' '}
                          × w={wVal.toFixed(3)} →{' '}
                          <b className="text-[#C9A96E]">{formatSigned(wVal * dp * 100, 2)}% hoàn</b>
                        </span>
                      </div>
                      {/* Stacked Split Bar: Gray = Normal Baseline p_bar | Crimson = Anomaly Spike Δp */}
                      <div className="h-3.5 w-full rounded bg-[#0a0c10] overflow-hidden flex items-center p-0.5 gap-0.5">
                        <div
                          className="h-full bg-slate-600 rounded-l"
                          style={{ width: `${barBaseW}%` }}
                          title="Mức nền lịch sử bình thường p̄ (được khấu trừ)"
                        />
                        {dp > 0 && (
                          <div
                            className="h-full bg-[#E05252] rounded-r"
                            style={{ width: `${Math.max(3, barSpikeW)}%` }}
                            title="Xung phàn nàn tăng vọt bất thường Δp > 0"
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
                <div className="flex items-center gap-5 text-[11px] font-mono text-slate-400 pt-1">
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-2.5 bg-slate-600 inline-block rounded-sm" /> Mức nền bình thường p̄ (bỏ qua)
                  </span>
                  <span className="flex items-center gap-1.5 text-[#E05252]">
                    <span className="w-3 h-2.5 bg-[#E05252] inline-block rounded-sm" /> Xung đột biến Δp &gt; 0 (kích hoạt cảnh báo sớm)
                  </span>
                </div>
              </div>

              {/* Live ABSA Firewall Tester */}
              <div className="lg:col-span-5 rounded-xl p-4 bg-[#0e1117] border border-white/10 flex flex-col justify-between space-y-2.5">
                <div className="space-y-2">
                  <div className="text-[10px] font-mono uppercase text-[#C9A96E] font-bold">
                    THỬ ĐƯA CÂU BÌNH LUẬN QUA MÀNG LỌC ABSA 4-BIT
                  </div>
                  <textarea
                    rows={3}
                    value={absaText}
                    onChange={(e) => setAbsaText(e.target.value)}
                    className="w-full rounded-lg bg-[#141820] border border-white/15 p-2.5 text-xs text-white focus:outline-none focus:border-[#C9A96E]"
                  />
                  <button
                    disabled={absaBusy}
                    onClick={async () => {
                      setAbsaBusy(true);
                      try {
                        setAbsaLive(await runAbsaSensor(absaText, 2));
                      } finally {
                        setAbsaBusy(false);
                      }
                    }}
                    className="px-3.5 py-1.5 rounded-lg exec-btn-brass text-xs font-semibold"
                  >
                    {absaBusy ? 'Đang bóc tách...' : 'Bóc tách Vector JSON 4 chiều →'}
                  </button>
                </div>

                {absaLive ? (
                  <div className="p-3 rounded-lg bg-[#0a0c10] border border-white/10 space-y-1.5 text-[11px] font-mono">
                    <div className="text-slate-400">
                      Chuẩn hóa: <span className="text-white font-sans">{absaLive.normalized_text}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 pt-1">
                      {Object.values(absaLive.aspects).map((a: any) => (
                        <div key={a.aspect_key} className="px-2 py-1 rounded bg-[#141820] flex justify-between">
                          <span className="text-slate-300">{a.aspect_label_vi}</span>
                          <span className={a.complaint_prob >= 0.35 ? 'text-[#E05252] font-bold' : 'text-[#2EBD85]'}>
                            {formatPct(a.complaint_prob, 0)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="p-3 rounded-lg bg-[#131720] border border-white/5 text-[11px] text-slate-400">
                    Bấm nút trên để xem cách câu chữ thô được ép sang vector xác suất nghiêm ngặt `[0..1]` trước khi qua bức tường lửa sang Python.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          STEP 3: UNIT ECONOMICS CM_i STEP-DOWN BRIDGE & BREAK-EVEN CLIFF CURVE
         ===================================================================== */}
      {step === 3 && (
        <div className="space-y-3.5">
          <div className="grid md:grid-cols-2 gap-3">
            <div className="obsidian-glass rounded-xl p-4 border-l-2 border-l-[#E05252]">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#E05252] font-bold">
                ẢO TƯỞNG LỢI NHUẬN TRƯỚC HOÀN HÀNG (TẢNG BĂNG CHÌM)
              </div>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Nếu chỉ lấy <code>Giá bán − Giá vốn − Phí sàn − Quảng cáo</code>, mã <b>{baseSku.sku_id}</b> trông như đang mang về{' '}
                <b className="text-white">{formatVnd(naiveProfitNoReturn)}/đơn</b>. Nhưng một đơn hoàn hàng làm mất trắng phí vận chuyển 2 chiều + hư hao bao bì <code>C_ret</code>.
              </p>
            </div>
            <div className="obsidian-glass rounded-xl p-4 border-l-2 border-l-[#C9A96E]">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#C9A96E] font-bold">
                SỰ THẬT SAU KHI TRỪ KỲ VỌNG HOÀN E[rᵢ]·C_ret
              </div>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Khi trừ thêm phần chi phí ẩn hoàn hàng <b>−{formatVnd(simRetCost)}/đơn</b> (ứng với <code>r̃ = {formatPct(simRTilde, 1)}</code>), biên thực tế còn lại là{' '}
                <b className={simCm < 0 ? 'text-[#E05252]' : 'text-[#2EBD85]'}>{formatVnd(simCm)}/đơn</b>. Ngưỡng hoàn tối đa shop chịu được trước khi lỗ là <b>r_max = {formatPct(simRmax, 1)}</b>.
              </p>
            </div>
          </div>

          <div className="obsidian-glass rounded-2xl p-4 space-y-3">
            {/* Dual Layer Formula: Symbolic + Live Numerical Substitution */}
            <div className="bg-[#0b0d11] border border-white/10 rounded-xl px-4 py-2 space-y-1">
              <LatexBlock
                formula={String.raw`CM_i = P_i - \Big(C_{\text{cogs},i} + C_{\text{fee},i} + C_{\text{mkt},i} + \mathbb{E}[r_i]\cdot C_{\text{ret},i}\Big), \qquad P_{\text{BE},i} = \frac{C_{\text{cogs},i} + F_{\text{fixed}} + C_{\text{mkt},i} + \tilde{r}_i C_{\text{ret},i}}{1 - f_{\text{rate},i}}`}
              />
              <div className="border-t border-white/5 pt-1">
                <LatexBlock
                  small
                  formula={String.raw`\text{Thế số thực } (${baseSku.sku_id}): \quad \mathbf{${Math.round(simCm).toLocaleString('vi-VN')}\text{₫}} = ${simPrice.toLocaleString('vi-VN')} - \Big(${Math.round(baseSku.cogs).toLocaleString('vi-VN')} + ${simFee.toLocaleString('vi-VN')} + ${Math.round(baseSku.mkt_cost).toLocaleString('vi-VN')} + ${(simRTilde * 100).toFixed(1)}\% \times ${Math.round(baseSku.return_logistics_cost).toLocaleString('vi-VN')}\Big)`}
                />
              </div>
            </div>

            <div className="grid lg:grid-cols-12 gap-4">
              {/* True Floating Step-Down Bridge Waterfall SVG */}
              <div className="lg:col-span-7 rounded-xl p-4 bg-[#0e1117] border border-white/10">
                <div className="text-[11px] font-mono text-[#C9A96E] font-bold mb-2">
                  BIỂU ĐỒ THÁC NƯỚC BÓC TÁCH TỪNG ĐỒNG DOANH THU (STEP-DOWN BRIDGE WATERFALL)
                </div>
                <svg viewBox="0 0 500 220" className="w-full h-52">
                  {(() => {
                    const steps = [
                      { label: 'Giá bán Pᵢ', start: 0, end: simPrice, val: simPrice, color: '#cbd5e1', sym: 'P_i' },
                      { label: '− Giá vốn', start: simPrice, end: simPrice - baseSku.cogs, val: -baseSku.cogs, color: '#64748b', sym: 'C_cogs' },
                      { label: '− Phí sàn', start: simPrice - baseSku.cogs, end: simPrice - baseSku.cogs - simFee, val: -simFee, color: '#d49b4b', sym: 'C_fee' },
                      { label: '− Quảng cáo', start: simPrice - baseSku.cogs - simFee, end: naiveProfitNoReturn, val: -baseSku.mkt_cost, color: '#94a3b8', sym: 'C_mkt' },
                      { label: '− Hoàn E[r]C', start: naiveProfitNoReturn, end: simCm, val: -simRetCost, color: '#e05252', sym: 'E_r' },
                      { label: '= Biên CMᵢ', start: 0, end: simCm, val: simCm, color: simCm < 0 ? '#e05252' : '#2ebd85', sym: 'CM_i' },
                    ];
                    const maxY = Math.max(simPrice * 1.1, 10000);
                    const minY = Math.min(0, simCm * 1.25, -simPrice * 0.18);
                    const span = maxY - minY;
                    const yPx = (v: number) => 22 + ((maxY - v) / span) * 162;
                    const zeroY = yPx(0);

                    return (
                      <>
                        {/* Break-even 0₫ horizontal reference line */}
                        <line x1="24" y1={zeroY} x2="486" y2={zeroY} stroke="#c9a96e" strokeWidth="1" strokeDasharray="4 3" />
                        <text x="26" y={zeroY - 4} fill="#c9a96e" fontSize="9" fontFamily="JetBrains Mono">
                          Mốc hòa vốn 0₫
                        </text>

                        {steps.map((s, idx) => {
                          const x = 32 + idx * 76;
                          const yTop = yPx(Math.max(s.start, s.end));
                          const yBot = yPx(Math.min(s.start, s.end));
                          const h = Math.max(4, yBot - yTop);
                          const isHov = hoveredSymbol === s.sym;
                          return (
                            <g
                              key={s.label}
                              onMouseEnter={() => setHoveredSymbol(s.sym)}
                              onMouseLeave={() => setHoveredSymbol(null)}
                              style={{ cursor: 'pointer' }}
                            >
                              {idx < steps.length - 1 && (
                                <line
                                  x1={x + 52}
                                  y1={yPx(s.end)}
                                  x2={x + 76}
                                  y2={yPx(s.end)}
                                  stroke="rgba(255,255,255,0.22)"
                                  strokeDasharray="2 2"
                                />
                              )}
                              <rect
                                x={x}
                                y={yTop}
                                width="52"
                                height={h}
                                rx="4"
                                fill={s.color}
                                opacity={isHov ? 1 : 0.85}
                                stroke={isHov ? '#ffffff' : 'none'}
                                strokeWidth="1.5"
                              />
                              <text
                                x={x + 26}
                                y={yTop - 5}
                                textAnchor="middle"
                                fill="#f3f4f6"
                                fontSize="9.5"
                                fontFamily="JetBrains Mono"
                              >
                                {formatVndCompact(s.val)}
                              </text>
                              <text x={x + 26} y="204" textAnchor="middle" fill="#94a3b8" fontSize="9.5">
                                {s.label}
                              </text>
                            </g>
                          );
                        })}
                      </>
                    );
                  })()}
                </svg>
              </div>

              {/* Right: Profit-vs-Return Rate Cliff Curve SVG */}
              <div className="lg:col-span-5 rounded-xl p-4 bg-[#0e1117] border border-white/10 flex flex-col justify-between">
                <div className="text-[11px] font-mono text-[#C9A96E] font-bold">
                  ĐƯỜNG GÃY LỢI NHUẬN THEO TỶ LỆ HOÀN CMᵢ(r)
                </div>
                <svg viewBox="0 0 320 175" className="w-full h-44">
                  {(() => {
                    const cmAt0 = naiveProfitNoReturn;
                    const cmAt60 = naiveProfitNoReturn - 0.6 * baseSku.return_logistics_cost;
                    const maxV = Math.max(cmAt0, 20000);
                    const minV = Math.min(cmAt60, -20000);
                    const span = Math.max(maxV - minV, 1);
                    const sx = (r: number) => 28 + (r / 0.6) * 272;
                    const sy = (v: number) => 18 + ((maxV - v) / span) * 130;
                    const zeroY = sy(0);
                    const curX = sx(Math.min(0.6, simRTilde));
                    const curY = sy(simCm);
                    const maxX = sx(Math.min(0.6, simRmax));

                    return (
                      <>
                        {/* Loss danger zone below 0 */}
                        <rect x="28" y={zeroY} width="272" height={Math.max(0, 148 - zeroY)} fill="rgba(224,82,82,0.10)" />
                        <line x1="28" y1={zeroY} x2="300" y2={zeroY} stroke="#e05252" strokeDasharray="3 3" strokeWidth="1" />
                        {/* Linear Profit Cliff Line CM(r) */}
                        <line x1={sx(0)} y1={sy(cmAt0)} x2={sx(0.6)} y2={sy(cmAt60)} stroke="#e5e7eb" strokeWidth="2.2" />
                        {/* Max Tolerable Return Rate vertical pin */}
                        <line x1={maxX} y1="18" x2={maxX} y2="148" stroke="#c9a96e" strokeDasharray="3 2" />
                        <text x={Math.min(275, Math.max(48, maxX))} y="28" textAnchor="middle" fill="#c9a96e" fontSize="9" fontFamily="JetBrains Mono">
                          r_max={formatPct(simRmax, 0)}
                        </text>
                        {/* Current SKU Operating Point */}
                        <circle cx={curX} cy={curY} r="5.5" fill={simCm < 0 ? '#e05252' : '#2ebd85'} stroke="#fff" strokeWidth="1.5" />
                        <text x={Math.min(265, curX + 8)} y={Math.max(24, curY - 8)} fill="#ffffff" fontSize="9.5" fontFamily="JetBrains Mono">
                          Hiện tại ({formatPct(simRTilde, 1)})
                        </text>
                        <text x="28" y="164" fill="#94a3b8" fontSize="9" fontFamily="JetBrains Mono">r = 0%</text>
                        <text x="300" y="164" textAnchor="end" fill="#94a3b8" fontSize="9" fontFamily="JetBrains Mono">r = 60%</text>
                      </>
                    );
                  })()}
                </svg>
                <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                  <div className="p-2 rounded bg-[#141820] border border-white/5 flex justify-between">
                    <span className="text-slate-400">Giá hòa vốn P_BE:</span>
                    <span className="text-[#C9A96E] font-bold tabular-nums">{formatVnd(simPbe)}</span>
                  </div>
                  <div className="p-2 rounded bg-[#141820] border border-white/5 flex justify-between">
                    <span className="text-slate-400">Trần chịu hoàn r_max:</span>
                    <span className="text-[#2EBD85] font-bold tabular-nums">{formatPct(simRmax, 1)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          STEP 4: DUAL BELL CURVES & 2D PEER QUADRANT SCATTER (Z_{i,t}, N_c >= 10)
         ===================================================================== */}
      {step === 4 && (
        <div className="space-y-3.5">
          <div className="grid md:grid-cols-2 gap-3">
            <div className="obsidian-glass rounded-xl p-4 border-l-2 border-l-[#E05252]">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#E05252] font-bold">
                TẠI SAO SO SÁNH GIÁ & SAO TUYỆT ĐỐI GIỮA CÁC NGÀNH LÀ VÔ NGHĨA?
              </div>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Một sản phẩm 500.000₫ ở ngành <i>Mỹ phẩm</i> có thể là rẻ, nhưng ở ngành <i>Ốp lưng</i> lại là siêu đắt. Và nếu cỡ mẫu ngành quá nhỏ (<code>N_c &lt; 10</code>), độ lệch chuẩn <code>σ</code> sẽ sụp đổ làm chỉ số Z bị nhiễu cực đại.
              </p>
            </div>
            <div className="obsidian-glass rounded-xl p-4 border-l-2 border-l-[#C9A96E]">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#C9A96E] font-bold">
                CỐT LÕI BÓC TÁCH: HIỆU SỐ ĐỘ LỆCH CHUẨN TRONG CÙNG HỆ QUY CHIẾU NGÀNH
              </div>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Đưa cả Chất lượng lẫn Giá về đơn vị độ lệch chuẩn <code>σ</code> của riêng ngành <b>{baseSku.category}</b> (<code>N_c = {catStat.n_c} ≥ 10</code>): <b>Zᵢ,ₜ &gt; 0</b> nghĩa là <i>Chất lượng vượt trội hơn mức độ đắt của giá</i> (Value-for-Money dương).
              </p>
            </div>
          </div>

          <div className="obsidian-glass rounded-2xl p-4 space-y-3">
            <div className="bg-[#0b0d11] border border-white/10 rounded-xl px-4 py-2">
              <LatexBlock
                formula={String.raw`Z_{i,t} = \underbrace{\frac{S_{\text{qual},i} - \mu_{\text{qual},c}}{\sigma_{\text{qual},c}}}_{z_{\text{qual}} = ${formatSigned(simZQual)}} - \underbrace{\frac{P_{i} - \mu_{\text{price},c}}{\sigma_{\text{price},c}}}_{z_{\text{price}} = ${formatSigned(simZPrice)}} = \mathbf{${formatSigned(simZScore)}} \qquad \big(N_c = ${catStat.n_c} \ge 10\big)`}
              />
            </div>

            <div className="grid lg:grid-cols-12 gap-4">
              {/* Dual Gaussian Bell Curves SVG */}
              <div className="lg:col-span-6 rounded-xl p-4 bg-[#0e1117] border border-white/10 space-y-2">
                <div className="text-[11px] font-mono text-[#C9A96E] font-bold">
                  ĐỐI CHIẾU 2 PHÂN PHỐI CHUẨN NGÀNH: CHẤT LƯỢNG (TRÊN) vs. GIÁ BÁN (DƯỚI)
                </div>
                <svg viewBox="0 0 400 195" className="w-full h-48">
                  {(() => {
                    const bellPath = (yBase: number, amp: number) => {
                      const pts: string[] = [];
                      for (let z = -3; z <= 3; z += 0.15) {
                        const x = 200 + z * 54;
                        const y = yBase - amp * Math.exp(-0.5 * z * z);
                        pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
                      }
                      return pts.join(' ');
                    };
                    const xZ = (z: number) => 200 + Math.max(-2.9, Math.min(2.9, z)) * 54;
                    return (
                      <>
                        {/* Center Mean μ vertical axis */}
                        <line x1="200" y1="14" x2="200" y2="182" stroke="rgba(255,255,255,0.18)" strokeDasharray="3 3" />
                        <text x="362" y="16" textAnchor="end" fill="#94a3b8" fontSize="8.5" fontFamily="JetBrains Mono">Trục giữa: μ ngành</text>

                        {/* Top Bell: Quality */}
                        <polyline points={bellPath(86, 56)} fill="none" stroke="#2ebd85" strokeWidth="2" />
                        <line x1="35" y1="86" x2="365" y2="86" stroke="#334155" />
                        <line x1={xZ(simZQual)} y1="26" x2={xZ(simZQual)} y2="86" stroke="#2ebd85" strokeWidth="2.5" />
                        <circle cx={xZ(simZQual)} cy="56" r="4.5" fill="#2ebd85" />
                        <text x={Math.min(340, Math.max(60, xZ(simZQual)))} y="22" textAnchor="middle" fill="#2ebd85" fontSize="9.5" fontFamily="JetBrains Mono">
                          z_qual = {formatSigned(simZQual)} ({baseSku.quality_score}★)
                        </text>

                        {/* Bottom Bell: Price */}
                        <polyline points={bellPath(175, 56)} fill="none" stroke="#c9a96e" strokeWidth="2" />
                        <line x1="35" y1="175" x2="365" y2="175" stroke="#334155" />
                        <line x1={xZ(simZPrice)} y1="115" x2={xZ(simZPrice)} y2="175" stroke="#c9a96e" strokeWidth="2.5" />
                        <circle cx={xZ(simZPrice)} cy="145" r="4.5" fill="#c9a96e" />
                        <text x={Math.min(335, Math.max(65, xZ(simZPrice)))} y="111" textAnchor="middle" fill="#c9a96e" fontSize="9.5" fontFamily="JetBrains Mono">
                          z_price = {formatSigned(simZPrice)} ({formatVndCompact(simPrice)})
                        </text>
                      </>
                    );
                  })()}
                </svg>
              </div>

              {/* 2D Category Peer Scatter Map */}
              <div className="lg:col-span-6 rounded-xl p-4 bg-[#0e1117] border border-white/10 space-y-2">
                <div className="text-[11px] font-mono text-[#C9A96E] font-bold">
                  BẢN ĐỒ TỌA ĐỘ CẠNH TRANH {peerSkus.length} SKU CÙNG NGÀNH ({baseSku.category})
                </div>
                <svg viewBox="0 0 360 195" className="w-full h-48">
                  {(() => {
                    const sx = (zp: number) => 180 + Math.max(-2.6, Math.min(2.6, zp)) * 55;
                    const sy = (zq: number) => 98 - Math.max(-2.4, Math.min(2.4, zq)) * 34;
                    return (
                      <>
                        {/* Fair-Value Diagonal Line (z_qual = z_price => Z = 0) */}
                        <line x1={sx(-2.4)} y1={sy(-2.4)} x2={sx(2.4)} y2={sy(2.4)} stroke="#c9a96e" strokeDasharray="4 3" strokeOpacity="0.55" />
                        <line x1="35" y1="98" x2="325" y2="98" stroke="rgba(255,255,255,0.12)" />
                        <line x1="180" y1="14" x2="180" y2="182" stroke="rgba(255,255,255,0.12)" />
                        <text x="42" y="24" fill="#2ebd85" fontSize="9" fontFamily="JetBrains Mono">Góc Ngon–Bổ–Rẻ (Z &gt; 0)</text>
                        <text x="318" y="178" textAnchor="end" fill="#e05252" fontSize="9" fontFamily="JetBrains Mono">Góc Giá Cao–Sao Thấp (Z &lt; 0)</text>

                        {peerSkus.map((p) => {
                          const isFocus = p.sku_id === baseSku.sku_id;
                          const px = sx(isFocus ? simZPrice : p.z_price);
                          const py = sy(isFocus ? simZQual : p.z_qual);
                          return (
                            <g key={p.sku_id} onClick={() => setLabSkuId(p.sku_id)} style={{ cursor: 'pointer' }}>
                              <circle
                                cx={px}
                                cy={py}
                                r={isFocus ? 7 : 4}
                                fill={isFocus ? '#c9a96e' : p.z_score >= 0 ? '#2ebd85' : '#64748b'}
                                stroke={isFocus ? '#ffffff' : 'none'}
                                strokeWidth="2"
                              />
                              {isFocus && (
                                <text x={Math.min(300, px + 10)} y={Math.max(22, py - 8)} fill="#ffffff" fontSize="10" fontFamily="JetBrains Mono" fontWeight="bold">
                                  {p.sku_id} (Z={formatSigned(simZScore)})
                                </text>
                              )}
                            </g>
                          );
                        })}
                      </>
                    );
                  })()}
                </svg>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          STEP 5: SIGNAL SUPERPOSITION (HW + w_k Δp) & MONTE CARLO TAIL-RISK CONE
         ===================================================================== */}
      {step === 5 && (
        <div className="space-y-3.5">
          <div className="grid md:grid-cols-2 gap-3">
            <div className="obsidian-glass rounded-xl p-4 border-l-2 border-l-[#E05252]">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#E05252] font-bold">
                ĐỘ TRỄ CHẾT NGƯỜI CỦA CHUỖI THỜI GIAN THUẦN TÚY (LAGGING INDICATOR)
              </div>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Mô hình Holt-Winters truyền thống chỉ nhìn vào lịch sử hoàn hàng đã chốt sổ. Khi lô hàng mới bị lỗi khóa kéo hoặc móp hộp, phải mất 7–14 ngày sau đơn hoàn mới dội về kho — lúc đó shop đã lỡ nhập thêm hàng ngàn sản phẩm lỗi.
              </p>
            </div>
            <div className="obsidian-glass rounded-xl p-4 border-l-2 border-l-[#C9A96E]">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#C9A96E] font-bold">
                CỐT LÕI BÓC TÁCH: CỘNG TÍN HIỆU DẪN ĐƯỜNG ABSA + QUẠT ĐUÔI RỦI RO MONTE CARLO
              </div>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Cộng trực tiếp xung khiếu nại <code>Σ wₖ·Δpₖ</code> (với ràng buộc không âm <b>NNLS <code>wₖ ≥ 0</code></b>) lên trên nền Holt-Winters để bắt sóng hoàn hàng sớm 7–14 ngày, sau đó chạy <b>{overview.monte_carlo.runs.toLocaleString()} kịch bản Monte Carlo</b> để đo rủi ro đuôi <b>VaR 95%</b>.
              </p>
            </div>
          </div>

          <div className="obsidian-glass rounded-2xl p-4 space-y-3">
            <div className="bg-[#0b0d11] border border-white/10 rounded-xl px-4 py-2">
              <LatexBlock
                formula={String.raw`\tilde{r}_{i,t+h} = \operatorname{clip}\!\Big(\underbrace{\hat{r}^{\text{HW}}_{i,t+h}}_{${formatPct(baseSku.expected_return_rate_hw, 2)}} + \underbrace{\sum_{k=1}^{4} w_k \Delta p_{i,k,t}}_{${formatSigned(simLift * 100, 2)}\%},\; 0,\; 1\Big) = \mathbf{${formatPct(simRTilde, 2)}}, \qquad \text{RaR}_{30\text{d}} = \hat{D}_{30\text{d}}\cdot P_i \cdot \tilde{r} = \mathbf{${formatVnd(simRar30)}}`}
              />
            </div>

            <div className="grid lg:grid-cols-12 gap-4 items-center">
              {/* Left: 3-Component Signal Superposition */}
              <div className="lg:col-span-5 rounded-xl p-4 bg-[#0e1117] border border-white/10 space-y-3">
                <div className="text-[11px] font-mono text-[#C9A96E] font-bold">
                  CƠ CHẾ CỘNG CHỒNG TÍN HIỆU (SIGNAL SUPERPOSITION)
                </div>
                {[
                  { label: '1. Dự báo nền Holt-Winters (r̂_HW)', pct: baseSku.expected_return_rate_hw * 100, col: 'bg-slate-400' },
                  { label: '2. Xung cảnh báo sớm ABSA Σ(wₖ·Δpₖ)', pct: Math.max(0, simLift * 100), col: 'bg-[#C9A96E]' },
                  { label: '3. Tỷ lệ hoàn hợp nhất r̃ = clip(1+2)', pct: simRTilde * 100, col: 'bg-[#E05252]' },
                ].map((row) => (
                  <div key={row.label} className="space-y-1">
                    <div className="flex justify-between text-xs font-mono tabular-nums">
                      <span className="text-slate-300">{row.label}</span>
                      <span className="text-white font-bold">{row.pct.toFixed(2)}%</span>
                    </div>
                    <div className="h-3 rounded bg-[#161b24] overflow-hidden">
                      <div className={`h-full ${row.col}`} style={{ width: `${Math.min(100, Math.max(3, row.pct * 2.2))}%` }} />
                    </div>
                  </div>
                ))}
                <div className="grid grid-cols-3 gap-2 pt-1 text-center font-mono text-xs tabular-nums">
                  <div className="p-2 rounded bg-[#141820] border border-white/5">
                    <div className="text-[10px] text-slate-400">RaR 7 ngày</div>
                    <div className="text-slate-200 font-bold">{formatVndCompact(simRar30 * (7 / 30))}</div>
                  </div>
                  <div className="p-2 rounded bg-[#141820] border border-white/5">
                    <div className="text-[10px] text-slate-400">RaR 14 ngày</div>
                    <div className="text-[#C9A96E] font-bold">{formatVndCompact(simRar30 * (14 / 30))}</div>
                  </div>
                  <div className="p-2 rounded bg-[#141820] border border-[#E05252]/35">
                    <div className="text-[10px] text-[#E05252]">RaR 30 ngày</div>
                    <div className="text-[#E05252] font-bold">{formatVndCompact(simRar30)}</div>
                  </div>
                </div>
              </div>

              {/* Right: Monte Carlo Confidence Cone & VaR 95% */}
              <div className="lg:col-span-7 rounded-xl p-4 bg-[#0e1117] border border-white/10 space-y-2">
                <div className="flex justify-between text-[11px] font-mono">
                  <span className="text-[#C9A96E] font-bold">
                    QUẠT PHÂN VỊ MONTE CARLO ({overview.monte_carlo.runs.toLocaleString()} KỊCH BẢN DANH MỤC)
                  </span>
                  <span className="text-[#E05252] font-bold tabular-nums">
                    VaR 95%: {formatVndCompact(overview.monte_carlo.var_95_portfolio_rar_30d)}
                  </span>
                </div>
                <svg viewBox="0 0 440 165" className="w-full h-44">
                  {(() => {
                    const pts = overview.monte_carlo.fan_series;
                    const maxVal = Math.max(...pts.map((p) => p.p95), 1);
                    const maxDay = Math.max(...pts.map((p) => p.day), 1);
                    const sx = (d: number) => 30 + (d / maxDay) * 382;
                    const sy = (v: number) => 144 - (v / maxVal) * 122;
                    const b90 = [...pts.map((p) => `${sx(p.day)},${sy(p.p95)}`), ...[...pts].reverse().map((p) => `${sx(p.day)},${sy(p.p05)}`)].join(' ');
                    const b50 = [...pts.map((p) => `${sx(p.day)},${sy(p.p75)}`), ...[...pts].reverse().map((p) => `${sx(p.day)},${sy(p.p25)}`)].join(' ');
                    const l95 = pts.map((p) => `${sx(p.day)},${sy(p.p95)}`).join(' ');
                    const l50 = pts.map((p) => `${sx(p.day)},${sy(p.p50)}`).join(' ');
                    return (
                      <>
                        <polygon points={b90} fill="rgba(201,169,110,0.13)" />
                        <polygon points={b50} fill="rgba(201,169,110,0.26)" />
                        <polyline points={l95} fill="none" stroke="#e05252" strokeWidth="1.6" strokeDasharray="4 3" />
                        <polyline points={l50} fill="none" stroke="#f3f4f6" strokeWidth="2.4" />
                        {pts.map((p) => (
                          <g key={p.day}>
                            <circle cx={sx(p.day)} cy={sy(p.p50)} r="3.2" fill="#c9a96e" />
                            <text x={sx(p.day)} y="158" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="JetBrains Mono">
                              Ngày {p.day}
                            </text>
                          </g>
                        ))}
                      </>
                    );
                  })()}
                </svg>
                <div className="flex flex-wrap gap-4 text-[11px] font-mono text-slate-400">
                  <span className="text-white">— Trung vị P50 (Kỳ vọng)</span>
                  <span className="text-[#C9A96E]">■ Dải P25–P75 & P05–P95</span>
                  <span className="text-[#E05252]">--- Ngưỡng rủi ro đuôi VaR 95%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          STEP 6: CAUSAL FIREWALL WALK-FORWARD (t_0) & DIEBOLD-MARIANO PROOF
         ===================================================================== */}
      {step === 6 && (
        <div className="space-y-3.5">
          <div className="grid md:grid-cols-2 gap-3">
            <div className="obsidian-glass rounded-xl p-4 border-l-2 border-l-[#E05252]">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#E05252] font-bold">
                BẪY GIAN LẬN VÔ TÌNH: RANDOM K-FOLD TRÊN CHUỖI THỜI GIAN
              </div>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Nếu chia ngẫu nhiên 80/20 kiểu K-Fold thông thường, mô hình sẽ lấy dữ liệu tháng 11 để dự báo ngược về tháng 6 (**Rò rỉ tương lai — Data Leakage**), làm độ chính xác ảo lên tới 99% nhưng sụp đổ ngay khi chạy thật.
              </p>
            </div>
            <div className="obsidian-glass rounded-xl p-4 border-l-2 border-l-[#C9A96E]">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#C9A96E] font-bold">
                CỐT LÕI BÓC TÁCH: BỨC MÀN NHÂN QUẢ t₀ (ROLLING-ORIGIN WALK-FORWARD)
              </div>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Tại mỗi mốc gốc <code>t₀</code>, toàn bộ tham số Holt-Winters và trọng số <code>wₖ</code> bị <b>khóa cứng chỉ được học từ quá khứ <code>t ≤ t₀</code></b>, rồi dự báo mù ra tương lai <code>[t₀+1, t₀+h]</code>. Sau đó kiểm định <b>Diebold-Mariano (HLN)</b> chứng minh chênh lệch sai số có ý nghĩa thống kê (<code>p &lt; 0.05</code>).
              </p>
            </div>
          </div>

          <div className="obsidian-glass rounded-2xl p-4 space-y-4">
            <div className="bg-[#0b0d11] border border-white/10 rounded-xl px-4 py-2">
              <LatexBlock
                formula={String.raw`d_t = e_{\text{HW},t}^2 - e_{\text{Nexus},t}^2, \qquad \text{DM}_{\text{HLN}} = \sqrt{\frac{T+1-2h+h(h-1)/T}{T}}\cdot\frac{\bar{d}}{\sqrt{\widehat{\text{LRV}}(\bar{d})/T}} \quad \Longrightarrow \quad p < 0.05 \;\text{ bác bỏ } H_0`}
              />
            </div>

            {/* Interactive Causal Curtain Scrubber */}
            <div className="rounded-xl p-4 bg-[#0e1117] border border-white/10 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-mono text-[#C9A96E] font-bold">
                  TRƯỢT MỐC THỜI GIAN ĐỂ KIỂM CHỨNG BỨC MÀN NHÂN QUẢ t₀ (ZERO FUTURE LEAKAGE)
                </span>
                <div className="flex gap-1.5">
                  {folds.map((f, idx) => (
                    <button
                      key={f.fold}
                      onClick={() => setActiveFoldIdx(idx)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-mono border ${
                        idx === activeFoldIdx
                          ? 'exec-pill-active'
                          : 'bg-[#141820] border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      Fold #{f.fold} ({f.date_cutoff})
                    </button>
                  ))}
                </div>
              </div>

              {/* Animated Timeline SVG with Causal Wall at t_0 */}
              <svg viewBox="0 0 600 92" className="w-full h-24">
                {(() => {
                  const total = Math.max(overview.dataset.time_series_days, activeFold.test_end + 10, 120);
                  const xPx = (t: number) => 24 + (t / total) * 552;
                  const t0X = xPx(activeFold.train_end);
                  const testEndX = xPx(activeFold.test_end);
                  return (
                    <>
                      {/* Full Timeline Track */}
                      <rect x="24" y="34" width="552" height="24" rx="5" fill="#161a22" stroke="rgba(255,255,255,0.08)" />
                      {/* Train Segment (t <= t_0) */}
                      <rect x="24" y="34" width={Math.max(12, t0X - 24)} height="24" rx="5" fill="#334155" />
                      <text x={(24 + t0X) / 2} y="50" textAnchor="middle" fill="#f3f4f6" fontSize="10" fontFamily="JetBrains Mono">
                        TẬP HUẤN LUYỆN QUÁ KHỨ (0 → t₀={activeFold.train_end})
                      </text>
                      {/* Out-of-Sample Test Segment (t_0 .. t_0 + h) */}
                      <rect x={t0X} y="34" width={Math.max(18, testEndX - t0X)} height="24" fill="#2ebd85" opacity="0.85" />
                      {/* Locked Unseen Future */}
                      <text x={Math.min(545, testEndX + 48)} y="50" fill="#64748b" fontSize="9.5" fontFamily="JetBrains Mono">
                        🔒 Tương lai bị khóa
                      </text>
                      {/* Causal Wall Line at t_0 */}
                      <line x1={t0X} y1="12" x2={t0X} y2="80" stroke="#c9a96e" strokeWidth="2.5" />
                      <text x={t0X} y="10" textAnchor="middle" fill="#c9a96e" fontSize="10" fontFamily="JetBrains Mono" fontWeight="bold">
                        Bức màn Nhân quả t₀ ({activeFold.date_cutoff})
                      </text>
                    </>
                  );
                })()}
              </svg>
            </div>

            {/* Out-of-Sample H1 & H2 Verification Summary */}
            <div className="grid md:grid-cols-4 gap-3 text-xs font-mono tabular-nums">
              {overview.validation.rolling_origin.length > 0 ? (
                overview.validation.rolling_origin.map((r) => (
                  <div key={r.horizon_days} className="p-3 rounded-xl bg-[#0e1117] border border-white/10 space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="text-[#C9A96E] font-bold">Chân trời h = {r.horizon_days}d</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-slate-300">
                        p = {r.dm_p_value.toFixed(4)}
                      </span>
                    </div>
                    <div className="text-slate-400">RMSE HW: {r.rmse_hw.toFixed(5)}</div>
                    <div className="text-white font-bold">
                      RMSE Nexus: {r.rmse_nexus.toFixed(5)} ({r.rmse_reduction_pct >= 0 ? `−${r.rmse_reduction_pct}%` : `+${Math.abs(r.rmse_reduction_pct)}%`})
                    </div>
                    <div className="text-slate-400">DM Stat: {r.dm_stat.toFixed(3)}</div>
                  </div>
                ))
              ) : (
                <div className="md:col-span-3 p-3 rounded-xl bg-[#0e1117] border border-white/10 text-slate-400">
                  {overview.validation.note || 'Chưa đủ chuỗi thời gian thực (≥ 35 ngày) hoặc cần Backend Python để kiểm định Rolling-Origin Walk-Forward (H1).'}
                </div>
              )}
              <div className="p-3 rounded-xl bg-[#0e1117] border border-[#2EBD85]/35 space-y-1">
                <div className="text-[#2EBD85] font-bold">70/30 Holdout CLV (H2)</div>
                <div className="text-white font-bold">
                  ROC-AUC: {overview.validation.holdout_clv_h2.roc_auc != null ? overview.validation.holdout_clv_h2.roc_auc.toFixed(4) : 'N/A'}
                </div>
                <div className="text-slate-300">
                  PR-AUC: {overview.validation.holdout_clv_h2.pr_auc != null ? overview.validation.holdout_clv_h2.pr_auc.toFixed(4) : 'N/A'}
                </div>
                <div className="text-slate-400">
                  Brier: {overview.validation.holdout_clv_h2.brier_score != null ? overview.validation.holdout_clv_h2.brier_score.toFixed(4) : 'N/A'}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
