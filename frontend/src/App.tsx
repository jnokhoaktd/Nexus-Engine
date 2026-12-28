import React, { useCallback, useEffect } from 'react';
import {
  Activity,
  BarChart3,
  BookOpen,
  Bot,
  Briefcase,
  Compass,
  Cpu,
  Database,
  FileText,
  Flame,
  GraduationCap,
  Lock,
  MessageSquare,
  Mountain,
  Orbit,
  PanelLeftClose,
  PanelLeftOpen,
  PlugZap,
  Settings,
  ShieldCheck,
  Store,
  Target,
  TrendingUp,
  Upload,
  Users,
} from 'lucide-react';
import { CosmicGalaxyScene } from './components/three/CosmicGalaxyScene';
import { HybridHubPanel } from './components/workspaces/HybridHubPanel';
import { MathExplorableLab } from './components/mathlab/MathExplorableLab';
import { V9FullModules } from './components/v9/V9FullModules';
import { PrivacyBeforeAfterModal, QAQCCertificateModal } from './components/ui/QAQCAndPrivacyModals';
import { FloatingDualChatbot } from './components/ui/FloatingDualChatbot';
import { fetchDatasets, runQuantStressTest } from './services/api';
import { getGuideUrl } from './utils/format';
import { useNexusStore } from './store/useNexusStore';
import type { NavModuleId, WorkspaceId } from './types/nexus';

const NAV_GROUPS: Array<{
  title: string;
  items: Array<{ id: NavModuleId; label: string; icon: React.ComponentType<any>; highlight?: boolean }>;
}> = [
  {
    title: 'Dữ liệu & Phân tích',
    items: [
      { id: 'import', label: 'Nhập Dữ Liệu Thực', icon: Upload },
      { id: 'executive', label: 'Tổng Quan Điều Hành', icon: BarChart3 },
      { id: 'customers', label: 'Khách Hàng & Quỹ đạo CLV', icon: Users },
      { id: 'feedback', label: 'Phản Hồi, ABSA & Attention', icon: MessageSquare },
    ],
  },
  {
    title: 'Tài chính & Định lượng',
    items: [
      { id: 'unit', label: 'Unit Economics & CMᵢ', icon: Mountain },
      { id: 'predictive', label: 'Dự Báo Chuỗi & RaR', icon: TrendingUp },
      { id: 'competitors', label: 'Đối Thủ & Định Vị Ngành', icon: Target },
      { id: 'opportunities', label: 'Quant Arbitrage & Tôpô 3D', icon: Compass, highlight: true },
    ],
  },
  {
    title: 'Hybrid & Trợ lý AI',
    items: [
      { id: 'hybrid_hub', label: 'Hybrid Control Hub', icon: PlugZap },
      { id: 'sales_bot', label: 'Trợ Lý CSKH Tiếng Việt', icon: Bot },
      { id: 'executive_bot', label: 'Cố Vấn Điều Hành BI', icon: Briefcase },
    ],
  },
  {
    title: 'Quản trị & Hệ thống',
    items: [
      { id: 'reports', label: 'Báo Cáo & QA/QC Gate', icon: FileText },
      { id: 'system', label: 'Giám Sát & Luật 91/2025', icon: Cpu },
      { id: 'settings', label: 'Cài Đặt Hệ Thống', icon: Settings },
    ],
  },
];

const DOCK_ITEMS: Array<{ id: WorkspaceId; label: string; sub: string; icon: React.ComponentType<any> }> = [
  { id: 'margin', label: 'Biên Đơn Vị', sub: 'CMᵢ • Fee-Shock', icon: Mountain },
  { id: 'galaxy', label: 'Định Vị SKU', sub: 'Zᵢ,ₜ • N_c ≥ 10', icon: Compass },
  { id: 'risk', label: 'Đỉnh Rủi Ro', sub: 'RaR • Monte Carlo', icon: Flame },
  { id: 'orbit', label: 'Quỹ Đạo CLV', sub: 'Retention • H2', icon: Orbit },
  { id: 'hybrid', label: 'Hybrid Hub', sub: 'API & Extension', icon: PlugZap },
];

