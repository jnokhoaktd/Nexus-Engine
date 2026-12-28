import { create } from 'zustand';
import type {
  DatasetSummaryItem,
  FeePreset,
  GalaxyFilterLayer,
  NavModuleId,
  QuantOverviewResponse,
  StressTestParamsPayload,
  ViewMode,
  WorkspaceId,
} from '../types/nexus';

const MODULE_TO_3D_SCENE: Record<NavModuleId, WorkspaceId> = {
  import: 'margin',
  executive: 'margin',
  unit: 'margin',
  competitors: 'galaxy',
  feedback: 'galaxy',
  predictive: 'risk',
  opportunities: 'risk',
  customers: 'orbit',
  hybrid_hub: 'hybrid',
  sales_bot: 'hybrid',
  executive_bot: 'hybrid',
  reports: 'margin',
  system: 'galaxy',
  settings: 'hybrid',
};

interface NexusState {
  activeModule: NavModuleId;
  workspace: WorkspaceId;
  viewMode: ViewMode;
  sidebarCollapsed: boolean;
  language: 'vi' | 'en';
  floatingChatOpen: boolean;
  floatingChatTab: 'cskh' | 'exec';
  galaxyIntensity: number;
  galaxyFilter: GalaxyFilterLayer;
  selectedSkuId: string | null;
  mathLabStep: number;
  mathLabPlaying: boolean;
  hoveredSymbol: string | null;
  qaModalOpen: boolean;
  privacyModalOpen: boolean;

  datasets: DatasetSummaryItem[];
  feePresets: FeePreset[];
  params: StressTestParamsPayload;
  overview: QuantOverviewResponse | null;
  loading: boolean;
  error: string | null;

  setActiveModule: (m: NavModuleId) => void;
  setWorkspace: (w: WorkspaceId) => void;
  setViewMode: (m: ViewMode) => void;
  setSidebarCollapsed: (c: boolean) => void;
  setLanguage: (l: 'vi' | 'en') => void;
  setFloatingChatOpen: (open: boolean) => void;
  setFloatingChatTab: (tab: 'cskh' | 'exec') => void;
  setGalaxyIntensity: (v: number) => void;
  setGalaxyFilter: (f: GalaxyFilterLayer) => void;
  setSelectedSkuId: (id: string | null) => void;
  setMathLabStep: (s: number) => void;
  setMathLabPlaying: (p: boolean) => void;
  setHoveredSymbol: (sym: string | null) => void;
  setQaModalOpen: (open: boolean) => void;
  setPrivacyModalOpen: (open: boolean) => void;

  setCatalog: (datasets: DatasetSummaryItem[], presets: FeePreset[]) => void;
  updateParams: (partial: Partial<StressTestParamsPayload>) => void;
  setOverview: (data: QuantOverviewResponse) => void;
  setLoading: (b: boolean) => void;
  setError: (e: string | null) => void;
}

export const useNexusStore = create<NexusState>((set) => ({
  activeModule: 'executive',
  workspace: 'margin',
  viewMode: 'sme',
  sidebarCollapsed: false,
  language: 'vi',
  floatingChatOpen: false,
  floatingChatTab: 'cskh',
  galaxyIntensity: 1.1,
  galaxyFilter: 'all',
  selectedSkuId: null,
  mathLabStep: 1,
  mathLabPlaying: false,
  hoveredSymbol: null,
  qaModalOpen: false,
  privacyModalOpen: false,

  datasets: [],
  feePresets: [],
  params: {
    dataset_id: 'olist_real_1000',
    fee_preset_id: 'default_dataset',
    fee_hike_pct: 0,
    voucher_pct: 0,
    return_shock_pct: 0,
    horizon_days: 30,
    discount_rate_monthly: 0.015,
    clv_horizon_periods: 12,
    monte_carlo_runs: 2000,
    formula_version: 'v2_challenger',
  },
  overview: null,
  loading: false,
  error: null,

  setActiveModule: (activeModule) =>
    set({ activeModule, workspace: MODULE_TO_3D_SCENE[activeModule] || 'margin', viewMode: 'sme' }),
  setWorkspace: (workspace) => {
    const mapBack: Record<WorkspaceId, NavModuleId> = {
      margin: 'unit',
      galaxy: 'competitors',
      risk: 'predictive',
      orbit: 'customers',
      hybrid: 'hybrid_hub',
    };
    set({ workspace, activeModule: mapBack[workspace], viewMode: 'sme' });
  },
  setViewMode: (viewMode) => set({ viewMode }),
  setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
  setLanguage: (language) => set({ language }),
  setFloatingChatOpen: (floatingChatOpen) => set({ floatingChatOpen }),
  setFloatingChatTab: (floatingChatTab) => set({ floatingChatTab }),
  setGalaxyIntensity: (galaxyIntensity) => set({ galaxyIntensity }),
  setGalaxyFilter: (galaxyFilter) => set({ galaxyFilter }),
  setSelectedSkuId: (selectedSkuId) => set({ selectedSkuId }),
  setMathLabStep: (mathLabStep) => set({ mathLabStep: Math.max(1, Math.min(5, mathLabStep)) }),
  setMathLabPlaying: (mathLabPlaying) => set({ mathLabPlaying }),
  setHoveredSymbol: (hoveredSymbol) => set({ hoveredSymbol }),
  setQaModalOpen: (qaModalOpen) => set({ qaModalOpen }),
  setPrivacyModalOpen: (privacyModalOpen) => set({ privacyModalOpen }),

  setCatalog: (datasets, feePresets) => set({ datasets, feePresets }),
  updateParams: (partial) => set((s) => ({ params: { ...s.params, ...partial } })),
  setOverview: (overview) => set({ overview, error: null }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
}));
