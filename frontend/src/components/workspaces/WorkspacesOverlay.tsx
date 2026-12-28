import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Flame,
  Layers,
  Orbit,
  ShieldAlert,
  Sliders,
  Sparkles,
  TrendingDown,
  Upload,
  Users,
  Wrench,
} from 'lucide-react';
import { useNexusStore } from '../../store/useNexusStore';
import { uploadSellerDataset } from '../../services/api';
import { formatPct, formatSigned, formatVnd, formatVndCompact } from '../../utils/format';
import type { GalaxyFilterLayer } from '../../types/nexus';

const ASPECT_VI: Record<string, string> = {
  chat_lieu: 'Chất liệu',
  kich_co: 'Kích cỡ',
  dong_goi: 'Đóng gói',
  hau_mai: 'Hậu mãi',
};

export const WorkspacesOverlay: React.FC<{ onTriggerRefresh: () => void }> = ({ onTriggerRefresh }) => {
  const workspace = useNexusStore((s) => s.workspace);
  const overview = useNexusStore((s) => s.overview);
  const params = useNexusStore((s) => s.params);
  const updateParams = useNexusStore((s) => s.updateParams);
  const feePresets = useNexusStore((s) => s.feePresets);
  const galaxyFilter = useNexusStore((s) => s.galaxyFilter);
  const setGalaxyFilter = useNexusStore((s) => s.setGalaxyFilter);
  const selectedSkuId = useNexusStore((s) => s.selectedSkuId);
  const setSelectedSkuId = useNexusStore((s) => s.setSelectedSkuId);
  const setOverview = useNexusStore((s) => s.setOverview);
  const setDatasetsCatalog = useNexusStore((s) => s.setCatalog);
  const datasets = useNexusStore((s) => s.datasets);

  const [uploading, setUploading] = useState(false);
  const [uploadNote, setUploadNote] = useState<string | null>(null);
  const [retentionBudgetM, setRetentionBudgetM] = useState(8);
  const fileRef = useRef<HTMLInputElement>(null);

  const selectedSku = useMemo(() => {
    if (!overview) return null;
    return overview.skus.find((s) => s.sku_id === selectedSkuId) || overview.skus[0] || null;
  }, [overview, selectedSkuId]);

  if (!overview) return null;

  const kpi = overview.summary_kpi;
  const q = overview.sme_3_questions;
  const val = overview.validation;
  const mc = overview.monte_carlo;

  const handleFileUpload = async (file: File) => {
    setUploading(true);
    setUploadNote(null);
    try {
      const res = await uploadSellerDataset(file);
      updateParams({ dataset_id: res.dataset_id });
      setOverview(res.overview);
      const exists = datasets.some((d) => d.dataset_id === res.dataset_id);
      if (!exists) {
        setDatasetsCatalog(
          [
            ...datasets,
            {
              dataset_id: res.dataset_id,
              title: res.overview.dataset.title,
              source_name: res.overview.dataset.source_name,
              source_type: res.overview.dataset.source_type,
              row_count: res.overview.dataset.row_count,
              sku_count: res.overview.dataset.sku_count,
              category_counts: res.overview.dataset.category_counts,
              provenance_sha256: res.overview.dataset.provenance_sha256,
            },
          ],
          feePresets
        );
      }
      setUploadNote(
        `Đã nạp ${res.overview.dataset.row_count} dòng (${res.overview.dataset.sku_count} SKU) & ẩn danh SHA-256 thành công!`
      );
    } catch (e: any) {
      setUploadNote(`Lỗi tải tệp: ${e?.message || 'Không hợp lệ'}`);
    } finally {
      setUploading(false);
    }
  };

  // ===========================================================================
  // WORKSPACE 1: 3D MARGIN TERRAIN (CM_i + 2026 FEE-SHOCK + SME 3 QUESTIONS)
  // ===========================================================================
  if (workspace === 'margin') {
    const losingSkus = overview.skus.filter((s) => s.is_losing_money);
    return (
      <div className="pointer-events-none grid grid-cols-1 lg:grid-cols-12 gap-4 items-start pb-24">
        {/* Left Floating Column: SME 3 Plain-Vietnamese Cash-Flow Questions + Dropzone */}
        <div className="pointer-events-auto lg:col-span-4 space-y-3">
          <div className="obsidian-glass rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#C9A96E]">
                TRẢ LỜI NHANH 3 CÂU HỎI DÒNG TIỀN SME
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-[#2EBD85] border border-emerald-400/30">
                100% Python Thực
              </span>
            </div>

            {/* Q1: SKU nào đang lỗ? */}
            <div className={`p-3 rounded-xl border ${kpi.losing_sku_count > 0 ? 'bg-[#201214] border-rose-500/50 pulse-coral' : 'bg-[#101c18] border-emerald-500/35'}`}>
              <div className="flex items-center justify-between text-xs font-semibold text-white">
                <span className="flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-[#E05252]" /> 1. SKU nào đang bán lỗ (CMᵢ &lt; 0)?
                </span>
                <span className="font-mono text-[#E05252] tabular-nums font-bold">
                  {kpi.losing_sku_count}/{kpi.total_skus} SKU
                </span>
              </div>
              {kpi.flipped_negative_count > 0 && (
                <div className="text-[11px] text-[#D49B4B] mt-1 font-mono">
                  ⚡ {kpi.flipped_negative_count} SKU vừa lật từ Lãi → Lỗ do cú sốc phí/voucher!
                </div>
              )}
              <div className="mt-2 space-y-1 max-h-28 overflow-y-auto pr-1">
                {losingSkus.slice(0, 4).map((s) => (
                  <div key={s.sku_id} className="flex items-center justify-between text-[11px] bg-slate-950/55 px-2.5 py-1.5 rounded-lg border border-rose-500/25">
                    <div className="truncate pr-2">
                      <span className="font-mono text-[#E05252]">{s.sku_id}</span>{' '}
                      <span className="text-slate-200">{s.sku_name}</span>
                      {s.flipped_negative_under_shock && (
                        <span className="ml-1 text-[9px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-200">LẬT LỖ</span>
                      )}
                    </div>
                    <div className="text-right font-mono tabular-nums shrink-0">
                      <div className="text-[#E05252] font-bold">{formatVnd(s.cm_i)}/đơn</div>
                      <div className="text-[9px] text-slate-400">Hòa vốn: {formatVnd(s.break_even_price)}</div>
                    </div>
                  </div>
                ))}
                {losingSkus.length === 0 && (
                  <div className="text-xs text-[#2EBD85]">Chưa có SKU nào lỗ ở mức phí hiện tại.</div>
                )}
              </div>
            </div>

            {/* Q2: Tuần tới rủi ro hoàn bao nhiêu? */}
            <div className="p-3 rounded-xl bg-[#1e1810] border border-amber-500/35">
              <div className="flex items-center justify-between text-xs font-semibold text-white">
                <span className="flex items-center gap-1.5">
                  <TrendingDown className="w-4 h-4 text-[#D49B4B]" /> 2. Tuần tới rủi ro hoàn bao nhiêu?
                </span>
                <span className="font-mono text-[#D49B4B] font-bold tabular-nums">
                  {formatVndCompact(q.q2_next_week_rar_vnd)}
                </span>
              </div>
              <div className="text-[11px] text-slate-300 mt-1 flex justify-between font-mono tabular-nums">
                <span>Dự báo RaR 30 ngày:</span>
                <span className="text-[#E05252] font-bold">{formatVndCompact(q.q2_next_month_rar_vnd)}</span>
              </div>
              <div className="text-[11px] text-[#2EBD85] mt-0.5 flex justify-between font-mono tabular-nums">
                <span>Tiết kiệm được nếu xử lý Playbook:</span>
                <span className="font-bold">+{formatVndCompact(kpi.playbook_potential_saved_30d_vnd)}</span>
              </div>
            </div>

            {/* Q3: Nên giữ chân nhóm khách nào? */}
            <div className="p-3 rounded-xl bg-[#12161f] border border-white/10">
              <div className="flex items-center justify-between text-xs font-semibold text-white">
                <span className="flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-slate-300" /> 3. Nên giữ chân nhóm khách nào?
                </span>
                <span className="font-mono text-slate-200 font-bold tabular-nums">
                  {q.q3_retention_priority.vip_at_risk_count} VIP
                </span>
              </div>
              <div className="text-[11px] text-slate-300 mt-1">
                CLV có nguy cơ rời bỏ:{' '}
                <span className="font-mono text-[#C9A96E] font-bold tabular-nums">
                  {formatVndCompact(q.q3_retention_priority.total_clv_at_stake_vnd)}
                </span>{' '}
                • Ngân sách voucher đề xuất:{' '}
                <span className="font-mono text-[#2EBD85] font-bold tabular-nums">
                  {formatVndCompact(q.q3_retention_priority.recommended_retention_budget_vnd)}
                </span>
              </div>
            </div>
          </div>

          {/* One-Click Seller CSV/Excel Dropzone */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const f = e.dataTransfer.files?.[0];
              if (f) handleFileUpload(f);
            }}
            onClick={() => fileRef.current?.click()}
            className="obsidian-glass obsidian-card-hover rounded-2xl p-4 cursor-pointer border-dashed border-[#C9A96E]/35"
          >
            <input
              ref={fileRef}
              type="file"
              accept=".csv,.xlsx,.xls"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFileUpload(f);
              }}
            />
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-sky-500/20 border border-[#C9A96E]/35 flex items-center justify-center shrink-0">
                <Upload className="w-5 h-5 text-[#C9A96E]" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">
                  {uploading ? 'Đang nạp & ẩn danh SHA-256...' : 'Kéo thả CSV / Excel Shopee–TikTok (1-Click)'}
                </div>
                <div className="text-[11px] text-slate-400">
                  Tự động map cột & xóa SĐT/Email bằng Salted SHA-256 trước khi tính
                </div>
              </div>
            </div>
            {uploadNote && (
              <div className="mt-2 text-[11px] font-mono text-[#2EBD85] bg-emerald-950/35 px-2.5 py-1.5 rounded-lg border border-emerald-500/30">
                {uploadNote}
              </div>
            )}
          </div>
        </div>

        {/* Center Spacer: Leaves the 3D Margin Terrain & Nebula unobstructed */}
        <div className="hidden lg:block lg:col-span-4" />

        {/* Right Floating Column: 2026 Fee-Shock & Flash-Sale Stress-Test Simulator + Playbook */}
        <div className="pointer-events-auto lg:col-span-4 space-y-3">
          <div className="obsidian-glass rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#D49B4B] flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5" /> MÔ PHỎNG SỐC PHÍ SÀN 2026 & FLASH-SALE
              </span>
            </div>

            <div>
              <label className="text-[11px] text-slate-300 block mb-1">Cấu trúc phí sàn 2026 (Shopee / TikTok)</label>
              <select
                value={params.fee_preset_id}
                onChange={(e) => {
                  updateParams({ fee_preset_id: e.target.value });
                  setTimeout(onTriggerRefresh, 10);
                }}
                className="w-full rounded-xl bg-slate-900/85 border border-slate-700/80 px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-sky-400"
              >
                {feePresets.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2.5">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">Tăng phí sàn bổ sung (Fee Hike)</span>
                  <span className="font-mono font-bold text-[#E05252] tabular-nums">+{params.fee_hike_pct.toFixed(1)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={8}
                  step={0.5}
                  value={params.fee_hike_pct}
                  onChange={(e) => updateParams({ fee_hike_pct: Number(e.target.value) })}
                  onMouseUp={onTriggerRefresh}
                  onTouchEnd={onTriggerRefresh}
                  className="w-full accent-[#E05252]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">Voucher Flash-Sale chủ shop chịu</span>
                  <span className="font-mono font-bold text-[#D49B4B] tabular-nums">−{params.voucher_pct.toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={25}
                  step={1}
                  value={params.voucher_pct}
                  onChange={(e) => updateParams({ voucher_pct: Number(e.target.value) })}
                  onMouseUp={onTriggerRefresh}
                  onTouchEnd={onTriggerRefresh}
                  className="w-full accent-[#D49B4B]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">Sốc tỷ lệ hoàn hàng toàn sàn</span>
                  <span className="font-mono font-bold text-[#C9A96E] tabular-nums">{formatSigned(params.return_shock_pct, 1)}%</span>
                </div>
                <input
                  type="range"
                  min={-3}
                  max={12}
                  step={0.5}
                  value={params.return_shock_pct}
                  onChange={(e) => updateParams({ return_shock_pct: Number(e.target.value) })}
                  onMouseUp={onTriggerRefresh}
                  onTouchEnd={onTriggerRefresh}
                  className="w-full accent-[#C9A96E]"
                />
              </div>
            </div>

            <button
              onClick={onTriggerRefresh}
              className="w-full py-2 rounded-xl exec-btn-brass text-xs font-semibold text-white transition-all"
            >
              Tính lại Địa hình CMᵢ & RaR qua FastAPI
            </button>
          </div>

          {/* Root-Cause Action Playbook */}
          <div className="obsidian-glass rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#2EBD85] flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5" /> PLAYBOOK HÀNH ĐỘNG TỪ XUNG Δp
              </span>
              <span className="text-[11px] font-mono text-[#2EBD85] font-bold tabular-nums">
                Cứu {formatVndCompact(kpi.playbook_potential_saved_30d_vnd)}/30d
              </span>
            </div>
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {overview.playbook.slice(0, 4).map((p) => (
                <div key={`${p.sku_id}-${p.aspect_key}`} className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-700/60 space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono text-[#C9A96E] font-bold">#{p.priority_rank} {p.sku_id} • {p.aspect_label_vi} (+{p.delta_p_pct}%)</span>
                    <span className="font-mono text-[#2EBD85] font-bold tabular-nums">+{formatVndCompact(p.estimated_rar_saved_30d_vnd)}</span>
                  </div>
                  <div className="text-xs font-medium text-white">{p.action_title_vi}</div>
                  <div className="text-[11px] text-slate-400">• {p.operational_steps_vi[0]}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ===========================================================================
  // WORKSPACE 2: 3D SKU GALAXY (Z_{i,t} + TOGGLEABLE HIGHLIGHT LAYERS)
  // ===========================================================================
  if (workspace === 'galaxy') {
    const layers: Array<{ id: GalaxyFilterLayer; label: string; count: number; color: string }> = [
      { id: 'all', label: 'Tất cả SKU', count: overview.skus.length, color: 'sky' },
      { id: 'losing', label: 'Bán lỗ (CMᵢ < 0)', count: overview.skus.filter((s) => s.is_losing_money).length, color: 'rose' },
      { id: 'high_return', label: 'Hoàn cao (≥14%)', count: overview.skus.filter((s) => s.adjusted_return_rate >= 0.14).length, color: 'amber' },
      {
        id: 'complaint_spike',
        label: 'Phàn nàn Đóng gói / Chất liệu',
        count: overview.skus.filter((s) => (s.delta_p.dong_goi || 0) >= 0.05 || (s.delta_p.chat_lieu || 0) >= 0.05).length,
        color: 'violet',
      },
      { id: 'high_margin', label: 'Biên cao (≥18%)', count: overview.skus.filter((s) => s.cm_margin_pct >= 18).length, color: 'emerald' },
    ];

    return (
      <div className="pointer-events-none grid grid-cols-1 md:grid-cols-12 gap-4 items-start pb-28">
        <div className="pointer-events-auto md:col-span-4 space-y-3">
          <div className="obsidian-glass rounded-2xl p-4 space-y-3">
            <div className="text-[11px] font-mono uppercase tracking-wider text-[#C9A96E] flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" /> LỚP LỌC THIÊN HÀ SKU (Zᵢ,ₜ • N_c ≥ 10)
            </div>
            <div className="flex flex-wrap gap-2">
              {layers.map((l) => {
                const active = galaxyFilter === l.id;
                return (
                  <button
                    key={l.id}
                    onClick={() => setGalaxyFilter(l.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all flex items-center gap-1.5 ${
                      active
                        ? 'exec-pill-active'
                        : 'bg-slate-900/60 border-slate-700/70 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    <span>{l.label}</span>
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-950/70 text-[#C9A96E] tabular-nums">
                      {l.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Category Sample Size Badges */}
            <div className="pt-2 border-t border-slate-800 space-y-1.5">
              <div className="text-[10px] font-mono text-slate-400 uppercase">Kiểm chứng cỡ mẫu ngành N_c ≥ 10</div>
              {Object.entries(overview.category_stats).map(([cat, st]) => (
                <div key={cat} className="flex items-center justify-between text-xs bg-slate-950/55 px-2.5 py-1.5 rounded-lg border border-slate-800">
                  <span className="truncate text-slate-200 pr-2">{cat}</span>
                  <span className="font-mono text-[11px] text-[#2EBD85] shrink-0 tabular-nums">
                    N={st.n_c} ✓ • μP={formatVndCompact(st.mu_price)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="hidden md:block md:col-span-4" />

        <div className="pointer-events-auto md:col-span-4 space-y-3">
          {selectedSku && (
            <div className="obsidian-glass rounded-2xl p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-mono text-[#C9A96E]">{selectedSku.sku_id} • {selectedSku.category}</div>
                  <h3 className="text-sm font-bold text-white">{selectedSku.sku_name}</h3>
                </div>
                <span className={`font-mono text-xs font-bold px-2.5 py-1 rounded-lg tabular-nums ${selectedSku.z_score >= 0 ? 'bg-emerald-500/20 text-[#2EBD85] border border-emerald-400/40' : 'bg-amber-500/20 text-[#D49B4B] border border-amber-400/40'}`}>
                  Z = {formatSigned(selectedSku.z_score)}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs font-mono tabular-nums">
                <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800">
                  <div className="text-[10px] text-slate-400">Biên CMᵢ / Giá bán</div>
                  <div className={selectedSku.cm_i < 0 ? 'text-[#E05252] font-bold' : 'text-[#2EBD85] font-bold'}>
                    {formatVnd(selectedSku.cm_i)} ({selectedSku.cm_margin_pct}%)
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800">
                  <div className="text-[10px] text-slate-400">Tỷ lệ hoàn r̃ / Ngưỡng r_max</div>
                  <div className="text-[#D49B4B] font-bold">
                    {formatPct(selectedSku.adjusted_return_rate)} / {formatPct(selectedSku.max_tolerable_return_rate)}
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800">
                  <div className="text-[10px] text-slate-400">Đánh giá / Giá hòa vốn</div>
                  <div className="text-[#EBD5AB]">{selectedSku.quality_score}★ • {formatVnd(selectedSku.break_even_price)}</div>
                </div>
                <div className="p-2 rounded-lg bg-slate-950/60 border border-slate-800">
                  <div className="text-[10px] text-slate-400">RaR 30 ngày / Khía cạnh chính</div>
                  <div className="text-[#E05252] font-bold">
                    {formatVndCompact(selectedSku.rar_30d)} ({ASPECT_VI[selectedSku.dominant_complaint_aspect]})
                  </div>
                </div>
              </div>
              <div className="text-[11px] text-slate-300 italic bg-slate-950/50 p-2.5 rounded-lg border border-slate-800">
                “{selectedSku.sample_review}”
              </div>
            </div>
          )}

          {/* Compact Scrollable SKU Table */}
          <div className="obsidian-glass rounded-2xl p-3">
            <div className="text-[11px] font-mono text-slate-400 mb-2">CLICK MÃ SKU ĐỂ SOI TRÊN THIÊN HÀ 3D</div>
            <div className="max-h-44 overflow-y-auto space-y-1 pr-1">
              {overview.skus.map((s) => (
                <button
                  key={s.sku_id}
                  onClick={() => setSelectedSkuId(s.sku_id)}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] flex items-center justify-between border transition-all ${
                    selectedSku?.sku_id === s.sku_id
                      ? 'exec-pill-active'
                      : 'bg-slate-950/45 border-slate-800/70 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <span className="truncate pr-2 font-mono">{s.sku_id} • {s.sku_name}</span>
                  <span className={`font-mono tabular-nums shrink-0 font-bold ${s.z_score >= 0 ? 'text-[#2EBD85]' : 'text-[#D49B4B]'}`}>
                    Z {formatSigned(s.z_score)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ===========================================================================
  // WORKSPACE 3: 3D RISK PEAKS (RaR) & MONTE CARLO FAN + H1 DIEBOLD-MARIANO
  // ===========================================================================
  if (workspace === 'risk') {
    const activeHorizon = val.rolling_origin.find((r) => r.horizon_days === params.horizon_days) || val.rolling_origin[val.rolling_origin.length - 1];
    return (
      <div className="pointer-events-none grid grid-cols-1 lg:grid-cols-12 gap-4 items-start pb-24">
        <div className="pointer-events-auto lg:col-span-5 space-y-3">
          <div className="obsidian-glass rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase text-[#E05252] flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" /> SO SÁNH HW vs HW+Δp (GIẢ THUYẾT H1)
              </span>
              <div className="flex gap-1">
                {([7, 14, 30] as const).map((h) => (
                  <button
                    key={h}
                    onClick={() => {
                      updateParams({ horizon_days: h });
                      setTimeout(onTriggerRefresh, 10);
                    }}
                    className={`px-2 py-0.5 rounded-lg text-[11px] font-mono border ${
                      params.horizon_days === h
                        ? 'bg-[#E05252]/25 border-rose-400 text-white'
                        : 'bg-slate-900/60 border-slate-700 text-slate-400'
                    }`}
                  >
                    {h}d
                  </button>
                ))}
              </div>
            </div>

            {/* HW vs Nexus Out-of-Sample SVG Curve */}
            {activeHorizon ? (
              <div className="p-3 rounded-xl bg-slate-950/65 border border-slate-800">
                <div className="flex justify-between text-[11px] font-mono mb-2">
                  <span className="text-slate-300">Cửa sổ Test ngoài mẫu (h={activeHorizon.horizon_days} ngày)</span>
                  <span className="text-[#2EBD85] font-bold">
                    DM = {activeHorizon.dm_stat.toFixed(2)} (p={activeHorizon.dm_p_value.toFixed(4)})
                  </span>
                </div>
                <svg viewBox="0 0 420 135" className="w-full h-32">
                  {(() => {
                    const act = activeHorizon.latest_window_actual;
                    const hw = activeHorizon.latest_window_hw;
                    const nx = activeHorizon.latest_window_nexus;
                    const allVals = [...act, ...hw, ...nx];
                    const minV = Math.min(...allVals) * 0.9;
                    const maxV = Math.max(...allVals) * 1.08;
                    const span = Math.max(maxV - minV, 0.01);
                    const sx = (i: number) => 20 + (i / Math.max(act.length - 1, 1)) * 384;
                    const sy = (v: number) => 120 - ((v - minV) / span) * 102;
                    return (
                      <>
                        <polyline points={act.map((v, i) => `${sx(i)},${sy(v)}`).join(' ')} fill="none" stroke="#f8fafc" strokeWidth="2.2" />
                        <polyline points={hw.map((v, i) => `${sx(i)},${sy(v)}`).join(' ')} fill="none" stroke="#94a3b8" strokeWidth="1.8" strokeDasharray="5 4" />
                        <polyline points={nx.map((v, i) => `${sx(i)},${sy(v)}`).join(' ')} fill="none" stroke="#c9a96e" strokeWidth="2.4" />
                      </>
                    );
                  })()}
                </svg>
                <div className="flex items-center gap-4 text-[10px] font-mono text-slate-300 mt-1">
                  <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-white inline-block" /> Thực tế</span>
                  <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-slate-400 inline-block" /> Baseline HW ({activeHorizon.rmse_hw.toFixed(4)})</span>
                  <span className="flex items-center gap-1 text-[#C9A96E]"><span className="w-3 h-0.5 bg-[#C9A96E] inline-block" /> Nexus HW+Δp ({activeHorizon.rmse_nexus.toFixed(4)}, −{activeHorizon.rmse_reduction_pct}%)</span>
                </div>
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-slate-950/65 border border-white/10 text-xs text-slate-400 leading-relaxed">
                {val.note || 'Chưa đủ chuỗi thời gian thực (≥ 35 ngày) hoặc cần Backend Python để kiểm định Rolling-Origin & Diebold-Mariano (H1). Hệ thống không bịa đặt số liệu kiểm định.'}
              </div>
            )}

            {/* NNLS Weights w_k >= 0 */}
            <div className="grid grid-cols-4 gap-2 text-center font-mono text-[11px]">
              {(['chat_lieu', 'kich_co', 'dong_goi', 'hau_mai'] as const).map((k) => (
                <div key={k} className="p-2 rounded-lg bg-slate-950/60 border border-slate-800">
                  <div className="text-[10px] text-slate-400">{ASPECT_VI[k]}</div>
                  <div className="text-[#D49B4B] font-bold tabular-nums">w={overview.weights_nnls[k].toFixed(3)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="hidden lg:block lg:col-span-2" />

        <div className="pointer-events-auto lg:col-span-5 space-y-3">
          <div className="obsidian-glass rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase text-[#D49B4B] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> QUẠT ĐỘ NHẠY MONTE CARLO ({mc.runs.toLocaleString()} RUNS)
              </span>
              <select
                value={params.monte_carlo_runs}
                onChange={(e) => {
                  updateParams({ monte_carlo_runs: Number(e.target.value) });
                  setTimeout(onTriggerRefresh, 10);
                }}
                className="rounded-lg bg-slate-900 border border-slate-700 px-2 py-0.5 text-[11px] font-mono text-slate-200"
              >
                <option value={1000}>1,000 runs</option>
                <option value={2000}>2,000 runs</option>
                <option value={5000}>5,000 runs</option>
              </select>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs font-mono tabular-nums">
              <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
                <div className="text-[10px] text-slate-400">RaR Kỳ vọng ({params.horizon_days}d)</div>
                <div className="text-[#D49B4B] font-bold">{formatVndCompact(mc.expected_portfolio_rar)}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-[#201214] border border-rose-500/40">
                <div className="text-[10px] text-[#E05252]">VaR 95% RaR</div>
                <div className="text-rose-200 font-bold">{formatVndCompact(mc.var_95_portfolio_rar_30d)}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
                <div className="text-[10px] text-slate-400">Xác suất SKU lỗ</div>
                <div className="text-[#E05252] font-bold">{mc.prob_sku_negative_margin_pct}%</div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/65 border border-slate-800">
              <svg viewBox="0 0 420 140" className="w-full h-32">
                {(() => {
                  const pts = mc.fan_series;
                  const maxVal = Math.max(...pts.map((p) => p.p95), 1);
                  const maxDay = Math.max(...pts.map((p) => p.day), 1);
                  const sx = (d: number) => 22 + (d / maxDay) * 380;
                  const sy = (v: number) => 124 - (v / maxVal) * 108;
                  const b90 = [...pts.map((p) => `${sx(p.day)},${sy(p.p95)}`), ...[...pts].reverse().map((p) => `${sx(p.day)},${sy(p.p05)}`)].join(' ');
                  const b50 = [...pts.map((p) => `${sx(p.day)},${sy(p.p75)}`), ...[...pts].reverse().map((p) => `${sx(p.day)},${sy(p.p25)}`)].join(' ');
                  const med = pts.map((p) => `${sx(p.day)},${sy(p.p50)}`).join(' ');
                  return (
                    <>
                      <polygon points={b90} fill="rgba(251,113,133,0.18)" />
                      <polygon points={b50} fill="rgba(251,191,36,0.28)" />
                      <polyline points={med} fill="none" stroke="#c9a96e" strokeWidth="2.5" />
                      {pts.map((p) => (
                        <text key={p.day} x={sx(p.day)} y={136} textAnchor="middle" fill="#94a3b8" fontSize="9">
                          D{p.day}
                        </text>
                      ))}
                    </>
                  );
                })()}
              </svg>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ===========================================================================
  // WORKSPACE 4: 3D CUSTOMER ORBIT (CLV-RaR MATRIX + RETENTION PLANNER + H2)
  // ===========================================================================
  const h2 = val.holdout_clv_h2;
  const vipAtRisk = overview.customers
    .filter((c) => c.action_quadrant.startsWith('Giữ chân VIP'))
    .sort((a, b) => b.clv_extended - a.clv_extended);
  const savedClvEstimate = Math.min(
    vipAtRisk.reduce((acc, c) => acc + c.clv_extended, 0),
    retentionBudgetM * 1e6 * 3.8
  );

  return (
    <div className="pointer-events-none grid grid-cols-1 lg:grid-cols-12 gap-4 items-start pb-24">
      <div className="pointer-events-auto lg:col-span-5 space-y-3">
        <div className="obsidian-glass rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase text-[#2EBD85] flex items-center gap-1.5">
              <Orbit className="w-3.5 h-3.5" /> KIỂM ĐỊNH 70/30 HOLDOUT — CLV MỞ RỘNG vs BG/NBD (H2)
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-[#2EBD85] border border-emerald-400/40">
              {h2.h2_beats_bgnbd ? 'H2 Vượt trội ✓' : 'Holdout Live'}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs font-mono tabular-nums">
            <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
              <div className="text-[10px] text-slate-400">ROC-AUC (30% Test)</div>
              <div className="text-[#2EBD85] font-bold text-sm">
                {h2.roc_auc != null ? h2.roc_auc.toFixed(4) : 'N/A'}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
              <div className="text-[10px] text-slate-400">PR-AUC</div>
              <div className="text-[#C9A96E] font-bold text-sm">
                {h2.pr_auc != null ? h2.pr_auc.toFixed(4) : 'N/A'}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
              <div className="text-[10px] text-slate-400">Brier Score</div>
              <div className="text-[#D49B4B] font-bold text-sm">
                {h2.brier_score != null ? h2.brier_score.toFixed(4) : 'N/A'}
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1.5 text-xs font-mono tabular-nums">
            <div className="flex justify-between">
              <span className="text-[#C9A96E]">RMSE CLV Mở rộng (RFM + pₖ + Price):</span>
              <span className="text-[#2EBD85] font-bold">
                {h2.clv_rmse_extended != null ? formatVnd(h2.clv_rmse_extended) : 'N/A'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">RMSE Benchmark BG/NBD + Gamma-Gamma:</span>
              <span className="text-slate-300">
                {h2.clv_rmse_bgnbd_gg != null ? formatVnd(h2.clv_rmse_bgnbd_gg) : 'N/A'}
              </span>
            </div>
            <div className="text-[10px] text-slate-400 pt-1">
              {h2.roc_auc != null
                ? `Split chuẩn: ${h2.calibration_size} Calibration (70%) / ${h2.holdout_size} Holdout (30%) • Tự động chuyển Gross pre-CAC khi thiếu CAC_j.`
                : 'Chưa đủ dữ liệu khách hàng thực (≥ 15 khách) hoặc cần Backend Python để kiểm định Holdout 70/30.'}
            </div>
          </div>
        </div>
      </div>

      <div className="hidden lg:block lg:col-span-2" />

      <div className="pointer-events-auto lg:col-span-5 space-y-3">
        <div className="obsidian-glass rounded-2xl p-4 space-y-3">
          <div className="text-[11px] font-mono uppercase text-[#C9A96E]">
            BỘ LẬP KẾ HOẠCH NGÂN SÁCH GIỮ CHÂN VIP (CLV–RaR)
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-300">Ngân sách Voucher / CSKH giữ chân</span>
              <span className="font-mono font-bold text-[#2EBD85] tabular-nums">{retentionBudgetM} triệu ₫</span>
            </div>
            <input
              type="range"
              min={1}
              max={30}
              step={1}
              value={retentionBudgetM}
              onChange={(e) => setRetentionBudgetM(Number(e.target.value))}
              className="w-full accent-[#2EBD85]"
            />
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs font-mono tabular-nums">
            <div className="p-2.5 rounded-xl bg-[#201214] border border-rose-500/35">
              <div className="text-[10px] text-[#E05252]">VIP Nguy cơ cao</div>
              <div className="text-sm font-bold text-white">{vipAtRisk.length} khách (đã hash)</div>
            </div>
            <div className="p-2.5 rounded-xl bg-[#101c18] border border-emerald-500/35">
              <div className="text-[10px] text-[#2EBD85]">CLV bảo vệ dự kiến</div>
              <div className="text-sm font-bold text-[#2EBD85]">{formatVndCompact(savedClvEstimate)}</div>
            </div>
          </div>

          <div className="max-h-44 overflow-y-auto space-y-1.5 pr-1">
            {overview.customers.slice(0, 8).map((c) => (
              <div key={c.customer_hash} className="p-2 rounded-lg bg-slate-950/60 border border-slate-800 flex items-center justify-between text-[11px] font-mono">
                <div className="truncate pr-2">
                  <span className="text-[#C9A96E]">{c.customer_hash}</span>
                  <div className="text-[10px] text-slate-400 truncate">{c.action_quadrant}</div>
                </div>
                <div className="text-right tabular-nums shrink-0">
                  <div className="text-[#2EBD85] font-bold">CLV {formatVndCompact(c.clv_extended)}</div>
                  <div className={c.churn_risk >= 0.35 ? 'text-[#E05252] text-[10px]' : 'text-slate-400 text-[10px]'}>
                    Churn {formatPct(c.churn_risk, 0)} ({c.cac_mode === 'gross_pre_cac' ? 'Gross' : 'Net'})
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
