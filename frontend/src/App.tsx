import React, { useCallback, useEffect } from 'react';
import {
  Activity,
  BookOpen,
  Compass,
  Database,
  Flame,
  GraduationCap,
  Lock,
  Mountain,
  Orbit,
  PlugZap,
  ShieldCheck,
  Sparkles,
  Store,
} from 'lucide-react';
import { CosmicGalaxyScene } from './components/three/CosmicGalaxyScene';
import { WorkspacesOverlay } from './components/workspaces/WorkspacesOverlay';
import { HybridHubPanel } from './components/workspaces/HybridHubPanel';
import { MathLabView } from './components/mathlab/MathLabView';
import { PrivacyBeforeAfterModal, QAQCCertificateModal } from './components/ui/QAQCAndPrivacyModals';
import { fetchDatasets, runQuantStressTest } from './services/api';
import { useNexusStore } from './store/useNexusStore';
import type { WorkspaceId } from './types/nexus';

const DOCK_ITEMS: Array<{ id: WorkspaceId; label: string; sub: string; icon: React.ComponentType<any> }> = [
  { id: 'margin', label: 'Địa hình Biên', sub: 'CMᵢ + Fee-Shock', icon: Mountain },
  { id: 'galaxy', label: 'Thiên hà SKU', sub: 'Zᵢ,ₜ (N_c ≥ 10)', icon: Compass },
  { id: 'risk', label: 'Đỉnh Rủi ro', sub: 'RaR + Monte Carlo', icon: Flame },
  { id: 'orbit', label: 'Quỹ đạo Khách', sub: 'CLV–RaR Orbit', icon: Orbit },
  { id: 'hybrid', label: 'Hybrid Hub', sub: 'API & Extension', icon: PlugZap },
];

