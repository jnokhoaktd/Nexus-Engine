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
  Sparkles,
  Store,
  Target,
  TrendingUp,
  Upload,
  Users,
} from 'lucide-react';
import { CosmicGalaxyScene } from './components/three/CosmicGalaxyScene';
import { HybridHubPanel } from './components/workspaces/HybridHubPanel';
import { MathLabView } from './components/mathlab/MathLabView';
import { V9FullModules } from './components/v9/V9FullModules';
import { PrivacyBeforeAfterModal, QAQCCertificateModal } from './components/ui/QAQCAndPrivacyModals';
import { FloatingDualChatbot } from './components/ui/FloatingDualChatbot';
import { fetchDatasets, runQuantStressTest } from './services/api';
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
      { id: 'unit', label: 'Unit Economics & 3D CMᵢ', icon: Mountain },
      { id: 'predictive', label: 'Dự Báo Chuỗi & RaR 3D', icon: TrendingUp },
      { id: 'competitors', label: 'Đối Thủ & Thiên Hà SKU', icon: Target },
      { id: 'opportunities', label: 'Quant Arbitrage & Trends', icon: Compass },
    ],
  },
  {
    title: 'Hybrid & Trợ lý AI',
    items: [
      { id: 'hybrid_hub', label: 'Hybrid Control Hub', icon: PlugZap, highlight: true },
      { id: 'sales_bot', label: 'Trợ Lý CSKH Tiếng Lóng', icon: Bot, highlight: true },
      { id: 'executive_bot', label: 'Cố Vấn Điều Hành BI', icon: Briefcase, highlight: true },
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
  { id: 'margin', label: 'Địa hình Biên', sub: 'CMᵢ + Fee-Shock', icon: Mountain },
  { id: 'galaxy', label: 'Thiên hà SKU', sub: 'Zᵢ,ₜ (N_c ≥ 10)', icon: Compass },
  { id: 'risk', label: 'Đỉnh Rủi ro', sub: 'RaR + Monte Carlo', icon: Flame },
  { id: 'orbit', label: 'Quỹ đạo Khách', sub: 'CLV–RaR Orbit', icon: Orbit },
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
      {/* Living 3D Deep-Space Galaxy Backdrop & Spatial Geometry */}
      <CosmicGalaxyScene />

      {/* Main Translucent Obsidian Spatial UI Shell */}
      <div className="relative z-10 w-full h-full flex flex-col pointer-events-none">
        {/* TOP GLASS COMMAND BAR */}
        <header className="pointer-events-auto px-3 pt-2.5 pb-1.5">
          <div className="obsidian-glass rounded-2xl px-3.5 py-2 flex flex-wrap items-center justify-between gap-2.5">
            {/* Brand + Sidebar Toggle + Real Dataset Selector */}
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                className="p-2 rounded-xl bg-slate-950/70 hover:bg-slate-900 border border-slate-700/70 text-slate-200"
                title={sidebarCollapsed ? 'Mở thanh 14 tính năng' : 'Thu gọn thanh điều hướng'}
              >
                {sidebarCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
              </button>
              <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-sky-400/35 to-indigo-500/40 border border-sky-400/50 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-sky-200" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold tracking-tight text-sm text-white">NEXUS OS</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-sky-500/20 border border-sky-400/40 text-sky-200">
                    v9.5 SPATIAL • 14 MODULES
                  </span>
                  {loading && <Activity className="w-3.5 h-3.5 text-sky-300 animate-pulse" />}
                </div>
                <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400">
                  <Database className="w-3 h-3 text-emerald-400" />
                  <select
                    aria-label="Chọn bộ dữ liệu thực"
                    value={params.dataset_id}
                    onChange={(e) => {
                      updateParams({ dataset_id: e.target.value });
                      setTimeout(refreshQuant, 10);
                    }}
                    className="bg-transparent text-slate-200 focus:outline-none cursor-pointer max-w-[240px] truncate"
                  >
                    {datasets.map((d) => (
                      <option key={d.dataset_id} value={d.dataset_id} className="bg-slate-900 text-slate-100">
                        {d.title}
                      </option>
                    ))}
                  </select>
                  {overview && (
                    <span className="hidden xl:inline text-emerald-300/90 tabular-nums">
                      • {overview.dataset.row_count.toLocaleString()} dòng thực • {overview.dataset.sku_count} SKU
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* DUAL-MODE TOP SWITCHER */}
            <div className="flex items-center p-1 rounded-xl bg-slate-950/75 border border-slate-700/70">
              <button
                onClick={() => setViewMode('sme')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  viewMode === 'sme'
                    ? 'bg-gradient-to-r from-sky-500/35 to-indigo-500/35 text-white border border-sky-400/50'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Store className="w-3.5 h-3.5" /> Full Suite (14 Tính năng)
              </button>
              <button
                onClick={() => setViewMode('mathlab')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  viewMode === 'mathlab'
                    ? 'bg-gradient-to-r from-violet-500/40 to-sky-500/35 text-white border border-violet-400/55'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5" /> Giải phẫu Toán học (3B1B)
              </button>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-1.5">
              <label className="hidden lg:flex items-center gap-1.5 px-2 py-1 rounded-xl bg-slate-950/60 border border-slate-700/70 text-[10px] font-mono text-slate-300">
                <span>Galaxy</span>
                <input
                  type="range"
                  min={0.35}
                  max={1.85}
                  step={0.05}
                  value={galaxyIntensity}
                  onChange={(e) => setGalaxyIntensity(Number(e.target.value))}
                  className="w-14 accent-sky-400"
                />
              </label>

              <button
                onClick={() => setPrivacyModalOpen(true)}
                className="px-2 py-1.5 rounded-xl bg-slate-950/65 hover:bg-slate-900 border border-slate-700/70 text-[11px] font-mono text-emerald-300 flex items-center gap-1"
              >
                <Lock className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">91/2025</span>
              </button>

              <button
                onClick={() => setQaModalOpen(true)}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-mono font-bold flex items-center gap-1 border ${
                  cert?.passed
                    ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                    : 'bg-rose-500/20 border-rose-400/50 text-rose-200'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>QA/QC {cert ? `${cert.passed_count}/${cert.total_checks}` : '...'}</span>
              </button>

              <a
                href="/guide"
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 rounded-xl bg-slate-950/65 hover:bg-slate-900 border border-slate-700/70 text-slate-300 hover:text-sky-200"
                title="Hướng dẫn 2 trang A4"
              >
                <BookOpen className="w-4 h-4" />
              </a>
            </div>
          </div>
        </header>

        {/* BODY: COLLAPSIBLE OBSIDIAN SIDEBAR (ALL 14 MODULES) + MAIN CONTENT */}
        <div className="flex-1 flex min-h-0 overflow-hidden px-3 gap-3">
          {viewMode === 'sme' && (
            <aside
              className={`pointer-events-auto obsidian-glass rounded-2xl mb-20 overflow-y-auto transition-all shrink-0 ${
                sidebarCollapsed ? 'w-14 p-1.5' : 'w-56 p-2.5'
              }`}
            >
              <div className="space-y-3">
                {NAV_GROUPS.map((grp) => (
                  <div key={grp.title} className="space-y-1">
                    {!sidebarCollapsed && (
                      <div className="px-2 pt-1 text-[10px] font-mono uppercase tracking-wider text-slate-400">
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
                          className={`w-full flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium transition-all ${
                            isActive
                              ? 'bg-gradient-to-r from-sky-500/30 to-indigo-500/30 border border-sky-400/55 text-white shadow-[0_0_16px_rgba(56,189,248,0.22)]'
                              : item.highlight
                              ? 'text-sky-200 hover:bg-slate-800/60 border border-transparent'
                              : 'text-slate-300 hover:text-white hover:bg-slate-800/50 border border-transparent'
                          }`}
                        >
                          <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-sky-300' : ''}`} />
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
              <div className="pointer-events-auto max-w-2xl mx-auto mb-3 p-3 rounded-xl bg-rose-950/75 border border-rose-500/50 text-xs text-rose-200 flex items-center justify-between">
                <span>{error}</span>
                <button onClick={refreshQuant} className="px-3 py-1 rounded-lg bg-rose-500/30 text-white">
                  Thử lại
                </button>
              </div>
            )}

            {viewMode === 'mathlab' ? (
              <MathLabView />
            ) : activeModule === 'hybrid_hub' ? (
              <HybridHubPanel />
            ) : (
              <V9FullModules onTriggerRefresh={refreshQuant} />
            )}
          </main>
        </div>

        {/* FLOATING BOTTOM 3D SPATIAL DOCK */}
        <nav className="pointer-events-auto fixed bottom-3 left-1/2 -translate-x-1/2 z-30">
          <div className="obsidian-glass-strong rounded-2xl p-1.5 flex items-center gap-1.5 shadow-[0_20px_60px_rgba(2,6,23,0.85)]">
            {DOCK_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = viewMode === 'sme' && workspace === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setWorkspace(item.id)}
                  className={`px-3 py-1.5 rounded-xl flex items-center gap-2 transition-all whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-gradient-to-r from-sky-500/30 to-indigo-500/30 border border-sky-400/55 text-white shadow-[0_0_20px_rgba(56,189,248,0.28)]'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/45 border border-transparent'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-sky-300' : ''}`} />
                  <div className="text-left hidden md:block whitespace-nowrap">
                    <div className="text-xs font-semibold leading-tight">{item.label}</div>
                    <div className="text-[10px] font-mono opacity-75 leading-tight">{item.sub}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      {/* Floating Dual AI Chatbot Drawer + QA/QC & Privacy Modals */}
      <FloatingDualChatbot />
      <QAQCCertificateModal />
      <PrivacyBeforeAfterModal />
    </div>
  );
};

export default App;
