import { useCallback, useEffect, useRef } from 'react';
import { LabScene } from './components/three/LabScene';
import { BottomControlDock, TopHeaderBar } from './components/ui/LabHud';
import { StationDrawer } from './components/ui/StationDrawer';
import { LiveStageOverlay } from './components/ui/LiveStageOverlay';
import { connectLabRoom, fetchHealth, WsRoomClient } from './services/api';
import { useLabStore } from './store/useLabStore';
import { LAB_STATIONS, PlayerState } from './types/lab';

export function App() {
  const displayName = useLabStore((s) => s.displayName);
  const role = useLabStore((s) => s.role);
  const roomCode = useLabStore((s) => s.roomCode);
  const activeDrawer = useLabStore((s) => s.activeDrawer);
  const nearbyStation = useLabStore((s) => s.nearbyStation);
  const chartStageOpen = useLabStore((s) => s.chartStageOpen);
  const screenStageOpen = useLabStore((s) => s.screenStageOpen);
  const setHealth = useLabStore((s) => s.setHealth);
  const setWsConnected = useLabStore((s) => s.setWsConnected);
  const setRemotePlayers = useLabStore((s) => s.setRemotePlayers);
  const addChatMessage = useLabStore((s) => s.addChatMessage);
  const addActivityLog = useLabStore((s) => s.addActivityLog);
  const selectTvSymbol = useLabStore((s) => s.selectTvSymbol);
  const setScreenShare = useLabStore((s) => s.setScreenShare);
  const setAvatarAction = useLabStore((s) => s.setAvatarAction);
  const commandWalkTo = useLabStore((s) => s.commandWalkTo);

  const wsRef = useRef<WsRoomClient | null>(null);
  const myClientIdRef = useRef<string | null>(null);

  const loadHealth = useCallback(async () => {
    try {
      const data = await fetchHealth();
      setHealth(data, true);
    } catch {
      setHealth(null, false);
    }
  }, [setHealth]);

  useEffect(() => {
    loadHealth();
    const timer = window.setInterval(loadHealth, 15000);
    return () => window.clearInterval(timer);
  }, [loadHealth]);

  useEffect(() => {
    const client = connectLabRoom({
      roomCode,
      name: displayName,
      role,
      onOpen: () => setWsConnected(true),
      onClose: () => setWsConnected(false),
      onMessage: (data) => {
        if (data.type === 'room_state') {
          if (data.client_id) myClientIdRef.current = data.client_id;
          const others = ((data.players ?? []) as PlayerState[]).filter(
            (p) => p.client_id !== myClientIdRef.current
          );
          setRemotePlayers(others);
        } else if (data.type === 'player_joined' || data.type === 'player_left') {
          const others = ((data.players ?? []) as PlayerState[]).filter(
            (p) => p.client_id !== myClientIdRef.current
          );
          setRemotePlayers(others);
        } else if (data.type === 'player_moved' && data.player) {
          const moved = data.player as PlayerState;
          if (moved.client_id === myClientIdRef.current) return;
          const current = useLabStore.getState().remotePlayers;
          const exists = current.some((p) => p.client_id === moved.client_id);
          const updated = exists
            ? current.map((p) => (p.client_id === moved.client_id ? moved : p))
            : [...current, moved];
          setRemotePlayers(updated);
        } else if (data.type === 'chart_sync' && data.tv_symbol) {
          selectTvSymbol(data.tv_symbol, true);
          addActivityLog('TradingView Sync', `${data.sender_name || 'Đồng đội'} đang chiếu chart ${data.tv_symbol}.`);
        } else if (data.type === 'chat' && data.message) {
          addChatMessage({
            id: `${Date.now()}-${Math.random()}`,
            sender: data.sender_name || 'Cộng sự',
            text: data.message,
            timestamp: new Date().toLocaleTimeString('vi-VN', {
              hour: '2-digit',
              minute: '2-digit',
            }),
          });
        }
      },
    });
    wsRef.current = client;
    return () => {
      client.close();
      wsRef.current = null;
    };
  }, [roomCode, displayName, role, setWsConnected, setRemotePlayers, addChatMessage, addActivityLog, selectTvSymbol]);

  useEffect(() => {
    wsRef.current?.sendStation(activeDrawer);
  }, [activeDrawer]);

  const handleTransformSync = useCallback((pos: [number, number, number], rotY: number) => {
    wsRef.current?.sendMove(pos, rotY);
  }, []);

  const handleBroadcastSymbol = useCallback(
    (tvSymbol: string) => {
      wsRef.current?.sendChartSync(tvSymbol);
      addActivityLog('TradingView Live', `Đang chiếu trực tiếp biểu đồ ${tvSymbol} cho cả phòng.`);
    },
    [addActivityLog]
  );

  const handleStartScreenShare = useCallback(async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      addChatMessage({
        id: `${Date.now()}`,
        sender: 'Hệ thống',
        text: 'Trình duyệt hiện tại không hỗ trợ chia sẻ màn hình (cần Chrome/Edge desktop HTTPS).',
        timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      });
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: 30 },
        audio: false,
      });
      stream.getVideoTracks()[0]?.addEventListener('ended', () => {
        setScreenShare(null, null);
        addActivityLog('Screen Share', 'Đã dừng chia sẻ màn hình.');
      });
      setScreenShare(stream, displayName);
      setAvatarAction('meeting');
      addActivityLog('Screen Share', `${displayName} bắt đầu Share Màn Hình trực tiếp lên tường 3D.`);
    } catch {
      // User cancelled share prompt
    }
  }, [displayName, setScreenShare, setAvatarAction, addActivityLog, addChatMessage]);

  const handleStopScreenShare = useCallback(() => {
    const current = useLabStore.getState().screenStream;
    current?.getTracks().forEach((t) => t.stop());
    setScreenShare(null, null);
    addActivityLog('Screen Share', 'Đã tắt chia sẻ màn hình.');
  }, [setScreenShare, addActivityLog]);

  const handleSendChat = useCallback(
    (text: string) => {
      if (useLabStore.getState().wsConnected) {
        wsRef.current?.sendChat(text);
      } else {
        addChatMessage({
          id: `${Date.now()}-${Math.random()}`,
          sender: `${displayName}`,
          text,
          timestamp: new Date().toLocaleTimeString('vi-VN', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        });
      }
    },
    [addChatMessage, displayName]
  );

  const nearbyCfg = LAB_STATIONS.find((s) => s.id === nearbyStation);

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#0B0F19]">
      {/* 1. Fixed Single-Row Top Bar (Never Overlaps 3D or Panels) */}
      <TopHeaderBar
        onBroadcastSymbol={handleBroadcastSymbol}
        onStartScreenShare={handleStartScreenShare}
        onStopScreenShare={handleStopScreenShare}
      />

      {/* 2. Main Split Area: 3D Viewport + Side Drawer (True Flex Siblings, Zero Overlap) */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        <div className="relative h-full min-w-0 flex-1">
          <LabScene onTransformSync={handleTransformSync} />

          {/* Clean Single Proximity Pill only when no Stage/Drawer is active */}
          {nearbyCfg && !activeDrawer && !chartStageOpen && !screenStageOpen && (
            <div className="pointer-events-auto absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2.5 rounded-full border border-slate-700 bg-[#0B0F19]/95 px-4 py-2 text-xs text-white shadow-xl">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: nearbyCfg.color }} />
              <span className="font-bold">{nearbyCfg.name}</span>
              <button
                type="button"
                onClick={() =>
                  commandWalkTo(nearbyCfg.seatPosition, {
                    action: nearbyCfg.defaultAction,
                    rotationY: nearbyCfg.seatRotationY,
                    openStation: nearbyCfg.id,
                  })
                }
                className="rounded-full bg-amber-500 px-3 py-1 font-extrabold text-slate-950 hover:bg-amber-400"
              >
                Nhấn [E] Mở
              </button>
            </div>
          )}

          {/* Mutually-Exclusive Live TradingView / Discord Screen Share Stage */}
          <LiveStageOverlay
            onBroadcastSymbol={handleBroadcastSymbol}
            onStartScreenShare={handleStartScreenShare}
            onStopScreenShare={handleStopScreenShare}
          />
        </div>

        {/* Flex-Docked Right Station Panel (pushes 3D canvas cleanly instead of overlapping it!) */}
        <StationDrawer
          onBroadcastSymbol={handleBroadcastSymbol}
          onStartScreenShare={handleStartScreenShare}
          onStopScreenShare={handleStopScreenShare}
        />
      </div>

      {/* 3. Fixed Single-Row Bottom Dock (Never Overlaps Panels) */}
      <BottomControlDock onSendChat={handleSendChat} />
    </div>
  );
}

export default App;
