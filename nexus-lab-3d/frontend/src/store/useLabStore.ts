import { create } from 'zustand';
import {
  AvatarAction,
  HealthResponse,
  PlayerState,
  PRIORITY_SYMBOLS,
  RoomZone,
  StationId,
  UserRole,
} from '../types/lab';

export interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  timestamp: string;
}

export interface ActivityLog {
  id: string;
  time: string;
  station: string;
  text: string;
}

const urlParams =
  typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;

const initialRoomFromUrl = urlParams?.get('room') || 'NEXUS-OPEN-01';
const initialSymbolFromUrl = urlParams?.get('symbol') || PRIORITY_SYMBOLS[0].tvSymbol;
const initialZoneFromUrl: RoomZone = urlParams?.get('zone') === 'ai' ? 'ai' : 'quant';

interface LabStore {
  displayName: string;
  role: UserRole;
  roomCode: string;
  activeZone: RoomZone;
  customAvatarUrl: string | null;

  // Shared TradingView Chart Stage (visible to everyone in meeting!)
  activeTvSymbol: string;
  chartStageOpen: boolean;

  // Discord-style Screen Share (real MediaStream via getDisplayMedia!)
  screenStream: MediaStream | null;
  screenStageOpen: boolean;
  screenSharerName: string | null;

  health: HealthResponse | null;
  backendOnline: boolean;
  wsConnected: boolean;

  nearbyStation: StationId | null;
  activeDrawer: StationId | null;

  localPosition: [number, number, number];
  localRotationY: number;
  avatarAction: AvatarAction;
  moveTarget: [number, number, number] | null;
  pendingActionAtTarget: {
    action: AvatarAction;
    rotationY: number;
    openStation?: StationId;
  } | null;

  remotePlayers: PlayerState[];
  chatMessages: ChatMessage[];
  activityLogs: ActivityLog[];

  setIdentity: (name: string, role: UserRole) => void;
  setRoomCode: (code: string) => void;
  setActiveZone: (zone: RoomZone) => void;
  setCustomAvatarUrl: (url: string | null) => void;

  selectTvSymbol: (tvSymbol: string, openStage?: boolean) => void;
  setChartStageOpen: (open: boolean) => void;

  setScreenShare: (stream: MediaStream | null, sharerName?: string | null) => void;
  setScreenStageOpen: (open: boolean) => void;

  setHealth: (health: HealthResponse | null, online: boolean) => void;
  setWsConnected: (connected: boolean) => void;
  setNearbyStation: (station: StationId | null) => void;
  openDrawer: (station: StationId | null) => void;
  setLocalTransform: (pos: [number, number, number], rotY: number) => void;
  setAvatarAction: (action: AvatarAction) => void;
  commandWalkTo: (
    target: [number, number, number],
    arrival?: { action: AvatarAction; rotationY: number; openStation?: StationId } | null
  ) => void;
  clearMoveTarget: () => void;
  setRemotePlayers: (players: PlayerState[]) => void;
  addChatMessage: (msg: ChatMessage) => void;
  addActivityLog: (station: string, text: string) => void;
}

export const useLabStore = create<LabStore>((set) => ({
  displayName: 'Quant & AI Builder',
  role: 'Quant Researcher',
  roomCode: initialRoomFromUrl,
  activeZone: initialZoneFromUrl,
  customAvatarUrl: null,

  activeTvSymbol: initialSymbolFromUrl,
  chartStageOpen: false,

  screenStream: null,
  screenStageOpen: false,
  screenSharerName: null,

  health: null,
  backendOnline: false,
  wsConnected: false,

  nearbyStation: null,
  activeDrawer: null,

  localPosition: initialZoneFromUrl === 'ai' ? [6.5, 0, 0.4] : [-6.5, 0, 0.4],
  localRotationY: Math.PI,
  avatarAction: 'idle',
  moveTarget: null,
  pendingActionAtTarget: null,

  remotePlayers: [],
  chatMessages: [
    {
      id: 'welcome-1',
      sender: 'Nexus Open Lab',
      text: 'Chào mừng vào 2 gian phòng liền kề: Phòng Quant Trading (trái) & Phòng AI Research Online (phải). Bấm mã NAS100 / XAUUSD / BTCUSDT để chiếu chart TradingView trực tiếp hoặc bấm Share Màn Hình kiểu Discord!',
      timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
    },
  ],
  activityLogs: [
    {
      id: 'log-0',
      time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      station: 'System',
      text: 'Sẵn sàng 2 gian phòng: Quant Trading Floor & AI Research Collab Room (Open-Source).',
    },
  ],

  setIdentity: (displayName, role) => set({ displayName, role }),
  setRoomCode: (roomCode) => set({ roomCode }),
  setActiveZone: (activeZone) => set({ activeZone }),
  setCustomAvatarUrl: (customAvatarUrl) => set({ customAvatarUrl }),

  selectTvSymbol: (activeTvSymbol, openStage = true) =>
    set((state) => ({
      activeTvSymbol,
      chartStageOpen: openStage ? true : state.chartStageOpen,
      screenStageOpen: openStage ? false : state.screenStageOpen,
      activeDrawer: openStage ? null : state.activeDrawer,
    })),
  setChartStageOpen: (chartStageOpen) =>
    set((state) => ({
      chartStageOpen,
      screenStageOpen: chartStageOpen ? false : state.screenStageOpen,
      activeDrawer: chartStageOpen ? null : state.activeDrawer,
    })),

  setScreenShare: (screenStream, sharerName = null) =>
    set({
      screenStream,
      screenSharerName: sharerName,
      screenStageOpen: Boolean(screenStream),
      chartStageOpen: false,
      activeDrawer: null,
    }),
  setScreenStageOpen: (screenStageOpen) =>
    set((state) => ({
      screenStageOpen,
      chartStageOpen: screenStageOpen ? false : state.chartStageOpen,
      activeDrawer: screenStageOpen ? null : state.activeDrawer,
    })),

  setHealth: (health, backendOnline) => set({ health, backendOnline }),
  setWsConnected: (wsConnected) => set({ wsConnected }),
  setNearbyStation: (nearbyStation) => set({ nearbyStation }),
  openDrawer: (activeDrawer) =>
    set((state) => ({
      activeDrawer,
      chartStageOpen: activeDrawer ? false : state.chartStageOpen,
      screenStageOpen: activeDrawer ? false : state.screenStageOpen,
    })),
  setLocalTransform: (localPosition, localRotationY) =>
    set({
      localPosition,
      localRotationY,
      activeZone: localPosition[0] < 0 ? 'quant' : 'ai',
    }),
  setAvatarAction: (avatarAction) => set({ avatarAction }),
  commandWalkTo: (moveTarget, pendingActionAtTarget = null) =>
    set({ moveTarget, pendingActionAtTarget }),
  clearMoveTarget: () => set({ moveTarget: null, pendingActionAtTarget: null }),
  setRemotePlayers: (remotePlayers) => set({ remotePlayers }),
  addChatMessage: (msg) =>
    set((state) => ({
      chatMessages: [...state.chatMessages.slice(-39), msg],
    })),
  addActivityLog: (station, text) =>
    set((state) => ({
      activityLogs: [
        {
          id: `${Date.now()}-${Math.random()}`,
          time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          station,
          text,
        },
        ...state.activityLogs.slice(0, 29),
      ],
    })),
}));
