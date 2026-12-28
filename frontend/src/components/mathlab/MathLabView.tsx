import React, { useEffect, useMemo, useState } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { Pause, Play, RotateCcw, ShieldCheck, Sparkles, StepBack, StepForward } from 'lucide-react';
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
  return <div className="overflow-x-auto py-1" dangerouslySetInnerHTML={{ __html: html }} />;
}

const SYMBOL_LABELS: Record<string, { label: string; color: string; desc: string }> = {
  u: { label: 'u (Buyer ID)', color: 'text-rose-300 border-rose-400/50 bg-rose-500/15', desc: 'Định danh khách hàng thô trước khi băm' },
  salt: { label: 'salt', color: 'text-amber-300 border-amber-400/50 bg-amber-500/15', desc: 'Muối mật mã bảo vệ chống bảng cầu vồng' },
  Hash: { label: 'SHA-256', color: 'text-emerald-300 border-emerald-400/50 bg-emerald-500/15', desc: 'Mã ẩn danh 16-hex bất khả nghịch' },
  p_curr: { label: 'p_{i,k,t}', color: 'text-rose-300 border-rose-400/50 bg-rose-500/15', desc: 'Tỷ lệ phàn nàn hiện tại theo khía cạnh k' },
  p_bar: { label: 'p̄_{i,k}', color: 'text-sky-300 border-sky-400/50 bg-sky-500/15', desc: 'Mức phàn nàn nền lịch sử của SKU i' },
  delta_p: { label: 'Δp_{i,k,t}', color: 'text-amber-300 border-amber-400/50 bg-amber-500/15', desc: 'Xung tăng bất thường phàn nàn = p - p̄' },
  P_i: { label: 'Pᵢ (Giá bán)', color: 'text-sky-300 border-sky-400/50 bg-sky-500/15', desc: 'Doanh thu đơn vị thực nhận sau voucher' },
  C_cogs: { label: 'C_cogs', color: 'text-indigo-300 border-indigo-400/50 bg-indigo-500/15', desc: 'Giá vốn hàng bán' },
  C_fee: { label: 'C_fee (Phí sàn)', color: 'text-amber-300 border-amber-400/50 bg-amber-500/15', desc: 'Biến phí + phí cố định Shopee/TikTok 2026' },
  C_mkt: { label: 'C_mkt (Ads)', color: 'text-purple-300 border-purple-400/50 bg-purple-500/15', desc: 'Chi phí quảng cáo trên mỗi đơn' },
  E_r: { label: 'E[rᵢ]·C_ret', color: 'text-rose-300 border-rose-400/50 bg-rose-500/15', desc: 'Chi phí logistics hoàn hàng kỳ vọng' },
  C_ret: { label: 'C_ret', color: 'text-rose-300 border-rose-400/50 bg-rose-500/15', desc: 'Chi phí vận chuyển 2 chiều + đóng gói hoàn' },
  CM_i: { label: 'CMᵢ (Biên ròng)', color: 'text-emerald-300 border-emerald-400/50 bg-emerald-500/15', desc: 'Biên đóng góp đơn vị thực còn lại' },
  S_qual: { label: 'S_qual', color: 'text-emerald-300 border-emerald-400/50 bg-emerald-500/15', desc: 'Điểm chất lượng thực tế của SKU' },
  mu_qual: { label: 'μ_qual', color: 'text-sky-300 border-sky-400/50 bg-sky-500/15', desc: 'Trung bình chất lượng ngành c (N_c ≥ 10)' },
  sigma_qual: { label: 'σ_qual', color: 'text-indigo-300 border-indigo-400/50 bg-indigo-500/15', desc: 'Độ lệch chuẩn chất lượng ngành c' },
  mu_price: { label: 'μ_price', color: 'text-amber-300 border-amber-400/50 bg-amber-500/15', desc: 'Giá bán trung bình ngành c' },
  sigma_price: { label: 'σ_price', color: 'text-purple-300 border-purple-400/50 bg-purple-500/15', desc: 'Độ lệch chuẩn giá bán ngành c' },
  Z_score: { label: 'Z_{i,t}', color: 'text-cyan-300 border-cyan-400/50 bg-cyan-500/15', desc: 'Điểm Giá–Chất lượng chuẩn hóa theo ngành' },
  r_hw: { label: 'r̂_HW', color: 'text-sky-300 border-sky-400/50 bg-sky-500/15', desc: 'Dự báo nền chuỗi thời gian Holt-Winters' },
  w_k: { label: 'w_k ≥ 0', color: 'text-amber-300 border-amber-400/50 bg-amber-500/15', desc: 'Trọng số hồi quy không âm NNLS học trên tập Train' },
  r_tilde: { label: 'r̃_{i,t+h}', color: 'text-rose-300 border-rose-400/50 bg-rose-500/15', desc: 'Tỷ lệ hoàn hiệu chỉnh có cảm biến ABSA' },
  D_hat: { label: 'D̂_{i,t+h}', color: 'text-indigo-300 border-indigo-400/50 bg-indigo-500/15', desc: 'Sản lượng cầu dự báo h ngày' },
  RaR: { label: 'RaR', color: 'text-rose-300 border-rose-400/50 bg-rose-500/15', desc: 'Doanh thu rủi ro hoàn hàng (VNĐ)' },
  Train: { label: 'Train (t < t₀)', color: 'text-sky-300 border-sky-400/50 bg-sky-500/15', desc: 'Cửa sổ huấn luyện mở rộng — không thấy tương lai' },
  Test: { label: 'Test [t₀, t₀+h]', color: 'text-emerald-300 border-emerald-400/50 bg-emerald-500/15', desc: 'Cửa sổ kiểm định ngoài mẫu (out-of-sample)' },
  DM_stat: { label: 'DM Stat', color: 'text-amber-300 border-amber-400/50 bg-amber-500/15', desc: 'Thống kê Diebold-Mariano (HLN)' },
  p_value: { label: 'p < 0.05', color: 'text-emerald-300 border-emerald-400/50 bg-emerald-500/15', desc: 'Ý nghĩa thống kê giả thuyết H1' },
  RMSE_HW: { label: 'RMSE HW', color: 'text-slate-300 border-slate-400/50 bg-slate-500/15', desc: 'Sai số mô hình Holt-Winters thuần' },
  RMSE_Nexus: { label: 'RMSE Nexus', color: 'text-cyan-300 border-cyan-400/50 bg-cyan-500/15', desc: 'Sai số mô hình Nexus (HW + w_k·Δp)' },
};

