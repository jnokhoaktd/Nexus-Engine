import { HealthResponse, StationId, UserRole } from '../types/lab';

const ENV_API = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim();
const ENV_WS = (import.meta.env.VITE_WS_BASE_URL as string | undefined)?.trim();

export const IS_PUBLIC_HTTPS =
  typeof window !== 'undefined' &&
  window.location.protocol === 'https:' &&
  !ENV_API;

export const API_BASE_URL = ENV_API || 'http://127.0.0.1:8000';
export const WS_BASE_URL = ENV_WS || 'ws://127.0.0.1:8000';

export async function fetchHealth(): Promise<HealthResponse> {
  if (IS_PUBLIC_HTTPS) {
    throw new Error('PUBLIC_STATIC_MODE');
  }
  const resp = await fetch(`${API_BASE_URL}/health`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  if (!resp.ok) {
    throw new Error(`HTTP ${resp.status}`);
  }
  return resp.json() as Promise<HealthResponse>;
}

export interface WsRoomClient {
  sendMove: (position: [number, number, number], rotationY: number) => void;
  sendStation: (stationId: StationId | null) => void;
  sendChat: (message: string) => void;
  sendChartSync: (tvSymbol: string) => void;
  close: () => void;
}

export function connectLabRoom(params: {
  roomCode: string;
  name: string;
  role: UserRole;
  onOpen: () => void;
  onClose: () => void;
  onMessage: (data: any) => void;
}): WsRoomClient {
  // Prevent browser Mixed Content SecurityError on public HTTPS static hosting (GitHub Pages)
  if (IS_PUBLIC_HTTPS) {
    params.onClose();
    return {
      sendMove: () => {},
      sendStation: () => {},
      sendChat: () => {},
      sendChartSync: () => {},
      close: () => {},
    };
  }

  const query = new URLSearchParams({
    name: params.name,
    role: params.role,
  });

  let ws: WebSocket | null = null;
  try {
    ws = new WebSocket(`${WS_BASE_URL}/ws/room/${encodeURIComponent(params.roomCode)}?${query}`);
  } catch {
    params.onClose();
    return {
      sendMove: () => {},
      sendStation: () => {},
      sendChat: () => {},
      sendChartSync: () => {},
      close: () => {},
    };
  }

  ws.onopen = () => {
    params.onOpen();
  };
  ws.onclose = () => {
    params.onClose();
  };
  ws.onerror = () => {
    params.onClose();
  };
  ws.onmessage = (ev) => {
    try {
      const data = JSON.parse(ev.data);
      params.onMessage(data);
    } catch {
      // ignore malformed frames
    }
  };

  const safeSend = (payload: Record<string, unknown>) => {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(payload));
    }
  };

  return {
    sendMove: (position, rotationY) => safeSend({ type: 'move', position, rotation_y: rotationY }),
    sendStation: (active_station) => safeSend({ type: 'station', active_station }),
    sendChat: (message) => safeSend({ type: 'chat', message }),
    sendChartSync: (tv_symbol) => safeSend({ type: 'chart_sync', tv_symbol }),
    close: () => ws?.close(),
  };
}
