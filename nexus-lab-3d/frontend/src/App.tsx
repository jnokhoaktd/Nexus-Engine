import { useCallback, useEffect, useRef } from 'react';
import { LabScene } from './components/three/LabScene';
import { LabHud } from './components/ui/LabHud';
import { StationDrawer } from './components/ui/StationDrawer';
import { connectLabRoom, fetchHealth, WsRoomClient } from './services/api';
import { useLabStore } from './store/useLabStore';
import { PlayerState } from './types/lab';

export function App() {
  const displayName = useLabStore((s) => s.displayName);
  const role = useLabStore((s) => s.role);
  const roomCode = useLabStore((s) => s.roomCode);
  const activeDrawer = useLabStore((s) => s.activeDrawer);
  const setHealth = useLabStore((s) => s.setHealth);
  const setWsConnected = useLabStore((s) => s.setWsConnected);
  const setRemotePlayers = useLabStore((s) => s.setRemotePlayers);
  const addChatMessage = useLabStore((s) => s.addChatMessage);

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
  }, [roomCode, displayName, role, setWsConnected, setRemotePlayers, addChatMessage]);

  useEffect(() => {
    wsRef.current?.sendStation(activeDrawer);
  }, [activeDrawer]);

  const handleTransformSync = useCallback((pos: [number, number, number], rotY: number) => {
    wsRef.current?.sendMove(pos, rotY);
  }, []);

  const handleSendChat = useCallback(
    (text: string) => {
      if (useLabStore.getState().wsConnected) {
        wsRef.current?.sendChat(text);
      } else {
        addChatMessage({
          id: `${Date.now()}-${Math.random()}`,
          sender: `${displayName} [DEMO]`,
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

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-slate-50">
      <LabScene onTransformSync={handleTransformSync} />
      <LabHud onSendChat={handleSendChat} onRefreshHealth={loadHealth} />
      <StationDrawer />
    </main>
  );
}

export default App;
