import { create } from 'zustand';
import type {
  DatasetSummaryItem,
  FeePreset,
  GalaxyFilterLayer,
  QuantOverviewResponse,
  StressTestParamsPayload,
  ViewMode,
  WorkspaceId,
} from '../types/nexus';

interface NexusState {
  workspace: WorkspaceId;
  viewMode: ViewMode;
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

  setWorkspace: (w: WorkspaceId) => void;
  setViewMode: (m: ViewMode) => void;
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
  workspace: 'margin',
  viewMode: 'sme',
  galaxyIntensity: 1.15,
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
    dataset_id: 'vn_shopee_tiktok_2026',
    fee_preset_id: 'default_dataset',
    fee_hike_pct: 0,
    voucher_pct: 0,
    return_shock_pct: 0,
    horizon_days: 30,
    discount_rate_monthly: 0.015,
    clv_horizon_periods: 12,
    monte_carlo_runs: 2000,
  },
  overview: null,
  loading: false,
  error: null,

  setWorkspace: (workspace) => set({ workspace }),
  setViewMode: (viewMode) => set({ viewMode }),
  setGalaxyIntensity: (galaxyIntensity) => set({ galaxyIntensity }),
  setGalaxyFilter: (galaxyFilter) => set({ galaxyFilter }),
  setSelectedSkuId: (selectedSkuId) => set({ selectedSkuId }),
  setMathLabStep: (mathLabStep) => set({ mathLabStep: Math.max(1, Math.min(6, mathLabStep)) }),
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
