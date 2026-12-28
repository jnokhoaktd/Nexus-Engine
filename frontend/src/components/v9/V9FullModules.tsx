import React, { useMemo, useRef, useState } from 'react';
import {
  Activity,
  BarChart3,
  BookOpen,
  Bot,
  Briefcase,
  CheckCircle2,
  Copy,
  Cpu,
  Database,
  Download,
  FileJson,
  FileSpreadsheet,
  FileText,
  Filter,
  Globe,
  GraduationCap,
  KeyRound,
  Lock,
  MessageSquare,
  Search,
  Send,
  ShieldCheck,
  Sliders,
  Sparkles,
  Star,
  TrendingUp,
  Upload,
} from 'lucide-react';
import { useNexusStore } from '../../store/useNexusStore';
import {
  askExecutiveAssistant,
  exportVerifiedArtifact,
  fetchHealth,
  fetchPrivacyBeforeAfter,
  fetchVietnamTrends,
  generateCustomerReply,
  runAbsaSensor,
  runBatchAutoReplies,
  uploadSellerDataset,
} from '../../services/api';
import { formatPct, formatSigned, formatVnd, formatVndCompact, getGuideUrl } from '../../utils/format';
import { WorkspacesOverlay } from '../workspaces/WorkspacesOverlay';
import { TopographicQuantSurface3D } from '../three/TopographicQuantSurface3D';
import { FormulaEvolutionBanner } from '../ui/FormulaEvolutionBanner';

// Crisp Reusable SVG 5-Axis Radar Chart (Institutional Champagne Brass)
function Radar5Svg({ items, stroke = '#c9a96e', fill = 'rgba(201,169,110,0.18)' }: { items: Array<{ axis: string; score: number }>; stroke?: string; fill?: string }) {
  const cx = 140;
  const cy = 115;
  const rMax = 76;
  const n = Math.max(items.length, 3);
  const pt = (idx: number, frac: number) => {
    const ang = -Math.PI / 2 + (idx * 2 * Math.PI) / n;
    return [cx + Math.cos(ang) * rMax * frac, cy + Math.sin(ang) * rMax * frac];
  };
  const poly = items.map((it, i) => pt(i, Math.max(0.08, Math.min(1, it.score / 100))).join(',')).join(' ');
  return (
    <svg viewBox="0 0 280 230" className="w-full h-52">
      {[0.25, 0.5, 0.75, 1].map((lv) => (
        <polygon
          key={lv}
          points={items.map((_, i) => pt(i, lv).join(',')).join(' ')}
          fill="none"
          stroke="rgba(148,163,184,0.2)"
          strokeWidth="1"
        />
      ))}
      {items.map((it, i) => {
        const [lx, ly] = pt(i, 1.24);
        const [ex, ey] = pt(i, 1);
        return (
          <g key={it.axis}>
            <line x1={cx} y1={cy} x2={ex} y2={ey} stroke="rgba(148,163,184,0.22)" strokeWidth="1" />
            <text x={lx} y={ly} textAnchor="middle" fill="#cbd5e1" fontSize="9.5">
              {it.axis.split('(')[0].trim().slice(0, 18)}
            </text>
          </g>
        );
      })}
      <polygon points={poly} fill={fill} stroke={stroke} strokeWidth="2" />
      {items.map((it, i) => {
        const [px, py] = pt(i, Math.max(0.08, Math.min(1, it.score / 100)));
        return <circle key={i} cx={px} cy={py} r="3.2" fill={stroke} />;
      })}
    </svg>
  );
}