export const MathLabView: React.FC = () => {
  const overview = useNexusStore((s) => s.overview);
  const step = useNexusStore((s) => s.mathLabStep);
  const setStep = useNexusStore((s) => s.setMathLabStep);
  const playing = useNexusStore((s) => s.mathLabPlaying);
  const setPlaying = useNexusStore((s) => s.setMathLabPlaying);
  const hoveredSymbol = useNexusStore((s) => s.hoveredSymbol);
  const setHoveredSymbol = useNexusStore((s) => s.setHoveredSymbol);

  const [absaText, setAbsaText] = useState('Áo hơi chật size M, vải mỏng và hộp bị móp méo ko có chống sốc ạ, ib shop rep lâu quá!');
  const [absaLive, setAbsaLive] = useState<any>(null);
  const [absaBusy, setAbsaBusy] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setStep(step >= 6 ? 1 : step + 1);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [playing, step, setStep]);

  if (!overview) return null;
  const trace = overview.math_lab_trace;
  const currentStep = trace.steps.find((s) => s.step === step) || trace.steps[0];
  const mc = overview.monte_carlo;
  const val = overview.validation;

  const handleTestAbsa = async () => {
    setAbsaBusy(true);
    try {
      const r = await runAbsaSensor(absaText, 2);
      setAbsaLive(r);
    } finally {
      setAbsaBusy(false);
    }
  };

  return (
    <div className="pointer-events-auto flex flex-col gap-3 max-w-6xl mx-auto w-full pb-24">
      {/* 3Blue1Brown Motion Controller Bar */}
      <div className="obsidian-glass rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-sky-500/30 to-violet-500/30 border border-sky-400/40 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-sky-300" />
          </div>
          <div>
            <div className="text-[11px] font-mono uppercase tracking-widest text-sky-300">
              3BLUE1BROWN MOTION LAB • ZERO LLM IN MATH • LIVE SKU: {trace.focus_sku_id}
            </div>
            <h2 className="text-base md:text-lg font-bold text-white">
              {currentStep.title_vi}
            </h2>
          </div>
        </div>

        {/* Play / Pause / Step Scrubber */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setStep(Math.max(1, step - 1))}
            className="p-2 rounded-lg bg-slate-900/70 hover:bg-slate-800 border border-slate-700/70 text-slate-200"
            title="Bước trước"
          >
            <StepBack className="w-4 h-4" />
          </button>
          <button
            onClick={() => setPlaying(!playing)}
            className="px-3.5 py-2 rounded-lg bg-sky-500/25 hover:bg-sky-500/35 border border-sky-400/50 text-sky-100 font-medium text-xs flex items-center gap-1.5"
          >
            {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {playing ? 'Tạm dừng' : 'Chạy mô phỏng'}
          </button>
          <button
            onClick={() => setStep(Math.min(6, step + 1))}
            className="p-2 rounded-lg bg-slate-900/70 hover:bg-slate-800 border border-slate-700/70 text-slate-200"
            title="Bước kế"
          >
            <StepForward className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              setPlaying(false);
              setStep(1);
            }}
            className="p-2 rounded-lg bg-slate-900/70 hover:bg-slate-800 border border-slate-700/70 text-slate-300"
            title="Về Bước 1"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* 6-Step Progress Pills */}
        <div className="w-full grid grid-cols-6 gap-1.5 pt-1">
          {trace.steps.map((st) => {
            const active = st.step === step;
            const done = st.step < step;
            return (
              <button
                key={st.step}
                onClick={() => {
                  setPlaying(false);
                  setStep(st.step);
                }}
                className={`px-2 py-1.5 rounded-lg text-left transition-all border text-[11px] font-mono ${
                  active
                    ? 'bg-sky-500/25 border-sky-400 text-white shadow-[0_0_20px_rgba(56,189,248,0.28)]'
                    : done
                    ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-200'
                    : 'bg-slate-900/45 border-slate-700/50 text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="font-bold">Step {st.step}</div>
                <div className="truncate opacity-80 text-[10px]">
                  {['SHA-256', 'ABSA Δp', 'CMᵢ Flow', 'Zᵢ,ₜ Norm', 'HW+MC Fan', 'Walk-Fwd'][st.step - 1]}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Synced KaTeX Formula + Interactive Hover Symbol Bar */}
      <div className="obsidian-glass rounded-2xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
            Di chuột lên ký hiệu công thức để làm sáng thanh biểu đồ / trục 3D tương ứng
          </span>
          {hoveredSymbol && SYMBOL_LABELS[hoveredSymbol] && (
            <span className="text-xs px-2.5 py-1 rounded-full bg-sky-500/20 border border-sky-400/40 text-sky-200">
              {SYMBOL_LABELS[hoveredSymbol].label}: {SYMBOL_LABELS[hoveredSymbol].desc}
            </span>
          )}
        </div>
        <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl px-4 py-2 mb-3">
          <LatexBlock formula={currentStep.formula_latex} />
        </div>
        <div className="flex flex-wrap gap-2">
          {currentStep.symbols.map((sym) => {
            const meta = SYMBOL_LABELS[sym] || { label: sym, color: 'text-sky-300 border-sky-400/40 bg-sky-500/10', desc: sym };
            const isHov = hoveredSymbol === sym;
            return (
              <button
                key={sym}
                onMouseEnter={() => setHoveredSymbol(sym)}
                onMouseLeave={() => setHoveredSymbol(null)}
                className={`px-3 py-1 rounded-full border text-xs font-mono transition-all ${meta.color} ${
                  isHov ? 'scale-105 ring-2 ring-white/50' : 'opacity-85 hover:opacity-100'
                }`}
              >
                {meta.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Step-Specific Live Geometry & Animated Computation Canvas */}
      <div className="obsidian-glass rounded-2xl p-5">
        {step === 1 && (
          <div className="grid md:grid-cols-3 gap-4 items-center">
            <div
              className={`rounded-xl p-4 border transition-all ${
                hoveredSymbol === 'u' ? 'border-rose-400 bg-rose-500/15 scale-[1.02]' : 'border-slate-700/70 bg-slate-900/60'
              }`}
            >
              <div className="text-xs font-mono text-rose-300 mb-2">INPUT THÔ (CHẶN LƯU TRỮ)</div>
              <div className="space-y-1.5 text-xs font-mono text-slate-300">
                <div>order_ref: <span className="text-white">{currentStep.data.raw_order_ref}</span></div>
                <div>stripped: <span className="text-rose-300">{currentStep.data.raw_fields_stripped.join(', ')}</span></div>
                <div className="text-[11px] text-slate-400 pt-1">Mọi SĐT, Email, CCCD bị tách bỏ trước khi vào Python Quant Core.</div>
              </div>
            </div>
            <div
              className={`rounded-xl p-4 border text-center transition-all ${
                hoveredSymbol === 'salt' ? 'border-amber-400 bg-amber-500/15 scale-[1.02]' : 'border-sky-500/40 bg-sky-950/40'
              }`}
            >
              <ShieldCheck className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
              <div className="text-xs font-mono font-bold text-sky-200">SALTED SHA-256 GATE</div>
              <div className="text-[11px] text-slate-300 mt-1">Luật BVDLCN số 91/2025/QH15</div>
              <div className="mt-2 text-[11px] font-mono text-emerald-300">Zero Raw PII: {String(currentStep.data.zero_raw_pii).toUpperCase()}</div>
            </div>
            <div
              className={`rounded-xl p-4 border transition-all ${
                hoveredSymbol === 'Hash' ? 'border-emerald-400 bg-emerald-500/15 scale-[1.02]' : 'border-emerald-500/40 bg-emerald-950/30'
              }`}
            >
              <div className="text-xs font-mono text-emerald-300 mb-2">OUTPUT ẨN DANH (VÀO QUANT CORE)</div>
              <div className="font-mono text-sm text-emerald-200 break-all bg-slate-950/70 px-3 py-2 rounded-lg border border-emerald-500/30">
                {currentStep.data.salted_sha256_id}
              </div>
              <div className="text-xs text-slate-300 mt-2 italic">“{currentStep.data.sample_review_sanitized}”</div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="grid lg:grid-cols-2 gap-5">
            <div className="space-y-3">
              <div className="text-xs font-mono uppercase text-sky-300">
                4 Khía cạnh ABSA 4-bit — Xung Δp = p_curr - p̄ & Trọng số NNLS wₖ
              </div>
              {(currentStep.data.aspects as any[]).map((a) => {
                const barW = Math.min(100, Math.abs(a.delta_p) * 380);
                const hl = hoveredSymbol === 'delta_p' || hoveredSymbol === 'p_curr';
                return (
                  <div
                    key={a.key}
                    className={`p-3 rounded-xl border transition-all ${
                      hl ? 'border-amber-400/70 bg-amber-500/10' : 'border-slate-700/60 bg-slate-900/50'
                    }`}
                  >
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="font-semibold text-white">{a.label}</span>
                      <span className="font-mono tabular-nums text-slate-300">
                        p={formatPct(a.p_curr)} | p̄={formatPct(a.p_bar)} |{' '}
                        <span className={a.delta_p > 0 ? 'text-rose-300 font-bold' : 'text-emerald-300'}>
                          Δp={formatSigned(a.delta_p * 100, 1)}%
                        </span>{' '}
                        | w={a.weight_w.toFixed(3)}
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          a.delta_p > 0 ? 'bg-gradient-to-r from-amber-400 to-rose-500' : 'bg-emerald-400'
                        }`}
                        style={{ width: `${Math.max(6, barW)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="rounded-xl border border-slate-700/70 bg-slate-950/50 p-4 flex flex-col gap-3">
              <div className="text-xs font-mono text-violet-300">
                THỬ TRỰC TIẾP CẢM BIẾN ABSA 4-BIT (OLLAMA Q4_K_M / PLAN B FALLBACK)
              </div>
              <textarea
                value={absaText}
                onChange={(e) => setAbsaText(e.target.value)}
                rows={3}
                className="w-full rounded-lg bg-slate-900/80 border border-slate-700 p-2.5 text-xs text-slate-100 focus:outline-none focus:border-sky-400"
              />
              <button
                onClick={handleTestAbsa}
                disabled={absaBusy}
                className="self-start px-4 py-1.5 rounded-lg bg-violet-500/25 hover:bg-violet-500/40 border border-violet-400/50 text-violet-100 text-xs font-medium"
              >
                {absaBusy ? 'Đang phân tích...' : 'Chạy Cảm biến ABSA 4-bit'}
              </button>
              {absaLive && (
                <div className="text-xs space-y-1.5 bg-slate-900/70 p-3 rounded-lg border border-slate-700/60">
                  <div className="flex justify-between font-mono text-[11px]">
                    <span className="text-sky-300">Engine: {absaLive.engine_mode}</span>
                    <span className="text-rose-300">Return Intent: {formatPct(absaLive.return_intent_prob)}</span>
                  </div>
                  <div className="text-slate-300">Chuẩn hóa teencode: <span className="text-white">{absaLive.normalized_text}</span></div>
                  <div className="grid grid-cols-2 gap-1.5 pt-1 font-mono text-[11px]">
                    {Object.values(absaLive.aspects).map((asp: any) => (
                      <div key={asp.aspect_key} className="px-2 py-1 rounded bg-slate-950/70 border border-slate-800 flex justify-between">
                        <span>{asp.aspect_label_vi}</span>
                        <span className={asp.complaint_prob >= 0.35 ? 'text-rose-300 font-bold' : 'text-emerald-300'}>
                          {formatPct(asp.complaint_prob, 0)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-6 gap-2.5">
              {[
                { key: 'P_i', label: 'Giá bán Pᵢ', val: currentStep.data.P_i, tone: 'sky' },
                { key: 'C_cogs', label: '− Giá vốn', val: -currentStep.data.C_cogs, tone: 'indigo' },
                { key: 'C_fee', label: '− Phí sàn 2026', val: -currentStep.data.C_fee, tone: 'amber' },
                { key: 'C_mkt', label: '− Quảng cáo', val: -currentStep.data.C_mkt, tone: 'purple' },
                { key: 'E_r', label: '− E[rᵢ]·C_ret', val: -currentStep.data.expected_return_cost, tone: 'rose' },
                { key: 'CM_i', label: '= Biên CMᵢ', val: currentStep.data.CM_i, tone: currentStep.data.CM_i < 0 ? 'rose' : 'emerald' },
              ].map((b) => {
                const maxBar = Math.max(currentStep.data.P_i, 1);
                const pctH = Math.max(12, Math.min(100, (Math.abs(b.val) / maxBar) * 100));
                const isHov = hoveredSymbol === b.key || (hoveredSymbol === 'C_ret' && b.key === 'E_r');
                return (
                  <div
                    key={b.key}
                    onMouseEnter={() => setHoveredSymbol(b.key)}
                    onMouseLeave={() => setHoveredSymbol(null)}
                    className={`rounded-xl p-3 border flex flex-col justify-between h-44 transition-all ${
                      isHov ? 'border-white bg-slate-800/80 scale-[1.03]' : 'border-slate-700/60 bg-slate-900/50'
                    }`}
                  >
                    <div className="text-[11px] font-mono text-slate-300">{b.label}</div>
                    <div className="flex-1 flex items-end py-2">
                      <div
                        className={`w-full rounded-t-lg transition-all duration-500 ${
                          b.tone === 'sky'
                            ? 'bg-sky-400/80'
                            : b.tone === 'emerald'
                            ? 'bg-emerald-400/85'
                            : b.tone === 'rose'
                            ? 'bg-rose-500/85'
                            : b.tone === 'amber'
                            ? 'bg-amber-400/80'
                            : b.tone === 'purple'
                            ? 'bg-purple-400/80'
                            : 'bg-indigo-400/80'
                        }`}
                        style={{ height: `${pctH}%` }}
                      />
                    </div>
                    <div className="font-mono text-xs font-bold tabular-nums text-white">{formatVnd(b.val)}</div>
                  </div>
                );
              })}
            </div>
            <div className="grid md:grid-cols-2 gap-3 text-xs font-mono">
              <div className="rounded-xl p-3 bg-slate-900/60 border border-slate-700/60 flex justify-between">
                <span className="text-slate-400">Giá hòa vốn tự động (Break-Even P_BE):</span>
                <span className="text-amber-300 font-bold tabular-nums">{formatVnd(currentStep.data.break_even_price)}</span>
              </div>
              <div className="rounded-xl p-3 bg-slate-900/60 border border-slate-700/60 flex justify-between">
                <span className="text-slate-400">Ngưỡng hoàn tối đa chịu được (r_max):</span>
                <span className="text-cyan-300 font-bold tabular-nums">{formatPct(currentStep.data.max_tolerable_return_rate)}</span>
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="grid md:grid-cols-3 gap-4 text-xs font-mono">
            <div className={`p-4 rounded-xl border ${hoveredSymbol === 'S_qual' || hoveredSymbol === 'mu_qual' ? 'border-emerald-400 bg-emerald-500/15' : 'border-slate-700/60 bg-slate-900/55'}`}>
              <div className="text-emerald-300 font-bold mb-2">TRỤC CHẤT LƯỢNG (Z_qual)</div>
              <div>S_qual = <span className="text-white">{currentStep.data.S_qual} ★</span></div>
              <div>μ_qual = <span className="text-slate-300">{currentStep.data.mu_qual} ★</span></div>
              <div>σ_qual = <span className="text-slate-300">{currentStep.data.sigma_qual}</span></div>
              <div className="mt-2 pt-2 border-t border-slate-700 text-sm text-emerald-300 font-bold">
                z_qual = {formatSigned(currentStep.data.z_qual)}
              </div>
            </div>
            <div className={`p-4 rounded-xl border ${hoveredSymbol === 'P_i' || hoveredSymbol === 'mu_price' ? 'border-amber-400 bg-amber-500/15' : 'border-slate-700/60 bg-slate-900/55'}`}>
              <div className="text-amber-300 font-bold mb-2">TRỤC GIÁ NGÀNH (Z_price)</div>
              <div>P_i = <span className="text-white">{formatVnd(currentStep.data.P_i)}</span></div>
              <div>μ_price = <span className="text-slate-300">{formatVnd(currentStep.data.mu_price)}</span></div>
              <div>σ_price = <span className="text-slate-300">{formatVnd(currentStep.data.sigma_price)}</span></div>
              <div className="mt-2 pt-2 border-t border-slate-700 text-sm text-amber-300 font-bold">
                z_price = {formatSigned(currentStep.data.z_price)}
              </div>
            </div>
            <div className={`p-4 rounded-xl border ${hoveredSymbol === 'Z_score' ? 'border-cyan-400 bg-cyan-500/15' : 'border-cyan-500/40 bg-cyan-950/30'}`}>
              <div className="text-cyan-300 font-bold mb-2">KẾT QUẢ Zᵢ,ₜ & CỠ MẪU NGÀNH</div>
              <div>Ngành: <span className="text-white">{currentStep.data.category}</span></div>
              <div>Cỡ mẫu N_c = <span className="text-emerald-300 font-bold">{currentStep.data.N_c} ≥ 10 ✓</span></div>
              <div className="mt-3 text-2xl font-extrabold text-cyan-200 tabular-nums">
                Z = {formatSigned(currentStep.data.Z_score)}
              </div>
              <div className="text-[11px] text-slate-300 mt-1">
                {currentStep.data.Z_score >= 0 ? 'Định vị Giá–Chất lượng tốt hơn trung vị ngành.' : 'Giá cao hơn chất lượng tương đối — cần cải thiện điểm đánh giá hoặc giá.'}
              </div>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="grid lg:grid-cols-2 gap-5 items-center">
            <div className="space-y-2.5 text-xs font-mono">
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-700/60 flex justify-between">
                <span className="text-sky-300">Holt-Winters nền r̂_HW:</span>
                <span className="text-white font-bold tabular-nums">{formatPct(currentStep.data.r_hw, 2)}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/60 border border-amber-500/40 flex justify-between">
                <span className="text-amber-300">Cộng xung ABSA Σ(wₖ·Δpₖ):</span>
                <span className="text-amber-200 font-bold tabular-nums">{formatSigned(currentStep.data.absa_weighted_sum * 100, 2)}%</span>
              </div>
              <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/50 flex justify-between">
                <span className="text-rose-200">Tỷ lệ hoàn hiệu chỉnh r̃:</span>
                <span className="text-rose-300 font-extrabold tabular-nums">{formatPct(currentStep.data.r_tilde, 2)}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-1">
                <div className="p-2.5 rounded-lg bg-slate-900/70 border border-slate-700/60">
                  <div className="text-[10px] text-slate-400">RaR 7 ngày</div>
                  <div className="text-sm font-bold text-amber-300 tabular-nums">{formatVndCompact(currentStep.data.rar_7d)}</div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900/70 border border-slate-700/60">
                  <div className="text-[10px] text-slate-400">RaR 14 ngày</div>
                  <div className="text-sm font-bold text-orange-300 tabular-nums">{formatVndCompact(currentStep.data.rar_14d)}</div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900/70 border border-rose-500/40">
                  <div className="text-[10px] text-rose-300">RaR 30 ngày</div>
                  <div className="text-sm font-bold text-rose-300 tabular-nums">{formatVndCompact(currentStep.data.rar_30d)}</div>
                </div>
              </div>
            </div>

            {/* Live Monte Carlo Fan SVG */}
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-700/60">
              <div className="flex justify-between text-[11px] font-mono mb-2">
                <span className="text-rose-300">MONTE CARLO FAN ({mc.runs.toLocaleString()} RUNS)</span>
                <span className="text-amber-300 tabular-nums">VaR 95%: {formatVndCompact(mc.var_95_portfolio_rar_30d)}</span>
              </div>
              <svg viewBox="0 0 420 160" className="w-full h-36">
                {(() => {
                  const pts = mc.fan_series;
                  const maxVal = Math.max(...pts.map((p) => p.p95), 1);
                  const maxDay = Math.max(...pts.map((p) => p.day), 1);
                  const sx = (d: number) => 28 + (d / maxDay) * 375;
                  const sy = (v: number) => 142 - (v / maxVal) * 124;
                  const band90 = [
                    ...pts.map((p) => `${sx(p.day)},${sy(p.p95)}`),
                    ...[...pts].reverse().map((p) => `${sx(p.day)},${sy(p.p05)}`),
                  ].join(' ');
                  const band50 = [
                    ...pts.map((p) => `${sx(p.day)},${sy(p.p75)}`),
                    ...[...pts].reverse().map((p) => `${sx(p.day)},${sy(p.p25)}`),
                  ].join(' ');
                  const line50 = pts.map((p) => `${sx(p.day)},${sy(p.p50)}`).join(' ');
                  return (
                    <>
                      <polygon points={band90} fill="rgba(251,113,133,0.18)" />
                      <polygon points={band50} fill="rgba(251,113,133,0.34)" />
                      <polyline points={line50} fill="none" stroke="#38bdf8" strokeWidth="2.5" />
                      {pts.map((p) => (
                        <circle key={p.day} cx={sx(p.day)} cy={sy(p.p50)} r="3.2" fill="#e0f2fe" />
                      ))}
                    </>
                  );
                })()}
              </svg>
            </div>
          </div>
        )}

        {step === 6 && (
          <div className="space-y-4">
            {/* Expanding Rolling-Origin Walk-Forward Visual Proof of Zero Data Leakage */}
            <div className="space-y-2">
              <div className="text-xs font-mono text-emerald-300">
                EXPANDING ROLLING-ORIGIN FOLDS (TRAIN LUÔN NẰM TRƯỚC TEST — ZERO FUTURE LEAKAGE)
              </div>
              {val.walk_forward_folds.map((f) => {
                const total = Math.max(overview.dataset.time_series_days, 180);
                const trW = (f.train_end / total) * 100;
                const teW = ((f.test_end - f.test_start) / total) * 100;
                return (
                  <div key={f.fold} className="flex items-center gap-3 text-[11px] font-mono">
                    <span className="w-16 text-slate-400">Fold #{f.fold}</span>
                    <div className="flex-1 h-4 bg-slate-900/80 rounded-full overflow-hidden flex border border-slate-800">
                      <div
                        className={`h-full transition-all ${hoveredSymbol === 'Train' ? 'bg-sky-400' : 'bg-sky-500/55'}`}
                        style={{ width: `${trW}%` }}
                        title={`Train 0..${f.train_end}`}
                      />
                      <div
                        className={`h-full transition-all ${hoveredSymbol === 'Test' ? 'bg-emerald-300' : 'bg-emerald-500/85'}`}
                        style={{ width: `${Math.max(4, teW)}%` }}
                        title={`Test ${f.test_start}..${f.test_end}`}
                      />
                    </div>
                    <span className="w-24 text-right text-slate-400 tabular-nums">{f.date_cutoff}</span>
                  </div>
                );
              })}
            </div>

            <div className="grid md:grid-cols-3 gap-3 text-xs font-mono">
              {val.rolling_origin.map((r) => (
                <div key={r.horizon_days} className="p-3 rounded-xl bg-slate-900/65 border border-slate-700/70">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-sky-300 font-bold">Horizon h = {r.horizon_days}d</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] ${r.h1_significant_p05 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40' : 'bg-slate-800 text-slate-400'}`}>
                      p = {r.dm_p_value.toFixed(4)} {r.h1_significant_p05 ? '(H1 ✓)' : ''}
                    </span>
                  </div>
                  <div className="text-slate-300 tabular-nums">RMSE HW: {r.rmse_hw.toFixed(5)}</div>
                  <div className="text-cyan-300 font-bold tabular-nums">RMSE Nexus: {r.rmse_nexus.toFixed(5)} (−{r.rmse_reduction_pct}%)</div>
                  <div className="text-amber-300 tabular-nums">DM Stat: {r.dm_stat.toFixed(3)}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
