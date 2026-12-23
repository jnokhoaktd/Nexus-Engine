import React, { useRef, useState } from 'react';
import {
  Check,
  Compass,
  GitBranch,
  MessageSquare,
  MonitorUp,
  Send,
  Sparkles,
  StopCircle,
  TrendingUp,
  Upload,
  UserPlus,
  Users,
} from 'lucide-react';
import { ACTION_META, AvatarAction, LAB_STATIONS, PRIORITY_SYMBOLS, RoomZone } from '../../types/lab';
import { useLabStore } from '../../store/useLabStore';

interface LabHudProps {
  onSendChat: (text: string) => void;
  onRefreshHealth: () => void;
  onBroadcastSymbol: (tvSymbol: string) => void;
  onStartScreenShare: () => void;
  onStopScreenShare: () => void;
}

const QUICK_ACTIONS: { action: AvatarAction; targetStation?: (typeof LAB_STATIONS)[number]['id'] }[] = [
  { action: 'sit_laptop', targetStation: 'datacenter' },
  { action: 'experiment', targetStation: 'quant' },
  { action: 'read_paper', targetStation: 'library' },
  { action: 'write_paper', targetStation: 'drive' },
  { action: 'meeting', targetStation: 'meet' },
  { action: 'idle' },
];

export const LabHud: React.FC<LabHudProps> = ({
  onSendChat,
  onBroadcastSymbol,
  onStartScreenShare,
  onStopScreenShare,
}) => {
  const displayName = useLabStore((s) => s.displayName);
  const role = useLabStore((s) => s.role);
  const roomCode = useLabStore((s) => s.roomCode);
  const activeZone = useLabStore((s) => s.activeZone);
  const activeTvSymbol = useLabStore((s) => s.activeTvSymbol);
  const screenStream = useLabStore((s) => s.screenStream);
  const nearbyStation = useLabStore((s) => s.nearbyStation);
  const activeDrawer = useLabStore((s) => s.activeDrawer);
  const avatarAction = useLabStore((s) => s.avatarAction);

  const openDrawer = useLabStore((s) => s.openDrawer);
  const selectTvSymbol = useLabStore((s) => s.selectTvSymbol);
  const setScreenStageOpen = useLabStore((s) => s.setScreenStageOpen);
  const setAvatarAction = useLabStore((s) => s.setAvatarAction);
  const commandWalkTo = useLabStore((s) => s.commandWalkTo);
  const remotePlayers = useLabStore((s) => s.remotePlayers);
  const chatMessages = useLabStore((s) => s.chatMessages);
  const setCustomAvatarUrl = useLabStore((s) => s.setCustomAvatarUrl);

  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [copiedInvite, setCopiedInvite] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const handleCopyInvite = async () => {
    const url = `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(
      roomCode
    )}&zone=${activeZone}&symbol=${encodeURIComponent(activeTvSymbol)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedInvite(true);
      setTimeout(() => setCopiedInvite(false), 1800);
    } catch {
      // ignore
    }
  };

  const walkToZone = (zone: RoomZone) => {
    openDrawer(null);
    commandWalkTo(zone === 'quant' ? [-6.5, 0, 0.4] : [6.5, 0, 0.4], {
      action: 'idle',
      rotationY: Math.PI,
    });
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
      {/* Top Bar: 2-Room Switcher + Priority TradingView Chart Buttons + Discord Share + Invite + Open-Source */}
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        {/* Left: Brand + 2 Room Switcher */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2.5 rounded-2xl border border-slate-700/80 bg-[#0A0E17]/95 px-3.5 py-2 text-white shadow-lg backdrop-blur-md">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500 font-mono text-sm font-black text-slate-950">
            NX
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-extrabold tracking-wide text-white">NEXUS OPEN LAB 3D</h1>
              <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-400">
                OPEN-SOURCE
              </span>
            </div>
            <p className="text-[11px] text-slate-300">
              {displayName} ({role}) • {roomCode}
            </p>
          </div>

          <div className="ml-1 flex rounded-xl bg-slate-900 p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => walkToZone('quant')}
              className={`rounded-lg px-2.5 py-1 transition ${
                activeZone === 'quant' ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
              }`}
            >
              📈 Phòng Quant
            </button>
            <button
              type="button"
              onClick={() => walkToZone('ai')}
              className={`rounded-lg px-2.5 py-1 transition ${
                activeZone === 'ai' ? 'bg-sky-500 text-slate-950' : 'text-slate-300 hover:text-white'
              }`}
            >
              🤖 Phòng AI Lab
            </button>
          </div>
        </div>

        {/* Center: Priority TradingView Direct Chart Bar (NAS100, XAU/USD, BTC/USDT) */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-700/80 bg-[#0A0E17]/95 px-3 py-2 font-mono text-[11px] text-white shadow-lg backdrop-blur-md">
          <span className="inline-flex items-center gap-1 font-extrabold text-amber-400">
            <TrendingUp className="h-3.5 w-3.5" />
            TRADINGVIEW LIVE:
          </span>
          {PRIORITY_SYMBOLS.slice(0, 3).map((sym) => {
            const active = activeTvSymbol === sym.tvSymbol;
            return (
              <button
                key={sym.id}
                type="button"
                onClick={() => {
                  selectTvSymbol(sym.tvSymbol, true);
                  onBroadcastSymbol(sym.tvSymbol);
                }}
                className={`rounded-lg px-2.5 py-1 font-bold transition ${
                  active
                    ? 'bg-amber-500 text-slate-950'
                    : 'border border-amber-500/40 bg-amber-500/10 text-amber-300 hover:bg-amber-500/25'
                }`}
              >
                ★ {sym.shortName}
              </button>
            );
          })}

          {!screenStream ? (
            <button
              type="button"
              onClick={onStartScreenShare}
              className="ml-1 inline-flex items-center gap-1 rounded-lg bg-teal-500 px-2.5 py-1 font-sans text-xs font-extrabold text-slate-950 hover:bg-teal-400"
            >
              <MonitorUp className="h-3.5 w-3.5" />
              Share Màn Hình
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setScreenStageOpen(true)}
                className="ml-1 inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1 font-sans text-xs font-bold text-white hover:bg-rose-500"
              >
                ● Đang Share
              </button>
              <button
                type="button"
                onClick={onStopScreenShare}
                className="rounded-lg bg-slate-800 p-1 text-rose-400 hover:bg-slate-700"
                title="Dừng Share"
              >
                <StopCircle className="h-4 w-4" />
              </button>
            </>
          )}
        </div>

        {/* Right: Invite Real Friends + Open-Source Contribute + Avatar GLB */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200/90 bg-white/95 px-3 py-2 shadow-sm backdrop-blur-md">
          <button
            type="button"
            onClick={handleCopyInvite}
            className="inline-flex items-center gap-1 rounded-lg bg-[#0F4C81] px-2.5 py-1 text-xs font-bold text-white hover:bg-sky-800"
          >
            {copiedInvite ? <Check className="h-3.5 w-3.5" /> : <UserPlus className="h-3.5 w-3.5" />}
            {copiedInvite ? 'Đã copy link mời!' : 'Mời bạn bè'}
          </button>

          <a
            href="https://github.com/jnokhoaktd/Nexus-Engine/tree/main/nexus-lab-3d"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
            title="Mã nguồn mở — Đóng góp xây dựng giao diện AI Lab"
          >
            <GitBranch className="h-3.5 w-3.5" />
            Xây chung (OSS)
          </a>

          <div className="flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">
            <Users className="h-3.5 w-3.5" />
            {5 + remotePlayers.length}
          </div>

          <input ref={fileInputRef} type="file" accept=".glb,.gltf" className="hidden" onChange={handleUploadGlb} />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 hover:border-amber-500"
          >
            <Upload className="h-3.5 w-3.5" />
            .GLB
          </button>
        </div>
      </div>

      {/* Left Floating Character Gesture Controls */}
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

      {/* Bottom Dock: Chat + 6 Stations across 2 Rooms */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="pointer-events-auto flex flex-col gap-2">
          {chatOpen && (
            <div className="w-80 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur-md">
              <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-1.5">
                <span className="text-xs font-bold text-slate-800">Room Chat ({roomCode})</span>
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
                  placeholder="Nhắn tin với cả 2 phòng..."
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
              Chat ({chatMessages.length})
            </button>
            <div className="hidden rounded-xl border border-slate-200 bg-white/90 px-3 py-2 text-xs text-slate-600 shadow-sm xl:block">
              <span className="font-bold text-slate-800">Click sàn / WASD:</span> Đi qua lại 2 phòng •{' '}
              <span className="font-bold text-slate-800">Bấm mã:</span> Chiếu TradingView Live
            </div>
          </div>
        </div>

        {/* 6 Stations Dock grouped visually */}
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
                    : st.zone === 'quant'
                    ? 'bg-slate-800/90 text-amber-200 hover:bg-slate-700'
                    : 'bg-slate-800/90 text-sky-200 hover:bg-slate-700'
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
