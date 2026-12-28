import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronDown, ChevronUp, GitCompare, ShieldCheck, XCircle } from 'lucide-react';
import { useNexusStore } from '../../store/useNexusStore';
import { formatSigned, formatVnd, formatVndCompact } from '../../utils/format';

export const FormulaEvolutionBanner: React.FC<{ onTriggerRefresh?: () => void; compact?: boolean }> = ({
  onTriggerRefresh,
  compact = false,
}) => {
  const overview = useNexusStore((s) => s.overview);
  const params = useNexusStore((s) => s.params);
  const updateParams = useNexusStore((s) => s.updateParams);
  const [showTable, setShowTable] = useState(!compact);

  const evo = overview?.formula_evolution;
  if (!evo) return null;

  const isV2 = (params.formula_version || evo.active_version) === 'v2_challenger';

  const switchVersion = (ver: 'v1_baseline' | 'v2_challenger') => {
    updateParams({ formula_version: ver });
    if (onTriggerRefresh) {
      setTimeout(onTriggerRefresh, 10);
    }
  };

  return (
    <div className="obsidian-glass rounded-2xl p-4 md:p-5 border border-[#C9A96E]/35 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-[0.13em] text-[#C9A96E] flex items-center gap-1.5">
            <GitCompare className="w-3.5 h-3.5" />
            TIẾN HÓA MÔ HÌNH ĐỊNH LƯỢNG: v1_BASELINE (NGUYÊN MẪU HUB) → v2_CHALLENGER (NÂNG CẤP)
          </div>
          <h3 className="text-sm md:text-base font-bold text-white mt-0.5">
            Đối Chiếu Trực Tiếp Hiệu Quả v1 vs. v2 — Bảo Toàn Vĩnh Viễn Mô Hình Nguyên Mẫu v1
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center p-1 rounded-lg bg-[#0b0e14] border border-white/10 text-xs">
            <button
              type="button"
              onClick={() => switchVersion('v1_baseline')}
              className={`px-3 py-1 rounded-md font-mono transition-all ${
                !isV2 ? 'exec-pill-active font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              v1 Nguyên mẫu HUB
            </button>
            <button
              type="button"
              onClick={() => switchVersion('v2_challenger')}
              className={`px-3 py-1 rounded-md font-mono transition-all ${
                isV2 ? 'exec-pill-active font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              v2 Nâng cấp (Eq 1–3)
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowTable(!showTable)}
            className="px-2.5 py-1.5 rounded-lg bg-[#12161f] border border-white/10 text-[11px] font-mono text-slate-300 hover:text-white flex items-center gap-1"
          >
            {showTable ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            {showTable ? 'Thu gọn bảng SKU' : 'Xem bảng đối chiếu SKU'}
          </button>
        </div>
      </div>

      {/* Live KPI Delta Strip: v1 vs v2 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs font-mono tabular-nums">
        <div className="p-3 rounded-xl bg-[#0d1016] border border-white/10">
          <div className="text-[10px] text-slate-400">SKU BÁN LỖ PHÁT HIỆN (v1 → v2)</div>
          <div className="text-sm font-bold text-white mt-1 flex items-center gap-1.5">
            <span className="text-slate-300">{evo.v1_kpi.losing_sku_count}</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#C9A96E]" />
            <span className="text-[#E05252]">{evo.v2_kpi.losing_sku_count} SKU</span>
            <span className="text-[10px] text-rose-300">(+{evo.v2_kpi.fragile_skus_count} rủi ro đuôi)</span>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-[#0d1016] border border-white/10">
          <div className="text-[10px] text-slate-400">GIẢM NHIỄU TỶ LỆ HOÀN (EB)</div>
          <div className="text-sm font-bold text-[#2EBD85] mt-1">
            −{evo.v2_kpi.eb_return_variance_reduction_pct}% phương sai
          </div>
          <div className="text-[10px] text-slate-400">Beta-Binomial Empirical-Bayes</div>
        </div>

        <div className="p-3 rounded-xl bg-[#0d1016] border border-white/10">
          <div className="text-[10px] text-slate-400">ĐỆM GIAM VỐN & ĐUÔI CVaR₉₅</div>
          <div className="text-sm font-bold text-[#EBD5AB] mt-1">
            {formatVnd(evo.v2_kpi.avg_wc_cost_vnd + evo.v2_kpi.avg_cvar95_penalty_vnd)}/đơn
          </div>
          <div className="text-[10px] text-slate-400">
            Vốn: {formatVndCompact(evo.v2_kpi.avg_wc_cost_vnd)} • CVaR₉₅: {formatVndCompact(evo.v2_kpi.avg_cvar95_penalty_vnd)}
          </div>
        </div>

        <div className="p-3 rounded-xl bg-[#0f1c18] border border-[#2EBD85]/40">
          <div className="text-[10px] text-slate-300 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-[#2EBD85]" /> TRẠNG THÁI CHỐNG OVERFIT
          </div>
          <div className="text-sm font-bold text-[#2EBD85] mt-1">3 ACCEPTED • 1 REJECTED</div>
          <div className="text-[10px] text-slate-300">Eq 4 giữ nguyên v1_Baseline</div>
        </div>
      </div>

      {/* 4-Equation Evolution Process Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {evo.stages.map((st) => {
          const accepted = st.verdict === 'ACCEPTED';
          return (
            <div
              key={st.eq_id}
              className={`p-3 rounded-xl border space-y-1.5 text-xs ${
                accepted
                  ? 'bg-[#0e131b] border-[#2EBD85]/35'
                  : 'bg-[#161215] border-[#E05252]/35'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-mono text-[10px] font-bold text-[#C9A96E] uppercase">{st.eq_id}</span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[9.5px] font-mono font-bold flex items-center gap-1 ${
                    accepted
                      ? 'bg-[#2EBD85]/15 text-[#2EBD85]'
                      : 'bg-[#E05252]/15 text-[#E05252]'
                  }`}
                >
                  {accepted ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                  {accepted ? 'ACCEPTED (v2)' : 'REJECTED (Giữ v1)'}
                </span>
              </div>
              <div className="font-semibold text-white text-[11.5px] leading-snug">{st.title_vi}</div>
              <div className="text-[11px] text-slate-400">
                <strong className="text-slate-300">v1:</strong> {st.v1_summary}
              </div>
              <div className="text-[11px] text-slate-200">
                <strong className="text-[#EBD5AB]">v2:</strong> {st.v2_summary}
              </div>
              <div className="pt-1 border-t border-white/10 text-[10.5px] font-mono text-[#2EBD85]">
                {st.delta_highlight}
              </div>
            </div>
          );
        })}
      </div>

      {/* Side-by-Side Real SKU Comparison Table (v1 vs v2) */}
      {showTable && evo.sku_comparison.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#0a0d12]">
          <table className="w-full text-xs font-mono tabular-nums">
            <thead className="bg-[#12161f] text-[10px] uppercase text-slate-400">
              <tr>
                <th className="text-left px-3 py-2">SKU</th>
                <th className="text-right px-2 py-2">Hoàn v1 → EB v2</th>
                <th className="text-right px-2 py-2">CMᵢ v1 (Gốc)</th>
                <th className="text-right px-2 py-2">CMᵢ v2 (Rủi ro)</th>
                <th className="text-right px-2 py-2">Giam vốn + CVaR₉₅</th>
                <th className="text-right px-2 py-2">Z v1 → Robust v2</th>
                <th className="text-center px-3 py-2">Cảnh báo Đuôi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {evo.sku_comparison.slice(0, 8).map((row) => (
                <tr key={row.sku_id} className="hover:bg-white/[0.03]">
                  <td className="px-3 py-2 text-white font-semibold">
                    {row.sku_id} <span className="text-[10px] text-slate-500">({row.category})</span>
                  </td>
                  <td className="text-right px-2 py-2 text-slate-300">
                    {row.r_v1_pct}% → <span className="text-[#EBD5AB]">{row.r_v2_eb_pct}%</span>
                  </td>
                  <td className={`text-right px-2 py-2 ${row.cm_v1 >= 0 ? 'text-slate-200' : 'text-rose-400'}`}>
                    {formatVnd(row.cm_v1)}
                  </td>
                  <td className={`text-right px-2 py-2 font-bold ${row.cm_v2 >= 0 ? 'text-[#2EBD85]' : 'text-[#E05252]'}`}>
                    {formatVnd(row.cm_v2)}
                  </td>
                  <td className="text-right px-2 py-2 text-[#D49B4B]">
                    −{formatVnd(row.wc_cost + row.cvar95_penalty)}
                  </td>
                  <td className="text-right px-2 py-2 text-slate-300">
                    {formatSigned(row.z_v1, 2)} → <span className="text-[#C9A96E]">{formatSigned(row.z_v2, 2)}</span>
                  </td>
                  <td className="text-center px-3 py-2">
                    {row.flips_negative_under_tail_risk ? (
                      <span className="px-2 py-0.5 rounded bg-[#E05252]/20 border border-[#E05252]/50 text-rose-200 text-[10px]">
                        Lật lỗ dưới CVaR₉₅
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-500">Ổn định</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