export const V9FullModules: React.FC<{ onTriggerRefresh: () => void }> = ({ onTriggerRefresh }) => {
  const activeModule = useNexusStore((s) => s.activeModule);
  const overview = useNexusStore((s) => s.overview);
  const params = useNexusStore((s) => s.params);
  const updateParams = useNexusStore((s) => s.updateParams);
  const datasets = useNexusStore((s) => s.datasets);
  const feePresets = useNexusStore((s) => s.feePresets);
  const setCatalog = useNexusStore((s) => s.setCatalog);
  const setOverview = useNexusStore((s) => s.setOverview);
  const setViewMode = useNexusStore((s) => s.setViewMode);
  const galaxyIntensity = useNexusStore((s) => s.galaxyIntensity);
  const setGalaxyIntensity = useNexusStore((s) => s.setGalaxyIntensity);
  const language = useNexusStore((s) => s.language);
  const setLanguage = useNexusStore((s) => s.setLanguage);

  // Local module states
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  // Feedback Explorer states
  const [fbSearch, setFbSearch] = useState('');
  const [fbStar, setFbStar] = useState<number>(0);
  const [fbAspect, setFbAspect] = useState<string>('all');
  const [selectedReviewId, setSelectedReviewId] = useState<number>(1);
  const [absaInput, setAbsaInput] = useState('Áo hơi chật size M, vải mỏng và hộp bị móp méo ko có chống sốc ạ, ib shop rep lâu quá!');
  const [absaOut, setAbsaOut] = useState<any>(null);

  // Sales Bot states
  const [shopName, setShopName] = useState('Nexus Official Store');
  const [pronounPair, setPronounPair] = useState('Shop|Bạn');
  const [voucherCode, setVoucherCode] = useState('NEXUSVIP20');
  const [hotline, setHotline] = useState('1900 6868');
  const [salesInput, setSalesInput] = useState('Shop ơi hàng móp hộp, giao chậm quá mik muốn đổi hoặc hoàn tiền dc ko?');
  const [salesReplies, setSalesReplies] = useState<any>(null);
  const [batchReplies, setBatchReplies] = useState<any[]>([]);
  const [batchBusy, setBatchBusy] = useState(false);

  // Executive Bot states
  const [execQuestion, setExecQuestion] = useState('');
  const [execChat, setExecChat] = useState<Array<{ role: 'user' | 'bot'; text: string }>>([
    {
      role: 'bot',
      text: 'Xin chào! Tôi là **Cố vấn Điều hành AI (Executive BI)** kết nối trực tiếp vào lõi toán học Python của bộ dữ liệu đang nạp (không bịa số). Hãy chọn câu hỏi nhanh hoặc nhập câu hỏi bên dưới.',
    },
  ]);

  // Trends / Health / Privacy / Export states
  const [trends, setTrends] = useState<any[] | null>(null);
  const [healthInfo, setHealthInfo] = useState<any>(null);
  const [privacySample, setPrivacySample] = useState<any>(null);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [apiKeyVal, setApiKeyVal] = useState(() => (typeof window !== 'undefined' ? window.localStorage.getItem('nexus_api_key') || '' : ''));

  const v9 = overview?.v9_analytics;

  const filteredReviews = useMemo(() => {
    const list = v9?.feedback_absa.reviews_explorer || [];
    return list.filter((r) => {
      if (fbStar > 0 && r.rating !== fbStar) return false;
      if (fbAspect !== 'all' && r.aspect !== fbAspect) return false;
      if (fbSearch.trim()) {
        const q = fbSearch.toLowerCase();
        return r.review_text.toLowerCase().includes(q) || r.sku_id.toLowerCase().includes(q) || r.category.toLowerCase().includes(q);
      }
      return true;
    });
  }, [v9, fbStar, fbAspect, fbSearch]);

  if (!overview) return null;

  const handleUpload = async (file: File) => {
    setUploading(true);
    setUploadStatus(null);
    try {
      const res = await uploadSellerDataset(file);
      updateParams({ dataset_id: res.dataset_id });
      setOverview(res.overview);
      if (!datasets.some((d) => d.dataset_id === res.dataset_id)) {
        setCatalog(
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
      setUploadStatus(`✅ Đã nạp ${res.overview.dataset.row_count.toLocaleString()} dòng thực (${res.overview.dataset.sku_count} SKU) & ẩn danh SHA-256 thành công!`);
    } catch (e: any) {
      setUploadStatus(`❌ Lỗi nạp tệp: ${e?.message || 'Không hợp lệ'}`);
    } finally {
      setUploading(false);
    }
  };

  const triggerDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleExport = async (fmt: 'csv' | 'json' | 'report') => {
    setExportStatus('Đang chạy cổng kiểm định QA/QC 6 điểm...');
    try {
      const { blob, filename, certId } = await exportVerifiedArtifact(fmt, params, overview);
      triggerDownload(blob, filename);
      setExportStatus(`✅ Đã xuất ${filename} (QA/QC Certificate: ${certId})`);
    } catch (e: any) {
      setExportStatus(`⛔ BỊ CHẶN BỞI QA/QC GATE: ${e?.message}`);
    }
  };

  // ---------------------------------------------------------------------------
  // 1. IMPORT MODULE (📥 NHẬP DỮ LIỆU THỰC & TẢI FILE CSV 1,000 MẪU THẬT)
  // ---------------------------------------------------------------------------
  if (activeModule === 'import') {
    const previewRows = v9?.feedback_absa.reviews_explorer.slice(0, 20) || [];
    return (
      <div className="pointer-events-auto max-w-6xl mx-auto space-y-4 pb-28">
        <div className="obsidian-glass rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-mono uppercase text-[#C9A96E]">
              100% DỮ LIỆU THỰC • KHÔNG BỊA SỐ • TỰ ĐỘNG ẨN DANH LUẬT 91/2025/QH15
            </div>
            <h2 className="text-lg font-bold text-white">
              📥 Nhập Dữ Liệu Đơn Hàng & Đánh Giá Thực (.csv, .xlsx, .xls)
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href={overview.compute_runtime === 'fastapi_python' ? '/api/datasets/download-1000-csv' : './data/nexus_real_ecommerce_1000_samples.csv'}
              download="nexus_real_ecommerce_1000_samples.csv"
              className="px-4 py-2 rounded-xl bg-emerald-500/25 hover:bg-emerald-500/35 border border-emerald-400/50 text-emerald-100 text-xs font-semibold flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" /> Tải File CSV 1,000 Mẫu Thật (Olist) để Test
            </a>
            <button
              onClick={() => {
                updateParams({ dataset_id: 'olist_real_1000' });
                setTimeout(onTriggerRefresh, 10);
              }}
              className="px-3.5 py-2 rounded-xl exec-btn-brass text-[#F5F0E6] text-xs font-semibold flex items-center gap-1.5"
            >
              <Database className="w-4 h-4" /> Nạp Olist 1,000 Đơn Thật
            </button>
          </div>
        </div>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.files?.[0];
            if (f) handleUpload(f);
          }}
          onClick={() => fileRef.current?.click()}
          className="obsidian-glass obsidian-card-hover rounded-2xl p-8 text-center border-dashed border-2 border-[#C9A96E]/40 cursor-pointer"
        >
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleUpload(f);
            }}
          />
          <Upload className="w-10 h-10 text-[#C9A96E] mx-auto mb-3" />
          <div className="text-sm font-bold text-white">
            {uploading ? 'Đang nạp tệp, auto-map cột & băm SHA-256...' : 'Kéo thả tệp CSV / Excel (Shopee, TikTok Shop, Olist, Online Retail) hoặc Click để chọn'}
          </div>
          <div className="text-xs text-slate-400 mt-1">
            Mọi cột SĐT, Email, Tên khách hàng, Địa chỉ sẽ bị loại bỏ và băm Salted SHA-256 trước khi vào lõi Quant.
          </div>
          {uploadStatus && (
            <div className="mt-4 inline-block px-4 py-2 rounded-xl bg-slate-950/75 border border-emerald-400/40 text-xs font-mono text-emerald-200">
              {uploadStatus}
            </div>
          )}
        </div>

        {/* Transparent Disclosure of Analytical Assumptions (Zero Silent Fabrication) */}
        {overview.dataset.assumptions_disclosed && overview.dataset.assumptions_disclosed.length > 0 && (
          <div className="obsidian-glass rounded-2xl p-4 border border-[#C9A96E]/25 space-y-1.5">
            <div className="text-[11px] font-mono uppercase tracking-wider text-[#C9A96E] font-bold">
              CÔNG BỐ MINH BẠCH CÁC GIẢ ĐỊNH TÀI CHÍNH / DỮ LIỆU (TRANSPARENT DISCLOSURE)
            </div>
            <ul className="space-y-1 text-xs text-slate-300 list-disc pl-4">
              {overview.dataset.assumptions_disclosed.map((note, idx) => (
                <li key={idx}>{note}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Active Dataset Provenance & Preview Table */}
        <div className="obsidian-glass rounded-2xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-mono text-[#C9A96E] font-bold">XEM TRƯỚC DỮ LIỆU ĐANG NẠP ({overview.dataset.row_count.toLocaleString()} DÒNG THỰC)</div>
              <div className="text-[11px] text-slate-400">Nguồn: {overview.dataset.source_name}</div>
            </div>
            <div className="flex flex-wrap gap-1.5 text-[11px] font-mono">
              {Object.entries(overview.dataset.category_counts).map(([c, n]) => (
                <span key={c} className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[#2EBD85]">
                  {c}: {n} SKU (N≥10 ✓)
                </span>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto max-h-80">
            <table className="w-full text-left text-xs font-mono">
              <thead className="text-[10px] uppercase text-slate-400 border-b border-slate-800 sticky top-0 bg-slate-950/90">
                <tr>
                  <th className="py-2 px-2">Ngày</th>
                  <th className="py-2 px-2">SKU</th>
                  <th className="py-2 px-2">Ngành</th>
                  <th className="py-2 px-2 text-right">Giá (VNĐ)</th>
                  <th className="py-2 px-2 text-center">Sao</th>
                  <th className="py-2 px-2">Customer Hash (SHA-256)</th>
                  <th className="py-2 px-2">Bình luận thực (Đã ẩn PII)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {previewRows.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-800/40">
                    <td className="py-1.5 px-2 text-slate-400 whitespace-nowrap">{r.order_date}</td>
                    <td className="py-1.5 px-2 text-[#C9A96E] whitespace-nowrap">{r.sku_id}</td>
                    <td className="py-1.5 px-2 text-slate-300 whitespace-nowrap">{r.category}</td>
                    <td className="py-1.5 px-2 text-right text-[#2EBD85] tabular-nums">{formatVnd(r.price)}</td>
                    <td className="py-1.5 px-2 text-center text-[#D49B4B]">{r.rating}★</td>
                    <td className="py-1.5 px-2 text-slate-400 text-[10px]">{r.customer_hash}</td>
                    <td className="py-1.5 px-2 text-slate-200 max-w-xs truncate font-sans">{r.review_text}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 2. EXECUTIVE BI OVERVIEW (📊 TỔNG QUAN ĐIỀU HÀNH + CẢM XÚC + SAO + DRIFT)
  // ---------------------------------------------------------------------------
  if (activeModule === 'executive' && v9) {
    const ex = v9.executive_bi;
    const kpi = overview.summary_kpi;
    return (
      <div className="pointer-events-auto max-w-6xl mx-auto space-y-4 pb-28">
        {/* Live v1_Baseline (Preserved) vs v2_Challenger Evolution Comparison */}
        <FormulaEvolutionBanner onTriggerRefresh={onTriggerRefresh} />

        {/* Top 4 Real KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="obsidian-glass rounded-2xl p-4">
            <div className="text-[11px] font-mono text-slate-400">TỔNG ĐƠN & ĐÁNH GIÁ THỰC</div>
            <div className="text-2xl font-extrabold text-white mt-1 tabular-nums">{ex.total_reviews.toLocaleString()}</div>
            <div className="text-xs font-mono text-[#D49B4B] mt-1">Điểm TB: {ex.avg_rating}★ • {kpi.total_skus} SKU</div>
          </div>
          <div className="obsidian-glass rounded-2xl p-4">
            <div className="text-[11px] font-mono text-slate-400">BIÊN ĐÓNG GÓP CMᵢ & SKU LỖ</div>
            <div className={`text-2xl font-extrabold mt-1 tabular-nums ${kpi.losing_sku_count > 0 ? 'text-[#E05252]' : 'text-[#2EBD85]'}`}>
              {kpi.losing_sku_count}/{kpi.total_skus} lỗ
            </div>
            <div className="text-xs font-mono text-[#C9A96E] mt-1">Biên TB: {kpi.avg_cm_margin_pct}%</div>
          </div>
          <div className="obsidian-glass rounded-2xl p-4">
            <div className="text-[11px] font-mono text-slate-400">DOANH THU RỦI RO HOÀN (RaR 30D)</div>
            <div className="text-2xl font-extrabold text-[#D49B4B] mt-1 tabular-nums">{formatVndCompact(kpi.total_rar_30d_vnd)}</div>
            <div className="text-xs font-mono text-slate-300 mt-1">7 ngày tới: {formatVndCompact(kpi.total_rar_7d_vnd)}</div>
          </div>
          <div className="obsidian-glass rounded-2xl p-4">
            <div className="text-[11px] font-mono text-slate-400">TIỀN CỨU ĐƯỢC TỪ PLAYBOOK</div>
            <div className="text-2xl font-extrabold text-[#2EBD85] mt-1 tabular-nums">+{formatVndCompact(kpi.playbook_potential_saved_30d_vnd)}</div>
            <div className="text-xs font-mono text-slate-300 mt-1">VIP cần giữ: {kpi.vip_at_risk_count} khách</div>
          </div>
        </div>

        {/* Sentiment Distribution + Star 1-5 Histogram */}
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="obsidian-glass rounded-2xl p-4 space-y-3">
            <div className="text-xs font-mono font-bold text-[#C9A96E] flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4" /> PHÂN BỔ CẢM XÚC KHÁCH HÀNG (POSITIVE / NEUTRAL / NEGATIVE)
            </div>
            {[
              { label: 'Tích cực (4–5★)', count: ex.positive_count, pct: ex.positive_pct, col: 'bg-[#2EBD85]' },
              { label: 'Trung lập (3★)', count: ex.neutral_count, pct: ex.neutral_pct, col: 'bg-[#D49B4B]' },
              { label: 'Tiêu cực / Nguy cơ Hoàn (1–2★)', count: ex.negative_count, pct: ex.negative_pct, col: 'bg-[#E05252]' },
            ].map((b) => (
              <div key={b.label} className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-200">{b.label}</span>
                  <span className="text-white tabular-nums">{b.count.toLocaleString()} ({b.pct}%)</span>
                </div>
                <div className="h-3 rounded-full bg-slate-900/90 overflow-hidden">
                  <div className={`h-full rounded-full ${b.col}`} style={{ width: `${b.pct}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div className="obsidian-glass rounded-2xl p-4 space-y-3">
            <div className="text-xs font-mono font-bold text-[#D49B4B] flex items-center gap-1.5">
              <Star className="w-4 h-4" /> PHÂN BỔ TẦN SUẤT XẾP HẠNG SAO (1 ĐẾN 5 SAO)
            </div>
            <div className="space-y-2">
              {[...ex.star_distribution].reverse().map((s) => (
                <div key={s.star} className="flex items-center gap-3 text-xs font-mono">
                  <span className="w-10 text-[#D49B4B] font-bold">{s.star} ★</span>
                  <div className="flex-1 h-3 rounded-full bg-slate-900/90 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${s.star >= 4 ? 'bg-[#C9A96E]' : s.star === 3 ? 'bg-[#D49B4B]' : 'bg-[#E05252]'}`}
                      style={{ width: `${Math.max(2, s.pct)}%` }}
                    />
                  </div>
                  <span className="w-24 text-right text-slate-300 tabular-nums">{s.count} ({s.pct}%)</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sentiment Drift Timeline + Executive Brief */}
        <div className="grid lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 obsidian-glass rounded-2xl p-4 space-y-2">
            <div className="text-xs font-mono font-bold text-[#C9A96E]">
              📈 XU HƯỚNG BIẾN ĐỘNG CẢM XÚC THEO THỜI GIAN THỰC (SENTIMENT DRIFT TIMELINE)
            </div>
            <svg viewBox="0 0 480 155" className="w-full h-36">
              {(() => {
                const pts = ex.sentiment_drift;
                if (!pts.length) return null;
                const sx = (i: number) => 28 + (i / Math.max(pts.length - 1, 1)) * 430;
                const sy = (v: number) => 130 - (v / 100) * 110;
                return (
                  <>
                    <polyline points={pts.map((p, i) => `${sx(i)},${sy(p.positive_pct)}`).join(' ')} fill="none" stroke="#2ebd85" strokeWidth="2.4" />
                    <polyline points={pts.map((p, i) => `${sx(i)},${sy(p.negative_pct)}`).join(' ')} fill="none" stroke="#e05252" strokeWidth="2.4" />
                    {pts.map((p, i) => (
                      <g key={p.period}>
                        <circle cx={sx(i)} cy={sy(p.positive_pct)} r="3" fill="#2ebd85" />
                        <circle cx={sx(i)} cy={sy(p.negative_pct)} r="3" fill="#e05252" />
                        {(i === 0 || i === pts.length - 1 || i % Math.max(1, Math.floor(pts.length / 5)) === 0) && (
                          <text x={sx(i)} y={148} textAnchor="middle" fill="#94a3b8" fontSize="9">
                            {p.period}
                          </text>
                        )}
                      </g>
                    ))}
                  </>
                );
              })()}
            </svg>
            <div className="flex gap-4 text-[11px] font-mono text-slate-300">
              <span className="text-[#2EBD85]">● Tích cực (%)</span>
              <span className="text-[#E05252]">● Tiêu cực / Rủi ro hoàn (%)</span>
            </div>
          </div>

          <div className="lg:col-span-5 obsidian-glass rounded-2xl p-4 space-y-2.5">
            <div className="text-xs font-mono font-bold text-[#C9A96E]">
              💡 BÁO CÁO TÓM TẮT CHIẾN LƯỢC ĐIỀU HÀNH (EXECUTIVE BRIEF)
            </div>
            <ul className="space-y-2 text-xs text-slate-200 leading-relaxed">
              {ex.executive_brief.map((line, i) => (
                <li key={i} className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
                  {line}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 3. CUSTOMERS (👥 COHORT MATRIX + 5-AXIS PSYCHOGRAPHICS + 3D CLV ORBIT)
  // ---------------------------------------------------------------------------
  if (activeModule === 'customers' && v9) {
    return (
      <div className="space-y-4">
        <WorkspacesOverlay onTriggerRefresh={onTriggerRefresh} />
        <div className="pointer-events-auto max-w-6xl mx-auto grid lg:grid-cols-12 gap-4 pb-28 -mt-16">
          <div className="lg:col-span-7 obsidian-glass rounded-2xl p-4 space-y-2.5">
            <div className="text-xs font-mono font-bold text-[#C9A96E]">
              👥 MA TRẬN PHÂN KHÚC KHÁCH HÀNG THEO NGÀNH / SKU (CUSTOMER COHORT MATRIX)
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs font-mono">
                <thead className="text-[10px] text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-2 text-left">Ngành hàng</th>
                    <th className="py-2 text-right">SKU</th>
                    <th className="py-2 text-right">Giá TB</th>
                    <th className="py-2 text-right">Sao TB</th>
                    <th className="py-2 text-right">Hoàn %</th>
                    <th className="py-2 text-right">RaR 30d</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 tabular-nums">
                  {v9.customer_insights.cohort_matrix.map((c) => (
                    <tr key={c.category}>
                      <td className="py-2 text-white font-sans">{c.category}</td>
                      <td className="py-2 text-right text-[#C9A96E]">{c.sku_count}</td>
                      <td className="py-2 text-right text-slate-200">{formatVnd(c.avg_price)}</td>
                      <td className="py-2 text-right text-[#D49B4B]">{c.avg_rating}★</td>
                      <td className="py-2 text-right text-[#E05252]">{c.avg_return_rate_pct}%</td>
                      <td className="py-2 text-right text-amber-200">{formatVndCompact(c.total_rar_30d)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="lg:col-span-5 obsidian-glass rounded-2xl p-4">
            <div className="text-xs font-mono font-bold text-[#2EBD85] mb-1">
              🧭 RADAR ĐỘNG LỰC & TÂM LÝ KHÁCH HÀNG 5 TRỤC (PSYCHOGRAPHICS)
            </div>
            <Radar5Svg items={v9.customer_insights.psychographics_5axis} stroke="#2ebd85" fill="rgba(52,211,153,0.22)" />
          </div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 4. FEEDBACK, ABSA 4-BIT, ATTENTION WEIGHTS α_i, KEYWORDS & LEAKAGE
  // ---------------------------------------------------------------------------
  if (activeModule === 'feedback' && v9) {
    const fb = v9.feedback_absa;
    const focusReview = filteredReviews.find((r) => r.id === selectedReviewId) || filteredReviews[0];
    return (
      <div className="pointer-events-auto max-w-6xl mx-auto space-y-4 pb-28">
        {/* Aspect Leakage + CSAT Loss Keywords */}
        <div className="grid lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 obsidian-glass rounded-2xl p-4 space-y-3">
            <div className="text-xs font-mono font-bold text-[#E05252]">
              💸 BẢNG THẤT THOÁT TÀI CHÍNH RÒNG & PHÂN TÍCH CẢM XÚC THEO 4 KHÍA CẠNH ABSA
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs font-mono">
                <thead className="text-[10px] text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-2 text-left">Khía cạnh ABSA</th>
                    <th className="py-2 text-right">Lượt tiêu cực</th>
                    <th className="py-2 text-right">CSAT</th>
                    <th className="py-2 text-right">Δp TB</th>
                    <th className="py-2 text-right">Thất thoát ròng (VNĐ)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 tabular-nums">
                  {fb.aspect_breakdown.map((a) => (
                    <tr key={a.aspect_key}>
                      <td className="py-2 text-white font-sans font-semibold">{a.aspect_label_vi}</td>
                      <td className="py-2 text-right text-[#E05252]">{a.negative_mentions} ({a.share_pct}%)</td>
                      <td className="py-2 text-right text-[#D49B4B]">{a.csat_score}★</td>
                      <td className="py-2 text-right text-[#C9A96E]">{formatSigned(a.avg_delta_p_pct, 1)}%</td>
                      <td className="py-2 text-right text-[#E05252] font-bold">{formatVnd(a.net_financial_leakage_vnd)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-5 obsidian-glass rounded-2xl p-4 space-y-2.5">
            <div className="text-xs font-mono font-bold text-[#D49B4B]">
              📊 TẦN SUẤT TỪ KHÓA GÂY MẤT ĐIỂM CSAT (TRÍCH TỪ ĐÁNH GIÁ THỰC)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {fb.csat_loss_keywords.map((k) => (
                <button
                  key={k.keyword}
                  onClick={() => setFbSearch(k.keyword)}
                  className="px-2.5 py-1 rounded-full bg-rose-950/45 hover:bg-rose-900/60 border border-rose-500/35 text-xs font-mono text-rose-200"
                >
                  {k.keyword} <span className="text-[#D49B4B] font-bold">×{k.count}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Transformer Token Attention α_i + Live 4-bit ABSA Sensor */}
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="obsidian-glass rounded-2xl p-4 space-y-3">
            <div className="text-xs font-mono font-bold text-[#C9A96E]">
              🧠 MA TRẬN TRỌNG SỐ CHÚ Ý TRANSFORMER (BI-LSTM + ATTENTION WEIGHTS αᵢ)
            </div>
            {focusReview ? (
              <div className="space-y-2.5">
                <div className="text-[11px] font-mono text-slate-400">
                  SKU: <span className="text-[#C9A96E]">{focusReview.sku_id}</span> • {focusReview.rating}★ • Khía cạnh:{' '}
                  <span className="text-[#D49B4B]">{focusReview.aspect_label_vi}</span>
                </div>
                <div className="flex flex-wrap gap-1.5 p-3 rounded-xl bg-slate-950/70 border border-slate-800">
                  {focusReview.tokens_attention.map((tk, i) => (
                    <span
                      key={i}
                      className={`px-2 py-1 rounded-lg text-xs border ${
                        tk.polarity === 'negative'
                          ? 'bg-[#E05252]/30 border-rose-400 text-rose-100 font-semibold'
                          : tk.polarity === 'positive'
                          ? 'bg-emerald-500/25 border-emerald-400 text-emerald-100'
                          : 'bg-slate-900/80 border-slate-700/60 text-slate-300'
                      }`}
                      title={`Attention α = ${tk.alpha}`}
                    >
                      {tk.token}{' '}
                      <span className="text-[9px] font-mono opacity-75">α={tk.alpha.toFixed(2)}</span>
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-400">Chọn một bình luận bên dưới để soi trọng số Attention αᵢ.</div>
            )}
          </div>

          <div className="obsidian-glass rounded-2xl p-4 space-y-2.5">
            <div className="text-xs font-mono font-bold text-[#C9A96E]">
              🤖 TEST CẢM BIẾN ABSA 4-BIT CỤC BỘ (OLLAMA Q4_K_M / PLAN B FALLBACK)
            </div>
            <div className="flex gap-2">
              <input
                value={absaInput}
                onChange={(e) => setAbsaInput(e.target.value)}
                className="flex-1 rounded-xl bg-slate-950/75 border border-slate-700 px-3 py-2 text-xs text-white"
              />
              <button
                onClick={async () => setAbsaOut(await runAbsaSensor(absaInput, 2))}
                className="px-3.5 py-2 rounded-xl exec-btn-brass text-xs text-white font-semibold"
              >
                Quét ABSA
              </button>
            </div>
            {absaOut && (
              <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                {Object.values(absaOut.aspects).map((a: any) => (
                  <div key={a.aspect_key} className="p-2 rounded-lg bg-slate-950/65 border border-slate-800 flex justify-between">
                    <span>{a.aspect_label_vi}</span>
                    <span className={a.complaint_prob >= 0.35 ? 'text-[#E05252] font-bold' : 'text-[#2EBD85]'}>
                      {formatPct(a.complaint_prob, 0)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Deep Feedback Search & Filter Explorer */}
        <div className="obsidian-glass rounded-2xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-mono font-bold text-[#C9A96E] flex items-center gap-1.5">
              <Filter className="w-4 h-4" /> TRUY VẤN & TRÍCH XUẤT BÌNH LUẬN KHÁCH HÀNG SÂU ({filteredReviews.length} kết quả)
            </div>
            <div className="flex flex-wrap gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
                <input
                  value={fbSearch}
                  onChange={(e) => setFbSearch(e.target.value)}
                  placeholder="Tìm từ khóa / SKU..."
                  className="pl-8 pr-3 py-1.5 rounded-lg bg-slate-950/75 border border-slate-700 text-xs text-white"
                />
              </div>
              <select
                value={fbStar}
                onChange={(e) => setFbStar(Number(e.target.value))}
                className="rounded-lg bg-slate-950/75 border border-slate-700 px-2.5 py-1.5 text-xs text-white"
              >
                <option value={0}>Tất cả sao</option>
                {[1, 2, 3, 4, 5].map((s) => (
                  <option key={s} value={s}>{s} ★</option>
                ))}
              </select>
              <select
                value={fbAspect}
                onChange={(e) => setFbAspect(e.target.value)}
                className="rounded-lg bg-slate-950/75 border border-slate-700 px-2.5 py-1.5 text-xs text-white"
              >
                <option value="all">Tất cả khía cạnh</option>
                <option value="chat_lieu">Chất liệu</option>
                <option value="kich_co">Kích cỡ</option>
                <option value="dong_goi">Đóng gói</option>
                <option value="hau_mai">Hậu mãi</option>
              </select>
            </div>
          </div>
          <div className="max-h-72 overflow-y-auto space-y-1.5 pr-1">
            {filteredReviews.slice(0, 40).map((r) => (
              <button
                key={r.id}
                onClick={() => setSelectedReviewId(r.id)}
                className={`w-full text-left p-2.5 rounded-xl border transition-all text-xs flex items-start justify-between gap-3 ${
                  focusReview?.id === r.id ? 'exec-pill-active' : 'bg-slate-950/55 border-slate-800 hover:border-slate-600'
                }`}
              >
                <div className="space-y-0.5">
                  <div className="font-mono text-[11px] flex items-center gap-2">
                    <span className="text-[#C9A96E]">{r.sku_id}</span>
                    <span className="text-[#D49B4B]">{r.rating}★</span>
                    <span className="px-1.5 py-0.5 rounded bg-slate-900 text-slate-300 text-[10px]">{r.aspect_label_vi}</span>
                    <span className="text-slate-500">{r.order_date}</span>
                  </div>
                  <div className="text-slate-200">{r.review_text}</div>
                </div>
                <span className={`font-mono text-[10px] shrink-0 px-2 py-0.5 rounded-full ${r.sentiment === 'negative' ? 'bg-[#E05252]/20 text-[#E05252]' : r.sentiment === 'positive' ? 'bg-emerald-500/20 text-[#2EBD85]' : 'bg-amber-500/20 text-[#D49B4B]'}`}>
                  {r.sentiment}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 5. UNIT ECONOMICS (💰 3D MARGIN TERRAIN + FEE-SHOCK + PLAYBOOK)
  // ---------------------------------------------------------------------------
  if (activeModule === 'unit') {
    return <WorkspacesOverlay onTriggerRefresh={onTriggerRefresh} />;
  }

  // ---------------------------------------------------------------------------
  // 6. PREDICTIVE TIME-SERIES (📈 3D RISK PEAKS + DECOMPOSITION + ADF/HURST + HEATMAP)
  // ---------------------------------------------------------------------------
  if (activeModule === 'predictive' && v9) {
    const dec = v9.time_series_v9.decomposition;
    const hm = v9.time_series_v9.risk_heatmap;
    return (
      <div className="space-y-4">
        <WorkspacesOverlay onTriggerRefresh={onTriggerRefresh} />
        <div className="pointer-events-auto max-w-6xl mx-auto grid lg:grid-cols-12 gap-4 pb-28 -mt-16">
          <div className="lg:col-span-6 obsidian-glass rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-[#C9A96E]">
                📉 PHÂN RÃ CHUỖI THỜI GIAN (TREND / SEASONAL / RESIDUAL) & ADF / HURST
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs font-mono tabular-nums">
              <div className="p-2 rounded-lg bg-slate-950/65 border border-slate-800">
                <div className="text-[10px] text-slate-400">ADF t-stat / p</div>
                <div className="text-[#2EBD85] font-bold">
                  {dec.adf_t_stat != null && dec.adf_p_value != null ? `${dec.adf_t_stat} (p=${dec.adf_p_value})` : 'N/A'}
                </div>
              </div>
              <div className="p-2 rounded-lg bg-slate-950/65 border border-slate-800">
                <div className="text-[10px] text-slate-400">Hurst Exponent</div>
                <div className="text-[#C9A96E] font-bold">{dec.hurst_exponent != null ? dec.hurst_exponent : 'N/A'}</div>
              </div>
              <div className="p-2 rounded-lg bg-slate-950/65 border border-slate-800">
                <div className="text-[10px] text-slate-400">Tính dừng</div>
                <div className="text-[#D49B4B] text-[11px] truncate" title={dec.stationarity_label}>{dec.stationarity_label}</div>
              </div>
            </div>
            <svg viewBox="0 0 420 130" className="w-full h-32 bg-slate-950/60 rounded-xl border border-slate-800 p-1">
              {(() => {
                const obs = dec.observed;
                const tr = dec.trend;
                const maxV = Math.max(...obs, ...tr, 5);
                const sx = (i: number) => 16 + (i / Math.max(obs.length - 1, 1)) * 388;
                const sy = (v: number) => 115 - (v / maxV) * 98;
                return (
                  <>
                    <polyline points={obs.map((v, i) => `${sx(i)},${sy(v)}`).join(' ')} fill="none" stroke="#94a3b8" strokeWidth="1.5" />
                    <polyline points={tr.map((v, i) => `${sx(i)},${sy(v)}`).join(' ')} fill="none" stroke="#c9a96e" strokeWidth="2.4" />
                  </>
                );
              })()}
            </svg>
          </div>

          <div className="lg:col-span-6 obsidian-glass rounded-2xl p-4 space-y-2.5">
            <div className="text-xs font-mono font-bold text-[#E05252]">
              ⚠️ MA TRẬN CẢNH BÁO RỦI RO THEO KHUNG THỜI GIAN (RISK HEATMAP 7D / 14D / 30D)
            </div>
            <div className="overflow-x-auto max-h-56">
              <table className="w-full text-xs font-mono tabular-nums">
                <thead className="text-[10px] text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-1.5 text-left">SKU</th>
                    <th className="py-1.5 text-right">r̃ (%)</th>
                    <th className="py-1.5 text-right">7d RaR</th>
                    <th className="py-1.5 text-right">14d RaR</th>
                    <th className="py-1.5 text-right">30d RaR</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {hm.map((row) => (
                    <tr key={row.sku_id}>
                      <td className="py-1.5 text-[#C9A96E]">{row.sku_id}</td>
                      <td className="py-1.5 text-right text-[#E05252] font-bold">{row.r_tilde_pct}%</td>
                      <td className="py-1.5 text-right text-amber-200">{formatVndCompact(row.rar_7d)}</td>
                      <td className="py-1.5 text-right text-orange-300">{formatVndCompact(row.rar_14d)}</td>
                      <td className="py-1.5 text-right text-[#E05252] font-bold">{formatVndCompact(row.rar_30d)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 7. COMPETITORS & BENCHMARK (🎯 3D SKU GALAXY + BENCHMARK TABLE & RADAR)
  // ---------------------------------------------------------------------------
  if (activeModule === 'competitors' && v9) {
    return (
      <div className="space-y-4">
        <WorkspacesOverlay onTriggerRefresh={onTriggerRefresh} />
        <div className="pointer-events-auto max-w-6xl mx-auto obsidian-glass rounded-2xl p-4 pb-6 mb-24 -mt-16">
          <div className="text-xs font-mono font-bold text-[#C9A96E] mb-3">
            🎯 BẢNG SO SÁNH BENCHMARK VẬN HÀNH CỐT LÕI THEO NGÀNH HÀNG (N_c ≥ 10)
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs font-mono tabular-nums">
              <thead className="text-[10px] text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2 text-left">Ngành hàng</th>
                  <th className="py-2 text-right">Cỡ mẫu N_c</th>
                  <th className="py-2 text-right">Giá Trung vị</th>
                  <th className="py-2 text-right">Top Q3 Sao</th>
                  <th className="py-2 text-right">Hoàn TB</th>
                  <th className="py-2 text-right">Biên TB</th>
                  <th className="py-2 text-right">SKU Dẫn đầu (Max Z)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {v9.competitor_benchmarks.map((b) => (
                  <tr key={b.category}>
                    <td className="py-2 text-white font-sans font-semibold">{b.category}</td>
                    <td className="py-2 text-right text-[#2EBD85]">{b.sku_count} ✓</td>
                    <td className="py-2 text-right text-slate-200">{formatVnd(b.median_price)}</td>
                    <td className="py-2 text-right text-[#D49B4B]">{b.top_quartile_rating}★</td>
                    <td className="py-2 text-right text-[#E05252]">{b.avg_return_pct}%</td>
                    <td className="py-2 text-right text-[#C9A96E]">{b.avg_margin_pct}%</td>
                    <td className="py-2 text-right text-[#2EBD85] font-bold">{b.leader_sku}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 8. QUANT OPPORTUNITIES, STAT ARB, 3D TOPOGRAPHIC SURFACE & TRENDS
  // ---------------------------------------------------------------------------
  if (activeModule === 'opportunities' && v9) {
    if (trends === null) {
      fetchVietnamTrends().then((r) => setTrends(r.trends || [])).catch(() => setTrends([]));
    }
    const radarAbsa = v9.feedback_absa.aspect_breakdown.map((a) => ({
      axis: a.aspect_label_vi,
      score: Math.round(a.csat_score * 20),
    }));
    return (
      <div className="pointer-events-auto max-w-6xl mx-auto space-y-4 pb-28">
        {/* RESTORED 100%: ANIMATED TOPOGRAPHIC 3D QUANT SURFACE (64x64 ELEVATION COLORMAP) */}
        <TopographicQuantSurface3D items={v9.quant_arbitrage} />

        <div className="obsidian-glass rounded-2xl p-4 space-y-3">
          <div className="text-xs font-mono font-bold text-[#C9A96E] uppercase tracking-wider">
            ĐỘNG CƠ ĐỊNH LƯỢNG QUANT E-COMMERCE: STATISTICAL ARBITRAGE & REALIZED VOLATILITY
          </div>
          <div className="overflow-x-auto max-h-72">
            <table className="w-full text-xs font-mono tabular-nums">
              <thead className="text-[10px] text-slate-400 border-b border-white/10 sticky top-0 bg-[#101319]">
                <tr>
                  <th className="py-2 text-left">SKU</th>
                  <th className="py-2 text-left">Ngành</th>
                  <th className="py-2 text-right">Giá SKU</th>
                  <th className="py-2 text-right">Spread vs Ngành</th>
                  <th className="py-2 text-right">Realized Vol σ</th>
                  <th className="py-2 text-right">Z-Score</th>
                  <th className="py-2 text-right">Momentum</th>
                  <th className="py-2 text-right">Tín hiệu Quant</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {v9.quant_arbitrage.map((q) => (
                  <tr key={q.sku_id} className="hover:bg-white/[0.03]">
                    <td className="py-2 text-[#C9A96E] font-bold">{q.sku_id}</td>
                    <td className="py-2 text-slate-300 font-sans">{q.category}</td>
                    <td className="py-2 text-right text-white">{formatVnd(q.sku_price)}</td>
                    <td className={`py-2 text-right ${q.spread_vnd > 0 ? 'text-[#D49B4B]' : 'text-[#2EBD85]'}`}>
                      {q.spread_vnd >= 0 ? '+' : ''}{formatVnd(q.spread_vnd)}
                    </td>
                    <td className="py-2 text-right text-slate-300">{(q.realized_vol * 100).toFixed(1)}%</td>
                    <td className="py-2 text-right text-white font-bold">{formatSigned(q.z_score)}</td>
                    <td className="py-2 text-right text-slate-300">{formatSigned(q.momentum)}</td>
                    <td className="py-2 text-right">
                      <span className={`px-2 py-0.5 rounded text-[10px] border ${q.signal_type === 'neg' ? 'bg-[#E05252]/15 border-[#E05252]/40 text-[#E05252]' : q.signal_type === 'warn' ? 'bg-[#D49B4B]/15 border-[#D49B4B]/40 text-[#D49B4B]' : 'bg-[#2EBD85]/15 border-[#2EBD85]/40 text-[#2EBD85]'}`}>
                        {q.signal}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5 obsidian-glass rounded-2xl p-4">
            <div className="text-xs font-mono font-bold text-[#C9A96E] mb-1 uppercase tracking-wider">
              RADAR ĐIỂM HÀI LÒNG 4 KHÍA CẠNH ABSA
            </div>
            <Radar5Svg items={radarAbsa} stroke="#c9a96e" fill="rgba(201,169,110,0.18)" />
          </div>

          <div className="lg:col-span-7 obsidian-glass rounded-2xl p-4 space-y-3">
            <div className="text-xs font-mono font-bold text-[#C9A96E] flex items-center gap-1.5 uppercase tracking-wider">
              <TrendingUp className="w-4 h-4" /> GOOGLE TRENDS VIỆT NAM LIVE & MA TRẬN ROI PLAYBOOK
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(trends || []).slice(0, 8).map((tr, i) => (
                <span key={i} className="px-2.5 py-1 rounded-md bg-[#0e1117] border border-white/10 text-[11px] text-slate-200">
                  {tr.keyword} <span className="font-mono text-[#C9A96E]">{tr.approx_traffic}</span>
                </span>
              ))}
            </div>
            <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
              {overview.playbook.slice(0, 4).map((p) => (
                <div key={`${p.sku_id}-${p.aspect_key}`} className="p-2.5 rounded-xl bg-[#0e1117] border border-white/10 flex justify-between items-center text-xs">
                  <div>
                    <div className="font-mono text-[#C9A96E] font-bold">{p.sku_id} • {p.aspect_label_vi} (+{p.delta_p_pct}%)</div>
                    <div className="text-slate-200">{p.action_title_vi}</div>
                  </div>
                  <div className="font-mono text-[#2EBD85] font-bold shrink-0 ml-2">+{formatVndCompact(p.estimated_rar_saved_30d_vnd)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 10. SALES & CSKH AI BOT (🤖 TIẾNG LÓNG VN + PERSONA + BATCH AUTO-REPLY)
  // ---------------------------------------------------------------------------
  if (activeModule === 'sales_bot') {
    const [pShop, pCust] = pronounPair.split('|');
    const negSamples = (v9?.feedback_absa.reviews_explorer || []).filter((r) => r.rating <= 3).slice(0, 6);
    return (
      <div className="pointer-events-auto max-w-6xl mx-auto space-y-4 pb-28">
        <div className="obsidian-glass rounded-2xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-mono font-bold text-[#C9A96E] flex items-center gap-1.5">
              <Bot className="w-4 h-4" /> TRỢ LÝ AI BÁN HÀNG & CSKH TIẾNG LÓNG VIỆT NAM (3 PHONG CÁCH + BATCH AUTO-REPLY)
            </div>
            <button
              disabled={batchBusy}
              onClick={async () => {
                setBatchBusy(true);
                try {
                  const res = await runBatchAutoReplies(params.dataset_id, {
                    shop_name: shopName,
                    pronoun_shop: pShop,
                    pronoun_cust: pCust,
                    voucher_code: voucherCode,
                    limit: 6,
                  });
                  setBatchReplies(res.items || []);
                } finally {
                  setBatchBusy(false);
                }
              }}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-500/25 hover:bg-emerald-500/35 border border-emerald-400/45 text-emerald-100 text-xs font-semibold"
            >
              {batchBusy ? 'Đang xử lý hàng loạt...' : '⚡ Batch Auto-Reply 6 Đánh giá Tiêu cực'}
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
            <input value={shopName} onChange={(e) => setShopName(e.target.value)} placeholder="Tên Shop" className="rounded-lg bg-slate-950/75 border border-slate-700 px-3 py-1.5 text-white" />
            <select value={pronounPair} onChange={(e) => setPronounPair(e.target.value)} className="rounded-lg bg-slate-950/75 border border-slate-700 px-3 py-1.5 text-white">
              <option value="Shop|Bạn">Xưng hô: Shop – Bạn</option>
              <option value="Em|Anh/Chị">Xưng hô: Em – Anh/Chị</option>
              <option value="Mình|Cậu">Xưng hô: Mình – Cậu</option>
            </select>
            <input value={voucherCode} onChange={(e) => setVoucherCode(e.target.value)} placeholder="Mã Voucher" className="rounded-lg bg-slate-950/75 border border-slate-700 px-3 py-1.5 text-white font-mono" />
            <input value={hotline} onChange={(e) => setHotline(e.target.value)} placeholder="Hotline" className="rounded-lg bg-slate-950/75 border border-slate-700 px-3 py-1.5 text-white font-mono" />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {negSamples.map((r) => (
              <button
                key={r.id}
                onClick={() => setSalesInput(r.review_text)}
                className="px-2.5 py-1 rounded-lg bg-slate-950/65 hover:bg-slate-800 border border-slate-700 text-[11px] text-slate-300 max-w-xs truncate"
              >
                {r.rating}★ {r.sku_id}: {r.review_text.slice(0, 42)}…
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <textarea
              rows={2}
              value={salesInput}
              onChange={(e) => setSalesInput(e.target.value)}
              className="flex-1 rounded-xl bg-slate-950/75 border border-slate-700 p-2.5 text-xs text-white"
            />
            <button
              onClick={async () =>
                setSalesReplies(
                  await generateCustomerReply(salesInput, 2, {
                    shop_name: shopName,
                    pronoun_shop: pShop,
                    pronoun_cust: pCust,
                    voucher_code: voucherCode,
                    hotline,
                  })
                )
              }
              className="px-4 rounded-xl exec-btn-brass text-xs font-semibold text-white"
            >
              Sinh 3 Kịch bản
            </button>
          </div>

          {salesReplies && (
            <div className="grid md:grid-cols-3 gap-3 text-xs">
              {[
                { key: 'professional', label: '👔 Chuyên Nghiệp (Khuyên dùng)', border: 'border-sky-500/40' },
                { key: 'friendly_genz', label: '⚡ Thân Thiện Gen Z', border: 'border-violet-500/40' },
                { key: 'crisis_recovery', label: '🛡️ Xử Lý Khủng Hoảng & Voucher', border: 'border-rose-500/40' },
              ].map((st) => (
                <div key={st.key} className={`p-3 rounded-xl bg-slate-950/65 border ${st.border} space-y-2`}>
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-white text-[11px]">{st.label}</span>
                    <button
                      onClick={() => navigator.clipboard?.writeText(salesReplies.suggested_replies?.[st.key] || '')}
                      className="p-1 rounded hover:bg-slate-800 text-slate-300"
                      title="Sao chép"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-slate-200 leading-relaxed">{salesReplies.suggested_replies?.[st.key]}</p>
                </div>
              ))}
            </div>
          )}

          {batchReplies.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-slate-800">
              <div className="text-xs font-mono text-[#2EBD85] font-bold">KẾT QUẢ BATCH AUTO-REPLY ({batchReplies.length} ĐƠN TIÊU CỰC THỰC)</div>
              <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
                {batchReplies.map((b, i) => (
                  <div key={i} className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800 text-xs space-y-1">
                    <div className="font-mono text-[11px] text-[#E05252]">{b.sku_id} ({b.rating}★): <span className="text-slate-300">{b.review_text}</span></div>
                    <div className="text-emerald-200">↳ {b.suggested_replies?.professional}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 11. EXECUTIVE BI AI CHATBOT (👔 CỐ VẤN ĐIỀU HÀNH — 100% SỐ LIỆU THỰC)
  // ---------------------------------------------------------------------------
  if (activeModule === 'executive_bot') {
    const quickPrompts = [
      'SKU nào đang bán lỗ và giá hòa vốn bao nhiêu?',
      'Nguyên nhân hoàn hàng lớn nhất và RaR 30 ngày là bao nhiêu?',
      'Chiến lược giữ chân nhóm khách VIP có nguy cơ rời bỏ?',
      'Lập kế hoạch hành động 30 ngày từ Playbook để cứu dòng tiền?',
    ];
    const sendPrompt = async (q: string) => {
      if (!q.trim()) return;
      setExecChat((prev) => [...prev, { role: 'user', text: q }]);
      setExecQuestion('');
      const res = await askExecutiveAssistant(q, params, overview);
      setExecChat((prev) => [...prev, { role: 'bot', text: res.answer_markdown }]);
    };

    return (
      <div className="pointer-events-auto max-w-5xl mx-auto space-y-4 pb-28">
        <div className="obsidian-glass rounded-2xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-mono font-bold text-[#C9A96E] flex items-center gap-1.5">
              <Briefcase className="w-4 h-4" /> CỐ VẤN ĐIỀU HÀNH AI (EXECUTIVE BI — TRUY VẤN TRỰC TIẾP SỐ LIỆU PYTHON THỰC)
            </div>
            <button
              onClick={() => handleExport('report')}
              className="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-xs text-emerald-200 font-medium"
            >
              📄 Xuất Executive Brief PDF/HTML
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {quickPrompts.map((qp) => (
              <button
                key={qp}
                onClick={() => sendPrompt(qp)}
                className="px-3 py-1.5 rounded-xl bg-slate-950/70 hover:bg-sky-500/20 border border-slate-700 hover:border-sky-400/50 text-xs text-slate-200"
              >
                {qp}
              </button>
            ))}
          </div>

          <div className="h-80 overflow-y-auto space-y-2.5 p-3 rounded-xl bg-slate-950/65 border border-slate-800">
            {execChat.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs whitespace-pre-wrap leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-sky-500/30 border border-sky-400/50 text-white'
                      : 'bg-slate-900/90 border border-slate-700/80 text-slate-200'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendPrompt(execQuestion);
            }}
            className="flex gap-2"
          >
            <input
              value={execQuestion}
              onChange={(e) => setExecQuestion(e.target.value)}
              placeholder="Đặt câu hỏi điều hành (ví dụ: SKU nào lỗ nhiều nhất? RaR 7 ngày là bao nhiêu?)..."
              className="flex-1 rounded-xl bg-slate-950/75 border border-slate-700 px-3.5 py-2 text-xs text-white"
            />
            <button type="submit" className="px-4 py-2 rounded-xl exec-btn-brass text-white text-xs font-semibold flex items-center gap-1.5">
              <Send className="w-3.5 h-3.5" /> Gửi
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 12. REPORTS & 6-POINT QA/QC GATE (📄 TRUNG TÂM XUẤT BÁO CÁO)
  // ---------------------------------------------------------------------------
  if (activeModule === 'reports') {
    const cert = overview.qa_qc_certificate;
    return (
      <div className="pointer-events-auto max-w-5xl mx-auto space-y-4 pb-28">
        <div className="obsidian-glass rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-[11px] font-mono text-[#2EBD85]">CHỨNG CHỈ KIỂM ĐỊNH TRƯỚC XUẤT: {cert.certificate_id}</div>
              <h2 className="text-lg font-bold text-white">📄 Trung Tâm Xuất Báo Cáo & Cổng Kiểm Định QA/QC 6 Điểm</h2>
            </div>
            <span className={`px-3 py-1 rounded-full font-mono text-xs font-bold border ${cert.passed ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200' : 'bg-[#E05252]/20 border-rose-400 text-rose-200'}`}>
              {cert.passed ? `VERIFIED ${cert.passed_count}/${cert.total_checks}` : `BLOCKED ${cert.passed_count}/${cert.total_checks}`}
            </span>
          </div>

          <div className="grid md:grid-cols-2 gap-2.5">
            {cert.checks.map((c) => (
              <div key={c.check_id} className={`p-3 rounded-xl border text-xs ${c.passed ? 'bg-[#101c18] border-emerald-500/35' : 'bg-[#201214] border-rose-500/50'}`}>
                <div className="font-semibold text-white flex items-center gap-1.5">
                  <CheckCircle2 className={`w-4 h-4 ${c.passed ? 'text-[#2EBD85]' : 'text-[#E05252]'}`} /> {c.title_vi}
                </div>
                <div className="text-[11px] font-mono text-[#2EBD85] mt-1">{c.metric_value} • Ngưỡng: {c.threshold}</div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2.5 pt-2">
            <button onClick={() => handleExport('csv')} disabled={!cert.export_allowed} className="px-4 py-2 rounded-xl bg-sky-500/25 hover:bg-sky-500/35 disabled:opacity-40 border border-sky-400/50 text-xs font-semibold text-white flex items-center gap-1.5">
              <FileSpreadsheet className="w-4 h-4" /> Xuất Bảng Định Lượng CSV
            </button>
            <button onClick={() => handleExport('json')} disabled={!cert.export_allowed} className="px-4 py-2 rounded-xl exec-btn-brass disabled:opacity-40 border border-violet-400/50 text-xs font-semibold text-white flex items-center gap-1.5">
              <FileJson className="w-4 h-4" /> Xuất JSON Đầy Đủ + Provenance
            </button>
            <button onClick={() => handleExport('report')} disabled={!cert.export_allowed} className="px-4 py-2 rounded-xl bg-emerald-500/25 hover:bg-emerald-500/35 disabled:opacity-40 border border-emerald-400/50 text-xs font-semibold text-white flex items-center gap-1.5">
              <FileText className="w-4 h-4" /> Xuất Báo Cáo In PDF/HTML
            </button>
          </div>
          {exportStatus && <div className="text-xs font-mono text-[#EBD5AB] bg-slate-950/70 p-3 rounded-xl border border-slate-800">{exportStatus}</div>}
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 13. SYSTEM TELEMETRY, LAW 91/2025 PRIVACY & 3B1B MATH LAB LAUNCHER
  // ---------------------------------------------------------------------------
  if (activeModule === 'system') {
    if (!healthInfo) fetchHealth().then(setHealthInfo).catch(() => {});
    if (!privacySample) fetchPrivacyBeforeAfter().then(setPrivacySample).catch(() => {});
    return (
      <div className="pointer-events-auto max-w-6xl mx-auto space-y-4 pb-28">
        <div className="grid md:grid-cols-3 gap-3">
          <div className="obsidian-glass rounded-2xl p-4 space-y-1">
            <div className="text-[11px] font-mono text-[#C9A96E] flex items-center gap-1.5"><Cpu className="w-4 h-4" /> COMPUTE ENGINE</div>
            <div className="text-sm font-bold text-white">{healthInfo?.engine || overview.compute_runtime}</div>
            <div className="text-xs font-mono text-[#2EBD85]">LLM in Math: FALSE ✓</div>
          </div>
          <div className="obsidian-glass rounded-2xl p-4 space-y-1">
            <div className="text-[11px] font-mono text-[#C9A96E] flex items-center gap-1.5"><Activity className="w-4 h-4" /> LOCAL ABSA 4-BIT</div>
            <div className="text-sm font-bold text-white">{healthInfo?.ollama_absa_4bit?.active_mode || 'plan_b_deterministic_fallback'}</div>
            <div className="text-xs font-mono text-slate-400">Ollama GGUF Q4_K_M + Plan B</div>
          </div>
          <div className="obsidian-glass rounded-2xl p-4 flex flex-col justify-between">
            <div className="text-[11px] font-mono text-[#D49B4B]">3BLUE1BROWN MOTION LAB</div>
            <button
              onClick={() => setViewMode('mathlab')}
              className="mt-2 py-2 rounded-xl exec-btn-brass text-xs font-semibold text-white flex items-center justify-center gap-1.5"
            >
              <GraduationCap className="w-4 h-4" /> Mở Giải phẫu Toán học (Step 1→6)
            </button>
          </div>
        </div>

        {privacySample && (
          <div className="obsidian-glass rounded-2xl p-4 space-y-3">
            <div className="text-xs font-mono font-bold text-[#2EBD85] flex items-center gap-1.5">
              <Lock className="w-4 h-4" /> ĐỐI CHỨNG TRỰC TIẾP TRƯỚC vs. SAU ẨN DANH HÓA SHA-256 (LUẬT 91/2025/QH15)
            </div>
            <div className="grid md:grid-cols-2 gap-3 text-[11px] font-mono">
              <pre className="p-3 rounded-xl bg-[#201214] border border-rose-500/35 text-rose-100 overflow-x-auto">{JSON.stringify(privacySample.before_sample, null, 2)}</pre>
              <pre className="p-3 rounded-xl bg-[#101c18] border border-emerald-500/35 text-emerald-100 overflow-x-auto">{JSON.stringify(privacySample.after_sample, null, 2)}</pre>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 14. SETTINGS (🔧 NGÔN NGỮ VI/EN, GALAXY INTENSITY, BẢO MẬT API KEY, HƯỚNG DẪN A4)
  // ---------------------------------------------------------------------------
  return (
    <div className="pointer-events-auto max-w-4xl mx-auto space-y-4 pb-28">
      <div className="obsidian-glass rounded-2xl p-5 space-y-4">
        <div className="text-xs font-mono font-bold text-[#C9A96E] flex items-center gap-1.5">
          <Sliders className="w-4 h-4" /> CÀI ĐẶT HỆ THỐNG NEXUS ENGINE SPATIAL OS v2.0
        </div>

        <div className="grid md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
            <div className="font-semibold text-white flex items-center gap-1.5"><Globe className="w-4 h-4 text-[#C9A96E]" /> Ngôn ngữ giao diện</div>
            <div className="flex gap-2">
              <button onClick={() => setLanguage('vi')} className={`px-3 py-1.5 rounded-lg border ${language === 'vi' ? 'exec-pill-active' : 'bg-slate-900 border-slate-700 text-slate-400'}`}>Tiếng Việt</button>
              <button onClick={() => setLanguage('en')} className={`px-3 py-1.5 rounded-lg border ${language === 'en' ? 'exec-pill-active' : 'bg-slate-900 border-slate-700 text-slate-400'}`}>English</button>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
            <div className="font-semibold text-white flex items-center gap-1.5"><Sparkles className="w-4 h-4 text-[#C9A96E]" /> Cường độ Thiên hà 3D ({galaxyIntensity.toFixed(2)})</div>
            <input type="range" min={0.35} max={1.85} step={0.05} value={galaxyIntensity} onChange={(e) => setGalaxyIntensity(Number(e.target.value))} className="w-full accent-[#C9A96E]" />
          </div>

          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
            <div className="font-semibold text-white flex items-center gap-1.5"><KeyRound className="w-4 h-4 text-[#D49B4B]" /> Khóa Bảo Mật X-Nexus-Api-Key</div>
            <div className="flex gap-2">
              <input type="password" value={apiKeyVal} onChange={(e) => setApiKeyVal(e.target.value)} placeholder="Nhập khóa nếu deploy Cloud" className="flex-1 rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1.5 text-white" />
              <button onClick={() => window.localStorage.setItem('nexus_api_key', apiKeyVal.trim())} className="px-3 py-1.5 rounded-lg bg-emerald-500/25 border border-emerald-400/40 text-emerald-200">Lưu</button>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
            <div className="font-semibold text-white flex items-center gap-1.5"><BookOpen className="w-4 h-4 text-[#2EBD85]" /> Tài liệu & Hướng dẫn In 2 Trang A4</div>
            <a href={getGuideUrl()} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg exec-btn-brass text-[#F5F0E6]">
              Mở Hướng dẫn A4 (HUONG_DAN_SU_DUNG_NEXUS_2_TRANG_A4.html)
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