export const App: React.FC = () => {
  const activeModule = useNexusStore((s) => s.activeModule);
  const setActiveModule = useNexusStore((s) => s.setActiveModule);
  const workspace = useNexusStore((s) => s.workspace);
  const setWorkspace = useNexusStore((s) => s.setWorkspace);
  const viewMode = useNexusStore((s) => s.viewMode);
  const setViewMode = useNexusStore((s) => s.setViewMode);
  const sidebarCollapsed = useNexusStore((s) => s.sidebarCollapsed);
  const setSidebarCollapsed = useNexusStore((s) => s.setSidebarCollapsed);
  const galaxyIntensity = useNexusStore((s) => s.galaxyIntensity);
  const setGalaxyIntensity = useNexusStore((s) => s.setGalaxyIntensity);
  const datasets = useNexusStore((s) => s.datasets);
  const params = useNexusStore((s) => s.params);
  const updateParams = useNexusStore((s) => s.updateParams);
  const overview = useNexusStore((s) => s.overview);
  const loading = useNexusStore((s) => s.loading);
  const error = useNexusStore((s) => s.error);
  const setCatalog = useNexusStore((s) => s.setCatalog);
  const setOverview = useNexusStore((s) => s.setOverview);
  const setLoading = useNexusStore((s) => s.setLoading);
  const setError = useNexusStore((s) => s.setError);
  const setQaModalOpen = useNexusStore((s) => s.setQaModalOpen);
  const setPrivacyModalOpen = useNexusStore((s) => s.setPrivacyModalOpen);

  const refreshQuant = useCallback(async () => {
    const latestParams = useNexusStore.getState().params;
    setLoading(true);
    try {
      const data = await runQuantStressTest(latestParams);
      setOverview(data);
    } catch (e: any) {
      setError(e?.message || 'Không thể tải dữ liệu thực');
    } finally {
      setLoading(false);
    }
  }, [setError, setLoading, setOverview]);

  useEffect(() => {
    if (window.location.hash.includes('hybrid')) {
      setActiveModule('hybrid_hub');
    }
    fetchDatasets()
      .then((res) => setCatalog(res.datasets, res.fee_presets))
      .catch(() => {});
    refreshQuant();
  }, [refreshQuant, setCatalog, setActiveModule]);

  const cert = overview?.qa_qc_certificate;

  return (
    <div className="relative w-screen h-screen overflow-hidden text-slate-100 select-none">
      {/* Subtle Architectural Graphite & Platinum 3D Horizon */}
      <CosmicGalaxyScene />

      {/* Enterprise Executive Spatial Shell */}
      <div className="relative z-10 w-full h-full flex flex-col pointer-events-none">
        {/* TOP EXECUTIVE BAR */}
        <header className="pointer-events-auto px-3 pt-2.5 pb-1.5">
          <div className="obsidian-glass rounded-xl px-3.5 py-2 flex flex-wrap items-center justify-between gap-2.5">
            {/* Brand + Sidebar Toggle + Real Dataset Selector */}
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                className="p-2 rounded-lg bg-[#12151c] hover:bg-[#191d26] border border-white/10 text-slate-300"
                title={sidebarCollapsed ? 'Mở thanh điều hướng' : 'Thu gọn thanh điều hướng'}
              >
                {sidebarCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
              </button>

              {/* Monogram Executive Crest */}
              <div className="h-8 w-8 rounded-lg bg-[#151821] border border-[#C9A96E]/45 flex items-center justify-center font-mono font-bold text-xs text-[#C9A96E]">
                NX
              </div>

              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold tracking-tight text-sm text-white">NEXUS ENGINE</span>
                  <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-[#C9A96E]/12 border border-[#C9A96E]/35 text-[#EBD5AB]">
                    ENTERPRISE QUANT SUITE
                  </span>
                  {overview && (
                    <span
                      className={`text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded border ${
                        overview.compute_runtime === 'fastapi_python'
                          ? 'bg-[#2EBD85]/12 border-[#2EBD85]/40 text-[#2EBD85]'
                          : 'bg-[#C9A96E]/12 border-[#C9A96E]/40 text-[#EBD5AB]'
                      }`}
                    >
                      {overview.compute_runtime === 'fastapi_python'
                        ? 'LIVE FASTAPI'
                        : overview.compute_runtime === 'python_verified_snapshot'
                        ? 'VERIFIED PYTHON SNAPSHOT'
                        : 'BROWSER REAL CSV'}
                    </span>
                  )}
                  {loading && <Activity className="w-3.5 h-3.5 text-[#C9A96E] animate-pulse" />}
                </div>
                <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400">
                  <Database className="w-3 h-3 text-[#C9A96E]" />
                  <select
                    aria-label="Chọn bộ dữ liệu thực"
                    value={params.dataset_id}
                    onChange={(e) => {
                      updateParams({ dataset_id: e.target.value });
                      setTimeout(refreshQuant, 10);
                    }}
                    className="bg-transparent text-slate-200 focus:outline-none cursor-pointer max-w-[250px] truncate"
                  >
                    {datasets.map((d) => (
                      <option key={d.dataset_id} value={d.dataset_id} className="bg-[#11141b] text-slate-100">
                        {d.title}
                      </option>
                    ))}
                  </select>
                  {overview && (
                    <span className="hidden xl:inline text-slate-300 tabular-nums">
                      • {overview.dataset.row_count.toLocaleString()} dòng thực • {overview.dataset.sku_count} SKU
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* DUAL-MODE EXECUTIVE SWITCHER */}
            <div className="flex items-center p-1 rounded-lg bg-[#0d1015] border border-white/10">
              <button
                onClick={() => setViewMode('sme')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all ${
                  viewMode === 'sme'
                    ? 'exec-pill-active font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Store className="w-3.5 h-3.5 text-[#C9A96E]" /> Hệ Điều Hành Quản Trị (14 Phân hệ)
              </button>
              <button
                onClick={() => setViewMode('mathlab')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all ${
                  viewMode === 'mathlab'
                    ? 'exec-pill-active font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5 text-[#C9A96E]" /> Giải Phẫu Toán Học (5 Mô Hình)
              </button>
            </div>

            {/* PERMANENT v1_Baseline <-> v2_Challenger MODEL SWITCHER */}
            <div className="flex items-center p-0.5 rounded-lg bg-[#0d1015] border border-[#C9A96E]/35 text-[11px] font-mono">
              <button
                type="button"
                onClick={() => {
                  updateParams({ formula_version: 'v1_baseline' });
                  setTimeout(refreshQuant, 10);
                }}
                title="Giữ nguyên 4 phương trình nguyên mẫu HUB NCKH"
                className={`px-2.5 py-1 rounded-md transition-all ${
                  params.formula_version === 'v1_baseline'
                    ? 'exec-pill-active font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                v1 Gốc
              </button>
              <button
                type="button"
                onClick={() => {
                  updateParams({ formula_version: 'v2_challenger' });
                  setTimeout(refreshQuant, 10);
                }}
                title="Bản nâng cấp v2_Challenger (Eq 1-3 ACCEPTED; Eq 4 giữ v1)"
                className={`px-2.5 py-1 rounded-md transition-all ${
                  params.formula_version !== 'v1_baseline'
                    ? 'exec-pill-active font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                v2 Nâng cấp
              </button>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-1.5">
              <label className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0e1117] border border-white/10 text-[10px] font-mono text-slate-400">
                <span>Độ sáng 3D</span>
                <input
                  type="range"
                  min={0.35}
                  max={1.7}
                  step={0.05}
                  value={galaxyIntensity}
                  onChange={(e) => setGalaxyIntensity(Number(e.target.value))}
                  className="w-14 accent-[#C9A96E]"
                />
              </label>

              <button
                onClick={() => setPrivacyModalOpen(true)}
                className="px-2.5 py-1.5 rounded-lg bg-[#0e1117] hover:bg-[#161a22] border border-white/10 text-[11px] font-mono text-slate-200 flex items-center gap-1"
                title="Luật BVDLCN số 91/2025/QH15"
              >
                <Lock className="w-3.5 h-3.5 text-[#C9A96E]" />
                <span className="hidden sm:inline">91/2025</span>
              </button>

              <button
                onClick={() => setQaModalOpen(true)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-semibold flex items-center gap-1 border ${
                  cert?.passed
                    ? 'bg-[#2EBD85]/12 border-[#2EBD85]/40 text-[#2EBD85]'
                    : 'bg-[#E05252]/15 border-[#E05252]/45 text-[#E05252]'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>QA/QC {cert ? `${cert.passed_count}/${cert.total_checks}` : '...'}</span>
              </button>

              <a
                href={getGuideUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 rounded-lg bg-[#0e1117] hover:bg-[#161a22] border border-white/10 text-slate-300 hover:text-[#C9A96E]"
                title="Tài liệu Hướng dẫn 2 trang A4"
              >
                <BookOpen className="w-4 h-4" />
              </a>
            </div>
          </div>
        </header>

        {/* BODY: COLLAPSIBLE ARCHITECTURAL SIDEBAR + MAIN STAGE */}
        <div className="flex-1 flex min-h-0 overflow-hidden px-3 gap-3">
          {viewMode === 'sme' && (
            <aside
              className={`pointer-events-auto obsidian-glass rounded-xl mb-20 overflow-y-auto transition-all shrink-0 ${
                sidebarCollapsed ? 'w-14 p-1.5' : 'w-56 p-2.5'
              }`}
            >
              <div className="space-y-3.5">
                {NAV_GROUPS.map((grp) => (
                  <div key={grp.title} className="space-y-0.5">
                    {!sidebarCollapsed && (
                      <div className="px-2.5 pt-1 pb-0.5 text-[10px] font-mono uppercase tracking-[0.12em] text-slate-500">
                        {grp.title}
                      </div>
                    )}
                    {grp.items.map((item) => {
                      const Icon = item.icon;
                      const isActive = activeModule === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => setActiveModule(item.id)}
                          title={item.label}
                          className={`w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs transition-all ${
                            isActive
                              ? 'exec-pill-active font-semibold'
                              : item.highlight
                              ? 'text-[#EBD5AB] hover:bg-white/5 border border-transparent'
                              : 'text-slate-300 hover:text-white hover:bg-white/5 border border-transparent'
                          }`}
                        >
                          <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#C9A96E]' : 'text-slate-400'}`} />
                          {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </aside>
          )}

          {/* MAIN SCROLLABLE WORKSPACE STAGE */}
          <main className="flex-1 overflow-y-auto pr-1 pt-1">
            {error && (
              <div className="pointer-events-auto max-w-2xl mx-auto mb-3 p-3 rounded-xl bg-[#241315] border border-[#E05252]/50 text-xs text-[#f5bcbc] flex items-center justify-between">
                <span>{error}</span>
                <button onClick={refreshQuant} className="px-3 py-1 rounded-lg bg-[#E05252]/30 text-white">
                  Thử lại
                </button>
              </div>
            )}

            {viewMode === 'mathlab' ? (
              <MathExplorableLab onTriggerRefresh={refreshQuant} />
            ) : activeModule === 'hybrid_hub' ? (
              <HybridHubPanel />
            ) : (
              <V9FullModules onTriggerRefresh={refreshQuant} />
            )}
          </main>
        </div>

        {/* FLOATING BOTTOM ARCHITECTURAL DOCK (SHOWN IN FULL SUITE MODE) */}
        {viewMode === 'sme' && (
          <nav className="pointer-events-auto fixed bottom-3 left-1/2 -translate-x-1/2 z-30">
            <div className="obsidian-glass-strong rounded-xl p-1.5 flex items-center gap-1">
              {DOCK_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = workspace === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setWorkspace(item.id)}
                    className={`px-3 py-1.5 rounded-lg flex items-center gap-2 transition-all whitespace-nowrap shrink-0 ${
                      active
                        ? 'exec-pill-active'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-white/5 border border-transparent'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#C9A96E]' : ''}`} />
                    <div className="text-left hidden md:block whitespace-nowrap">
                      <div className="text-xs font-semibold leading-tight">{item.label}</div>
                      <div className="text-[10px] font-mono opacity-70 leading-tight">{item.sub}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </nav>
        )}
      </div>

      {/* Floating Dual AI Assistant + QA/QC & Privacy Modals */}
      <FloatingDualChatbot />
      <QAQCCertificateModal />
      <PrivacyBeforeAfterModal />
    </div>
  );
};

export default App;
