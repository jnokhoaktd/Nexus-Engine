import { create } from 'zustand';
import { HealthResponse, PlayerState, StationId, UserRole } from '../types/lab';

export interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  timestamp: string;
}

interface LabStore {
  displayName: string;
  role: UserRole;
  roomCode: string;
  customAvatarUrl: string | null;

  health: HealthResponse | null;
  backendOnline: boolean;
  wsConnected: boolean;

  nearbyStation: StationId | null;
  activeDrawer: StationId | null;

  localPosition: [number, number, number];
  localRotationY: number;
  remotePlayers: PlayerState[];
  chatMessages: ChatMessage[];

  setIdentity: (name: string, role: UserRole) => void;
  setCustomAvatarUrl: (url: string | null) => void;
  setHealth: (health: HealthResponse | null, online: boolean) => void;
  setWsConnected: (connected: boolean) => void;
  setNearbyStation: (station: StationId | null) => void;
  openDrawer: (station: StationId | null) => void;
  setLocalTransform: (pos: [number, number, number], rotY: number) => void;
  setRemotePlayers: (players: PlayerState[]) => void;
  addChatMessage: (msg: ChatMessage) => void;
}

export const useLabStore = create<LabStore>((set) => ({
  displayName: 'Trần Đăng Khoa',
  role: 'Chủ nhiệm',
  roomCode: 'HUB-NCKH-01',
  customAvatarUrl: null,

  health: null,
  backendOnline: false,
  wsConnected: false,

  nearbyStation: null,
  activeDrawer: null,

  localPosition: [0, 0, 2.2],
  localRotationY: Math.PI,
  remotePlayers: [],
  chatMessages: [
    {
      id: 'welcome-1',
      sender: 'Hệ thống Nexus Lab',
      text: 'Chào mừng đến Nexus Lab 3D! Dùng WASD / Phím mũi tên để di chuyển, lại gần trạm và bấm E hoặc Click để mở.',
      timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
    },
  ],

  setIdentity: (displayName, role) => set({ displayName, role }),
  setCustomAvatarUrl: (customAvatarUrl) => set({ customAvatarUrl }),
  setHealth: (health, backendOnline) => set({ health, backendOnline }),
  setWsConnected: (wsConnected) => set({ wsConnected }),
  setNearbyStation: (nearbyStation) => set({ nearbyStation }),
  openDrawer: (activeDrawer) => set({ activeDrawer }),
  setLocalTransform: (localPosition, localRotationY) => set({ localPosition, localRotationY }),
  setRemotePlayers: (remotePlayers) => set({ remotePlayers }),
  addChatMessage: (msg) =>
    set((state) => ({
      chatMessages: [...state.chatMessages.slice(-29), msg],
    })),
}));
