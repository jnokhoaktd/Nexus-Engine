import React, { useRef, useState } from 'react';
import {
  Check,
  ChevronUp,
  GitBranch,
  MessageSquare,
  MonitorUp,
  Send,
  Sparkles,
  StopCircle,
  Upload,
  UserPlus,
  Users,
} from 'lucide-react';
import { ACTION_META, AvatarAction, LAB_STATIONS, PRIORITY_SYMBOLS, RoomZone } from '../../types/lab';
import { useLabStore } from '../../store/useLabStore';

const QUICK_ACTIONS: { action: AvatarAction; targetStation?: (typeof LAB_STATIONS)[number]['id'] }[] = [
  { action: 'sit_laptop', targetStation: 'datacenter' },
  { action: 'experiment', targetStation: 'quant' },
  { action: 'read_paper', targetStation: 'library' },
  { action: 'write_paper', targetStation: 'drive' },
  { action: 'meeting', targetStation: 'meet' },
  { action: 'idle' },
];

interface TopHeaderBarProps {
  onBroadcastSymbol: (tvSymbol: string) => void;
  onStartScreenShare: () => void;
  onStopScreenShare: () => void;
}

export const TopHeaderBar: React.FC<TopHeaderBarProps> = ({
  onBroadcastSymbol,
  onStartScreenShare,
  onStopScreenShare,
}) => {
  const roomCode = useLabStore((s) => s.roomCode);
  const activeZone = useLabStore((s) => s.activeZone);
  const activeTvSymbol = useLabStore((s) => s.activeTvSymbol);
  const chartStageOpen = useLabStore((s) => s.chartStageOpen);
  const screenStream = useLabStore((s) => s.screenStream);
  const selectTvSymbol = useLabStore((s) => s.selectTvSymbol);
  const setScreenStageOpen = useLabStore((s) => s.setScreenStageOpen);
  const openDrawer = useLabStore((s) => s.openDrawer);
  const commandWalkTo = useLabStore((s) => s.commandWalkTo);
  const setCustomAvatarUrl = useLabStore((s) => s.setCustomAvatarUrl);

  const [copiedInvite, setCopiedInvite] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const walkToZone = (zone: RoomZone) => {
    openDrawer(null);
    commandWalkTo(zone === 'quant' ? [-6.5, 0, 0.4] : [6.5, 0, 0.4], {
      action: 'idle',
      rotationY: Math.PI,
    });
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

  const handleUploadGlb = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCustomAvatarUrl(URL.createObjectURL(file));
  };

  return (
    <header className="flex h-14 w-full shrink-0 items-center justify-between gap-3 border-b border-slate-800 bg-[#0B0F19] px-4 text-white">
      {/* Left: Brand + 2-Room Switcher */}
      <div className="flex shrink-0 items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 font-mono text-xs font-black text-slate-950">
            NX
          </div>
          <span className="hidden text-sm font-extrabold tracking-wide text-white sm:inline">
            NEXUS LAB
          </span>
        </div>

        <div className="h-5 w-px bg-slate-800" />

        <div className="flex rounded-lg bg-slate-900 p-0.5 text-xs font-bold">
          <button
            type="button"
            onClick={() => walkToZone('quant')}
            className={`whitespace-nowrap rounded-md px-2.5 py-1 transition ${
              activeZone === 'quant' ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
            }`}
          >
            Phòng Quant
          </button>
          <button
            type="button"
            onClick={() => walkToZone('ai')}
            className={`whitespace-nowrap rounded-md px-2.5 py-1 transition ${
              activeZone === 'ai' ? 'bg-sky-500 text-slate-950' : 'text-slate-300 hover:text-white'
            }`}
          >
            Phòng AI Lab
          </button>
        </div>
      </div>

      {/* Center: Priority TradingView Live Charts + Discord Screen Share */}
      <div className="flex items-center gap-1.5 overflow-x-auto font-mono text-xs">
        {PRIORITY_SYMBOLS.slice(0, 3).map((sym) => {
          const active = chartStageOpen && activeTvSymbol === sym.tvSymbol;
          return (
            <button
              key={sym.id}
              type="button"
              onClick={() => {
                selectTvSymbol(sym.tvSymbol, true);
                onBroadcastSymbol(sym.tvSymbol);
              }}
              className={`whitespace-nowrap rounded-md px-2.5 py-1.5 font-bold transition ${
                active
                  ? 'bg-amber-500 text-slate-950'
                  : 'border border-slate-700 bg-slate-900 text-amber-300 hover:border-amber-500'
              }`}
            >
              {sym.shortName}
            </button>
          );
        })}

        <div className="mx-1 h-5 w-px bg-slate-800" />

        {!screenStream ? (
          <button
            type="button"
            onClick={onStartScreenShare}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md bg-teal-500 px-3 py-1.5 font-sans text-xs font-extrabold text-slate-950 hover:bg-teal-400"
          >
            <MonitorUp className="h-3.5 w-3.5" />
            Share Màn Hình
          </button>
        ) : (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setScreenStageOpen(true)}
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-md bg-rose-600 px-2.5 py-1.5 font-sans text-xs font-bold text-white hover:bg-rose-500"
            >
              ● Đang Share
            </button>
            <button
              type="button"
              onClick={onStopScreenShare}
              className="rounded-md bg-slate-800 p-1.5 text-rose-400 hover:bg-slate-700"
              title="Dừng Share"
            >
              <StopCircle className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Right: Invite Friends + Open-Source GitHub + Avatar GLB */}
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={handleCopyInvite}
          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md bg-sky-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-sky-500"
        >
          {copiedInvite ? <Check className="h-3.5 w-3.5" /> : <UserPlus className="h-3.5 w-3.5" />}
          <span className="hidden md:inline">{copiedInvite ? 'Đã copy link' : 'Mời bạn'}</span>
        </button>

        <a
          href="https://github.com/jnokhoaktd/Nexus-Engine/tree/main/nexus-lab-3d"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-bold text-emerald-400 hover:border-emerald-500"
          title="Mã nguồn mở — Đóng góp xây dựng giao diện AI Lab"
        >
          <GitBranch className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">OSS</span>
        </a>

        <input ref={fileInputRef} type="file" accept=".glb,.gltf" className="hidden" onChange={handleUploadGlb} />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="rounded-md border border-slate-700 bg-slate-900 p-1.5 text-slate-300 hover:border-slate-500 hover:text-white"
          title="Tải Avatar .GLB tùy chỉnh"
        >
          <Upload className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
};

interface BottomControlDockProps {
  onSendChat: (text: string) => void;
}

export const BottomControlDock: React.FC<BottomControlDockProps> = ({ onSendChat }) => {
  const roomCode = useLabStore((s) => s.roomCode);
  const activeZone = useLabStore((s) => s.activeZone);
  const activeDrawer = useLabStore((s) => s.activeDrawer);
  const avatarAction = useLabStore((s) => s.avatarAction);
  const remotePlayers = useLabStore((s) => s.remotePlayers);
  const chatMessages = useLabStore((s) => s.chatMessages);
  const openDrawer = useLabStore((s) => s.openDrawer);
  const setAvatarAction = useLabStore((s) => s.setAvatarAction);
  const commandWalkTo = useLabStore((s) => s.commandWalkTo);

  const [openMenu, setOpenMenu] = useState<'none' | 'actions' | 'chat'>('none');
  const [chatInput, setChatInput] = useState('');

  // Show ONLY the 3 stations belonging to the current room -> Zero visual clutter!
  const currentRoomStations = LAB_STATIONS.filter((st) => st.zone === activeZone);

  const goAndOpenStation = (stationId: (typeof LAB_STATIONS)[number]['id']) => {
    setOpenMenu('none');
    const st = LAB_STATIONS.find((s) => s.id === stationId);
    if (!st) return;
    commandWalkTo(st.seatPosition, {
      action: st.defaultAction,
      rotationY: st.seatRotationY,
      openStation: st.id,
    });
  };

  const triggerAction = (action: AvatarAction, targetStationId?: (typeof LAB_STATIONS)[number]['id']) => {
    setOpenMenu('none');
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

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed) return;
    onSendChat(trimmed);
    setChatInput('');
  };

  return (
    <footer className="relative flex h-14 w-full shrink-0 items-center justify-between gap-3 border-t border-slate-800 bg-[#0B0F19] px-4 text-white">
      {/* Compact Popover for Actions (never permanently blocks screen!) */}
      {openMenu === 'actions' && (
        <div className="absolute bottom-16 left-4 z-30 w-56 rounded-xl border border-slate-700 bg-[#0F172A] p-2 shadow-2xl">
          <div className="mb-1.5 px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Cử chỉ nhân vật 3D
          </div>
          <div className="space-y-1">
            {QUICK_ACTIONS.map((item) => {
              const meta = ACTION_META[item.action];
              const active = avatarAction === item.action;
              return (
                <button
                  key={item.action}
                  type="button"
                  onClick={() => triggerAction(item.action, item.targetStation)}
                  className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold transition ${
                    active ? 'bg-amber-500 text-slate-950' : 'text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  <span>{meta.emoji}</span>
                  <span>{meta.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Compact Popover for Room Chat */}
      {openMenu === 'chat' && (
        <div className="absolute bottom-16 left-4 z-30 w-80 rounded-xl border border-slate-700 bg-[#0F172A] p-3 shadow-2xl">
          <div className="mb-2 flex items-center justify-between border-b border-slate-800 pb-1.5 text-xs font-bold">
            <span className="text-slate-200">Phòng Chat · {roomCode}</span>
            <button type="button" onClick={() => setOpenMenu('none')} className="text-slate-400 hover:text-white">
              Đóng
            </button>
          </div>
          <div className="mb-2 max-h-44 space-y-1.5 overflow-y-auto pr-1 text-xs">
            {chatMessages.map((m) => (
              <div key={m.id} className="rounded-lg bg-slate-900 px-2.5 py-1.5">
                <div className="flex items-center justify-between text-[10px] text-slate-400">
                  <span className="font-bold text-amber-400">{m.sender}</span>
                  <span>{m.timestamp}</span>
                </div>
                <p className="mt-0.5 text-slate-200">{m.text}</p>
              </div>
            ))}
          </div>
          <form onSubmit={handleChatSubmit} className="flex gap-1.5">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Nhắn tin..."
              className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white outline-none focus:border-amber-500"
            />
            <button type="submit" className="rounded-lg bg-amber-500 px-2.5 py-1.5 text-slate-950 hover:bg-amber-400">
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* Left: Compact Action & Chat Toggles */}
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={() => setOpenMenu((m) => (m === 'actions' ? 'none' : 'actions'))}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
            openMenu === 'actions'
              ? 'border-amber-500 bg-amber-500 text-slate-950'
              : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-slate-500'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>{ACTION_META[avatarAction].emoji} {ACTION_META[avatarAction].label}</span>
          <ChevronUp className="h-3.5 w-3.5 opacity-70" />
        </button>

        <button
          type="button"
          onClick={() => setOpenMenu((m) => (m === 'chat' ? 'none' : 'chat'))}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
            openMenu === 'chat'
              ? 'border-sky-500 bg-sky-500 text-slate-950'
              : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-slate-500'
          }`}
        >
          <MessageSquare className="h-3.5 w-3.5" />
          <span>Chat ({chatMessages.length})</span>
        </button>
      </div>

      {/* Center: 3 Context-Aware Stations for the Current Room */}
      <div className="flex items-center gap-1.5 overflow-x-auto">
        <span className="hidden font-mono text-[11px] font-bold uppercase text-slate-400 md:inline">
          {activeZone === 'quant' ? 'Trạm Quant:' : 'Trạm AI:'}
        </span>
        {currentRoomStations.map((st) => {
          const active = activeDrawer === st.id;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => goAndOpenStation(st.id)}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                active
                  ? activeZone === 'quant'
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-sky-500 text-slate-950'
                  : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
            >
              {st.name}
            </button>
          );
        })}
      </div>

      {/* Right: Clean Room Indicator & Controls Hint */}
      <div className="hidden shrink-0 items-center gap-2 font-mono text-[11px] text-slate-400 xl:flex">
        <span className="inline-flex items-center gap-1 text-slate-300">
          <Users className="h-3.5 w-3.5 text-emerald-400" />
          {5 + remotePlayers.length} online
        </span>
        <span>·</span>
        <span>Click sàn / WASD</span>
      </div>
    </footer>
  );
};
