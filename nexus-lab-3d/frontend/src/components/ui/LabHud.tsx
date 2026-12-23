import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  BarChart3,
  Compass,
  FlaskConical,
  MessageSquare,
  Send,
  Sparkles,
  Upload,
  Users,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { ACTION_META, AvatarAction, LAB_STATIONS } from '../../types/lab';
import { useLabStore } from '../../store/useLabStore';
import { IS_PUBLIC_HTTPS } from '../../services/api';

interface LabHudProps {
  onSendChat: (text: string) => void;
  onRefreshHealth: () => void;
}

const QUICK_ACTIONS: { action: AvatarAction; targetStation?: (typeof LAB_STATIONS)[number]['id'] }[] = [
  { action: 'sit_laptop', targetStation: 'datacenter' },
  { action: 'experiment', targetStation: 'quant' },
  { action: 'read_paper', targetStation: 'library' },
  { action: 'write_paper', targetStation: 'drive' },
  { action: 'meeting', targetStation: 'meet' },
  { action: 'idle' },
];

interface MiniTicker {
  label: string;
  price: string;
  pct: number;
}

export const LabHud: React.FC<LabHudProps> = ({ onSendChat, onRefreshHealth }) => {
  const displayName = useLabStore((s) => s.displayName);
  const role = useLabStore((s) => s.role);
  const roomCode = useLabStore((s) => s.roomCode);
  const backendOnline = useLabStore((s) => s.backendOnline);
  const wsConnected = useLabStore((s) => s.wsConnected);
  const nearbyStation = useLabStore((s) => s.nearbyStation);
  const activeDrawer = useLabStore((s) => s.activeDrawer);
  const avatarAction = useLabStore((s) => s.avatarAction);
  const openDrawer = useLabStore((s) => s.openDrawer);
  const setAvatarAction = useLabStore((s) => s.setAvatarAction);
  const commandWalkTo = useLabStore((s) => s.commandWalkTo);
  const remotePlayers = useLabStore((s) => s.remotePlayers);
  const chatMessages = useLabStore((s) => s.chatMessages);
  const setCustomAvatarUrl = useLabStore((s) => s.setCustomAvatarUrl);

  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [tickers, setTickers] = useState<MiniTicker[]>([
    { label: 'BTC', price: '96,420', pct: 2.41 },
    { label: 'ETH', price: '3,485', pct: 1.85 },
    { label: 'GOLD', price: '2,668', pct: 0.74 },
    { label: 'SOL', price: '214.8', pct: 4.12 },
  ]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const loadTopTape = async () => {
      try {
        const syms = ['BTCUSDT', 'ETHUSDT', 'PAXGUSDT', 'SOLUSDT'];
        const resp = await fetch(
          `https://api.binance.com/api/v3/ticker/24hr?symbols=${encodeURIComponent(JSON.stringify(syms))}`
        );
        if (!resp.ok) return;
        const data = await resp.json();
        const names: Record<string, string> = { BTCUSDT: 'BTC', ETHUSDT: 'ETH', PAXGUSDT: 'GOLD', SOLUSDT: 'SOL' };
        setTickers(
          (data || []).map((d: any) => ({
            label: names[d.symbol] || d.symbol,
            price: Number(d.lastPrice).toLocaleString('en-US', { maximumFractionDigits: 1 }),
            pct: Number(d.priceChangePercent),
          }))
        );
      } catch {
        // keep initial snapshot
      }
    };
    loadTopTape();
    const t = window.setInterval(loadTopTape, 30000);
    return () => window.clearInterval(t);
  }, []);

  const nearbyConfig = LAB_STATIONS.find((s) => s.id === nearbyStation);

  const handleUploadGlb = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCustomAvatarUrl(URL.createObjectURL(file));
  };

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed) return;
    onSendChat(trimmed);
    setChatInput('');
  };

  const triggerAction = (action: AvatarAction, targetStationId?: (typeof LAB_STATIONS)[number]['id']) => {
    if (action === 'idle') {
      openDrawer(null);
      setAvatarAction('idle');
      return;
    }
    if (targetStationId) {
      const st = LAB_STATIONS.find((s) => s.id === targetStationId);
      if (st) {
        commandWalkTo(st.seatPosition, { action, rotationY: st.seatRotationY });
        return;
      }
    }
    setAvatarAction(action);
  };

  const goAndOpenStation = (stationId: (typeof LAB_STATIONS)[number]['id']) => {
    const st = LAB_STATIONS.find((s) => s.id === stationId);
    if (!st) return;
    commandWalkTo(st.seatPosition, {
      action: st.defaultAction,
      rotationY: st.seatRotationY,
      openStation: st.id,
    });
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4">
      {/* Top Bar + Bloomberg Tape */}
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-start justify-between gap-3">
          {/* Left: AI & Quant Trading Brand */}
          <div className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-slate-700/80 bg-[#0A0E17]/95 px-4 py-2 text-white shadow-lg backdrop-blur-md">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500 font-mono text-sm font-black text-slate-950">
              NX
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-extrabold tracking-wide text-white">NEXUS AI &amp; QUANT LAB 3D</h1>
                <span className="rounded bg-amber-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-400">
                  QUANT FLOOR
                </span>
              </div>
              <p className="text-[11px] text-slate-300">
                {displayName} ({role}) • Phòng {roomCode}
              </p>
            </div>
          </div>

          {/* Center: Live Bloomberg Mini Tape + Quick Bloomberg/Backtest Launchers */}
          <div className="pointer-events-auto hidden items-center gap-2 rounded-2xl border border-slate-700/80 bg-[#0A0E17]/92 px-3 py-1.5 font-mono text-[11px] text-white shadow-lg backdrop-blur-md xl:flex">
            <span className="font-extrabold text-amber-400">BLOOMBERG LIVE:</span>
            {tickers.map((tk) => (
              <button
                key={tk.label}
                type="button"
                onClick={() => goAndOpenStation('datacenter')}
                className="flex items-center gap-1 rounded-lg bg-slate-900 px-2 py-1 hover:bg-slate-800"
              >
                <span className="font-bold text-slate-200">{tk.label}</span>
                <span className="text-white">{tk.price}</span>
                <span className={tk.pct >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                  {tk.pct >= 0 ? '+' : ''}{tk.pct.toFixed(1)}%
                </span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => goAndOpenStation('datacenter')}
              className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-2.5 py-1 font-bold text-slate-950 hover:bg-amber-400"
            >
              <BarChart3 className="h-3.5 w-3.5" />
              Bloomberg
            </button>
            <button
              type="button"
              onClick={() => goAndOpenStation('quant')}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1 font-bold text-slate-950 hover:bg-emerald-400"
            >
              <FlaskConical className="h-3.5 w-3.5" />
              Backtest
            </button>
          </div>

          {/* Right: Status & Avatar GLB */}
          <div className="pointer-events-auto flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200/90 bg-white/92 px-3.5 py-2 shadow-sm backdrop-blur-md">
            <button
              type="button"
              onClick={onRefreshHealth}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                backendOnline
                  ? 'bg-emerald-50 text-emerald-700'
                  : IS_PUBLIC_HTTPS
                  ? 'bg-sky-50 text-sky-800'
                  : 'bg-amber-50 text-amber-800'
              }`}
            >
              <Activity className="h-3.5 w-3.5" />
              {backendOnline ? 'Local Engine: Online' : 'Web Live (Market API)'}
            </button>

            <div className={`flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold ${wsConnected ? 'bg-sky-50 text-sky-700' : 'bg-slate-100 text-slate-700'}`}>
              {wsConnected ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
              <Users className="ml-1 h-3.5 w-3.5" />
              {4 + remotePlayers.length}
            </div>

            <input ref={fileInputRef} type="file" accept=".glb,.gltf" className="hidden" onChange={handleUploadGlb} />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-amber-500 hover:text-amber-700"
            >
              <Upload className="h-3.5 w-3.5" />
              Avatar .GLB
            </button>
          </div>
        </div>
      </div>

      {/* Left Floating Game Action Panel */}
      <div className="pointer-events-auto my-auto flex flex-col gap-1.5 self-start rounded-2xl border border-slate-200/90 bg-white/92 p-2 shadow-md backdrop-blur-md">
        <div className="flex items-center gap-1.5 px-2 py-1 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
          <Sparkles className="h-3.5 w-3.5 text-amber-600" />
          Hành động 3D
        </div>
        {QUICK_ACTIONS.map((item) => {
          const meta = ACTION_META[item.action];
          const active = avatarAction === item.action;
          return (
            <button
              key={item.action}
              type="button"
              onClick={() => triggerAction(item.action, item.targetStation)}
              className={`flex items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold transition ${
                active
                  ? 'bg-slate-900 text-amber-400 shadow-sm'
                  : 'bg-slate-50 text-slate-700 hover:bg-amber-50 hover:text-amber-900'
              }`}
            >
              <span className="text-base leading-none">{meta.emoji}</span>
              <span>{meta.label}</span>
            </button>
          );
        })}
      </div>

      {/* Proximity Prompt */}
      {nearbyConfig && !activeDrawer && (
        <div className="pointer-events-auto mx-auto mb-2 flex items-center gap-3 rounded-2xl border border-amber-300 bg-[#0A0E17]/95 px-5 py-2.5 text-white shadow-xl backdrop-blur-md">
          <span className="h-3 w-3 rounded-full" style={{ backgroundColor: nearbyConfig.color }} />
          <div className="text-sm font-bold">{nearbyConfig.name}</div>
          <button
            type="button"
            onClick={() => goAndOpenStation(nearbyConfig.id)}
            className="rounded-xl bg-amber-500 px-3.5 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-amber-400"
          >
            Nhấn [E] • {nearbyConfig.actionLabel}
          </button>
        </div>
      )}

      {/* Bottom Dock */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="pointer-events-auto flex flex-col gap-2">
          {chatOpen && (
            <div className="w-80 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur-md">
              <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-1.5">
                <span className="text-xs font-bold text-slate-800">Trading Desk Chat ({roomCode})</span>
                <button type="button" onClick={() => setChatOpen(false)} className="text-xs font-semibold text-slate-400 hover:text-slate-700">
                  Thu gọn
                </button>
              </div>
              <div className="mb-2 max-h-40 space-y-1.5 overflow-y-auto pr-1 text-xs">
                {chatMessages.map((m) => (
                  <div key={m.id} className="rounded-lg bg-slate-50 px-2.5 py-1.5">
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span className="font-bold text-slate-700">{m.sender}</span>
                      <span>{m.timestamp}</span>
                    </div>
                    <p className="mt-0.5 text-slate-700">{m.text}</p>
                  </div>
                ))}
              </div>
              <form onSubmit={handleChatSubmit} className="flex gap-1.5">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Nhắn tin với Quant Desk..."
                  className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs outline-none focus:border-amber-500"
                />
                <button type="submit" className="rounded-lg bg-slate-900 px-2.5 py-1.5 text-amber-400 hover:bg-slate-800">
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setChatOpen((v) => !v)}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white/95 px-3.5 py-2 text-xs font-bold text-slate-800 shadow-sm hover:border-amber-500"
            >
              <MessageSquare className="h-4 w-4 text-amber-600" />
              Desk Chat ({chatMessages.length})
            </button>
            <div className="hidden rounded-xl border border-slate-200 bg-white/90 px-3 py-2 text-xs text-slate-600 shadow-sm lg:block">
              <span className="font-bold text-slate-800">Click sàn / WASD:</span> Đi lại •{' '}
              <span className="font-bold text-slate-800">Kéo chuột:</span> Xoay 360° •{' '}
              <span className="font-bold text-slate-800">Click trạm / E:</span> Mở Terminal
            </div>
          </div>
        </div>

        {/* 6 Stations Dock */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-700/80 bg-[#0A0E17]/92 p-1.5 shadow-lg backdrop-blur-md">
          <div className="flex items-center gap-1 px-2 text-xs font-bold text-amber-400">
            <Compass className="h-3.5 w-3.5" />
            6 Trạm:
          </div>
          {LAB_STATIONS.map((st) => {
            const active = activeDrawer === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => goAndOpenStation(st.id)}
                className={`rounded-xl px-2.5 py-1.5 text-xs font-bold transition ${
                  active
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'bg-slate-800/90 text-slate-200 hover:bg-slate-700 hover:text-white'
                }`}
              >
                {st.name}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