export const App: React.FC = () => {
  const workspace = useNexusStore((s) => s.workspace);
  const setWorkspace = useNexusStore((s) => s.setWorkspace);
  const viewMode = useNexusStore((s) => s.viewMode);
  const setViewMode = useNexusStore((s) => s.setViewMode);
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
      setError(e?.message || 'Không thể kết nối Backend FastAPI');
    } finally {
      setLoading(false);
    }
  }, [setError, setLoading, setOverview]);

  useEffect(() => {
    if (window.location.hash.includes('hybrid')) {
      setWorkspace('hybrid');
    }
    fetchDatasets()
      .then((res) => setCatalog(res.datasets, res.fee_presets))
      .catch(() => {});
    refreshQuant();
  }, [refreshQuant, setCatalog, setWorkspace]);

  const cert = overview?.qa_qc_certificate;

  return (
    <div className="relative w-screen h-screen overflow-hidden text-slate-100 select-none">
      {/* Living 3D Deep-Space Galaxy Backdrop & Spatial Geometry */}
      <CosmicGalaxyScene />

      {/* Main Translucent Obsidian Spatial UI Shell */}
      <div className="relative z-10 w-full h-full flex flex-col pointer-events-none">
        {/* TOP GLASS COMMAND BAR */}
        <header className="pointer-events-auto px-4 pt-3 pb-2">
          <div className="obsidian-glass rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
            {/* Brand + Live Dataset Provenance */}
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-sky-400/35 to-indigo-500/40 border border-sky-400/50 flex items-center justify-center shadow-[0_0_20px_rgba(56,189,248,0.3)]">
                <Sparkles className="w-5 h-5 text-sky-200" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold tracking-tight text-sm md:text-base text-white">
                    NEXUS ENGINE
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-sky-500/20 border border-sky-400/40 text-sky-200">
                    COSMIC OBSIDIAN v2.0
                  </span>
                  {loading && <Activity className="w-3.5 h-3.5 text-sky-300 animate-pulse" />}
                </div>
                <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
                  <Database className="w-3 h-3 text-emerald-400" />
                  <select
                    aria-label="Chọn bộ dữ liệu thực nghiệm"
                    value={params.dataset_id}
                    onChange={(e) => {
                      updateParams({ dataset_id: e.target.value });
                      setTimeout(refreshQuant, 10);
                    }}
                    className="bg-transparent text-slate-200 focus:outline-none cursor-pointer max-w-[230px] truncate"
                  >
                    {datasets.map((d) => (
                      <option key={d.dataset_id} value={d.dataset_id} className="bg-slate-900 text-slate-100">
                        {d.title} ({d.row_count} dòng)
                      </option>
                    ))}
                  </select>
                  {overview && (
                    <span className="hidden xl:inline text-emerald-300/90 tabular-nums">
                      • {overview.dataset.row_count} rows • {overview.dataset.sku_count} SKUs
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* DUAL-MODE TOP SWITCHER: SME vs 3Blue1Brown Math Lab */}
            <div className="flex items-center p-1 rounded-xl bg-slate-950/75 border border-slate-700/70">
              <button
                onClick={() => setViewMode('sme')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  viewMode === 'sme'
                    ? 'bg-gradient-to-r from-sky-500/35 to-indigo-500/35 text-white border border-sky-400/50 shadow-[0_0_16px_rgba(56,189,248,0.25)]'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Store className="w-3.5 h-3.5" /> Chế độ Nhà bán hàng (SME)
              </button>
              <button
                onClick={() => setViewMode('mathlab')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  viewMode === 'mathlab'
                    ? 'bg-gradient-to-r from-violet-500/40 to-sky-500/35 text-white border border-violet-400/55 shadow-[0_0_16px_rgba(167,139,250,0.3)]'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5" /> Giải phẫu Toán học (3B1B Lab)
              </button>
            </div>

            {/* Right Controls: Galaxy Intensity + Privacy + QA/QC Certificate + A4 Guide */}
            <div className="flex items-center gap-2">
              <label className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-950/60 border border-slate-700/70 text-[11px] font-mono text-slate-300">
                <span>Galaxy</span>
                <input
                  type="range"
                  min={0.35}
                  max={1.85}
                  step={0.05}
                  value={galaxyIntensity}
                  onChange={(e) => setGalaxyIntensity(Number(e.target.value))}
                  className="w-16 accent-sky-400"
                />
              </label>

              <button
                onClick={() => setPrivacyModalOpen(true)}
                className="px-2.5 py-1.5 rounded-xl bg-slate-950/65 hover:bg-slate-900 border border-slate-700/70 text-[11px] font-mono text-emerald-300 flex items-center gap-1"
                title="Luật 91/2025/QH15 — Trước vs Sau SHA-256"
              >
                <Lock className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">91/2025</span>
              </button>

              <button
                onClick={() => setQaModalOpen(true)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-mono font-bold flex items-center gap-1.5 border transition-all ${
                  cert?.passed
                    ? 'bg-emerald-500/20 hover:bg-emerald-500/30 border-emerald-400/50 text-emerald-200'
                    : 'bg-rose-500/20 hover:bg-rose-500/30 border-rose-400/50 text-rose-200'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>
                  QA/QC {cert ? `${cert.passed_count}/${cert.total_checks}` : '...'}
                </span>
              </button>

              <a
                href="/guide"
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 rounded-xl bg-slate-950/65 hover:bg-slate-900 border border-slate-700/70 text-slate-300 hover:text-sky-200"
                title="Hướng dẫn sử dụng 2 trang A4"
              >
                <BookOpen className="w-4 h-4" />
              </a>
            </div>
          </div>
        </header>

        {/* MAIN SCROLLABLE OVERLAY STAGE */}
        <main className="flex-1 overflow-y-auto px-4 pt-2">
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
          ) : workspace === 'hybrid' ? (
            <HybridHubPanel />
          ) : (
            <WorkspacesOverlay onTriggerRefresh={refreshQuant} />
          )}
        </main>

        {/* FLOATING BOTTOM OBSIDIAN GLASS DOCK */}
        <nav className="pointer-events-auto fixed bottom-4 left-1/2 -translate-x-1/2 z-30">
          <div className="obsidian-glass-strong rounded-2xl p-1.5 flex items-center gap-1.5 shadow-[0_20px_60px_rgba(2,6,23,0.85)]">
            {DOCK_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = viewMode === 'sme' && workspace === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setViewMode('sme');
                    setWorkspace(item.id);
                  }}
                  className={`px-3.5 py-2 rounded-xl flex items-center gap-2 transition-all whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-gradient-to-r from-sky-500/30 to-indigo-500/30 border border-sky-400/55 text-white shadow-[0_0_22px_rgba(56,189,248,0.28)]'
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

      {/* Clickable Modals: QA/QC Certificate + Privacy Before/After */}
      <QAQCCertificateModal />
      <PrivacyBeforeAfterModal />
    </div>
  );
};

export default App;
