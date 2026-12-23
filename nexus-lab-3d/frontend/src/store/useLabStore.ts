import { create } from 'zustand';
import { AvatarAction, HealthResponse, PlayerState, StationId, UserRole } from '../types/lab';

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

const initialRoomFromUrl =
  typeof window !== 'undefined'
    ? new URLSearchParams(window.location.search).get('room') || 'HUB-NCKH-01'
    : 'HUB-NCKH-01';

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
  setCustomAvatarUrl: (url: string | null) => void;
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
  displayName: 'Trần Đăng Khoa',
  role: 'Chủ nhiệm',
  roomCode: initialRoomFromUrl,
  customAvatarUrl: null,

  health: null,
  backendOnline: false,
  wsConnected: false,

  nearbyStation: null,
  activeDrawer: null,

  localPosition: [0, 0, 1.8],
  localRotationY: Math.PI,
  avatarAction: 'idle',
  moveTarget: null,
  pendingActionAtTarget: null,

  remotePlayers: [],
  chatMessages: [
    {
      id: 'welcome-1',
      sender: 'Hệ thống Nexus Lab 3D',
      text: 'Chào mừng vào Phòng Lab 3D! Click xuống sàn hoặc dùng WASD để di chuyển, chọn hành động (Ngồi mở Laptop, Đọc báo, Viết bài, Thí nghiệm) hoặc mở 6 trạm thật bên dưới.',
      timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
    },
  ],
  activityLogs: [
    {
      id: 'log-0',
      time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      station: 'Hệ thống',
      text: 'Khởi tạo Nexus Lab 3D (HUB NCKH 2026–2027) sẵn sàng 6 trạm tương tác.',
    },
  ],

  setIdentity: (displayName, role) => set({ displayName, role }),
  setRoomCode: (roomCode) => set({ roomCode }),
  setCustomAvatarUrl: (customAvatarUrl) => set({ customAvatarUrl }),
  setHealth: (health, backendOnline) => set({ health, backendOnline }),
  setWsConnected: (wsConnected) => set({ wsConnected }),
  setNearbyStation: (nearbyStation) => set({ nearbyStation }),
  openDrawer: (activeDrawer) => set({ activeDrawer }),
  setLocalTransform: (localPosition, localRotationY) => set({ localPosition, localRotationY }),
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
