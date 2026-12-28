import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  MonitorUp,
  StopCircle,
  TrendingUp,
  UserCheck,
  UserPlus,
  Video,
} from 'lucide-react';
import { useLabStore } from '../../store/useLabStore';
import { PRIORITY_SYMBOLS, RoomZone, UserRole } from '../../types/lab';

interface FriendItem {
  id: string;
  name: string;
  role: UserRole;
  status: 'accepted' | 'pending';
}

interface MeetPanelProps {
  onBroadcastSymbol?: (tvSymbol: string) => void;
  onStartScreenShare?: () => void;
  onStopScreenShare?: () => void;
}

const DEFAULT_FRIENDS: FriendItem[] = [
  { id: 'f-1', name: 'Alex (AI Signal Researcher)', role: 'AI Engineer', status: 'accepted' },
  { id: 'f-2', name: 'Maya (Backtest & Risk Lead)', role: 'Quant Researcher', status: 'accepted' },
  { id: 'f-3', name: 'Minh (Open-Source UI Builder)', role: 'Open-Source Contributor', status: 'accepted' },
  { id: 'f-4', name: 'Leo (Multi-Asset Trader)', role: 'Portfolio Manager', status: 'pending' },
];

export const MeetPanel: React.FC<MeetPanelProps> = ({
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
  const setIdentity = useLabStore((s) => s.setIdentity);
  const setRoomCode = useLabStore((s) => s.setRoomCode);
  const selectTvSymbol = useLabStore((s) => s.selectTvSymbol);
  const setScreenStageOpen = useLabStore((s) => s.setScreenStageOpen);
  const addActivityLog = useLabStore((s) => s.addActivityLog);

  const [nameInput, setNameInput] = useState(displayName);
  const [roleInput, setRoleInput] = useState<UserRole>(role);
  const [inviteZone, setInviteZone] = useState<RoomZone>(activeZone);
  const [meetLink, setMeetLink] = useState(
    () => localStorage.getItem('nexus_quant_meet_url') || 'https://meet.google.com/new'
  );
  const [whiteboard, setWhiteboard] = useState(
    () =>
      localStorage.getItem('nexus_quant_whiteboard') ||
      '- Phòng Quant: Theo dõi trực tiếp NASDAQ 100, XAU/USD và BTC/USDT trên màn hình chung.\n- Phòng AI: Cùng cộng đồng mã nguồn mở xây thêm module nghiên cứu AI & giao diện 3D.'
  );
  const [friends, setFriends] = useState<FriendItem[]>(() => {
    try {
      const raw = localStorage.getItem('nexus_quant_friends_v3');
      return raw ? (JSON.parse(raw) as FriendItem[]) : DEFAULT_FRIENDS;
    } catch {
      return DEFAULT_FRIENDS;
    }
  });
  const [newFriendName, setNewFriendName] = useState('');
  const [copiedInvite, setCopiedInvite] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('nexus_quant_friends_v3', JSON.stringify(friends));
      localStorage.setItem('nexus_quant_meet_url', meetLink);
      localStorage.setItem('nexus_quant_whiteboard', whiteboard);
    } catch {
      // ignore
    }
  }, [friends, meetLink, whiteboard]);

  const inviteUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(
          roomCode
        )}&zone=${inviteZone}&symbol=${encodeURIComponent(activeTvSymbol)}`
      : `?room=${roomCode}&zone=${inviteZone}`;

  const copyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopiedInvite(true);
      setTimeout(() => setCopiedInvite(false), 1800);
      addActivityLog(
        'Phòng Họp',
        `Đã sao chép link mời bạn bè vào ${inviteZone === 'quant' ? 'Phòng Quant' : 'Phòng AI Research'} (${roomCode}).`
      );
    } catch {
      // ignore
    }
  };

  const applyIdentity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    setIdentity(nameInput.trim(), roleInput);
    addActivityLog('Phòng Họp', `Cập nhật nhân vật 3D: ${nameInput.trim()} (${roleInput}).`);
  };

  const addFriend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFriendName.trim()) return;
    setFriends((prev) => [
      { id: `f-${Date.now()}`, name: newFriendName.trim(), role: 'Open-Source Contributor', status: 'pending' },
      ...prev,
    ]);
    setNewFriendName('');
    addActivityLog('Phòng Họp', `Đã gửi lời mời kết bạn tới ${newFriendName.trim()}.`);
  };

  const acceptFriend = (id: string) => {
    setFriends((prev) => prev.map((f) => (f.id === id ? { ...f, status: 'accepted' } : f)));
  };

  const downloadMinutes = () => {
    const content = `# BIÊN BẢN HỌP QUANT & AI LAB (${roomCode})\n- Thành viên: ${displayName} (${role})\n- Chart đang chiếu: ${activeTvSymbol}\n- Link Google Meet: ${meetLink}\n\n## Ghi chú chung:\n${whiteboard}\n`;
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Meeting_Notes_${roomCode}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4 text-xs">
      {/* Discord-Style Live Screen Share & Shared Chart Stage */}
      <div className="space-y-2.5 rounded-xl border border-teal-300 bg-[#0A1320] p-3.5 text-white">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 font-extrabold text-teal-300">
            <MonitorUp className="h-4 w-4" />
            SHARE MÀN HÌNH KIỂU DISCORD &amp; CHIẾU CHART CHUNG
          </span>
          {screenStream && (
            <span className="rounded-full bg-rose-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-rose-400">
              ● ĐANG CHIẾU 3D
            </span>
          )}
        </div>
        <p className="text-[11px] text-slate-300">
          Chia sẻ màn hình máy tính trực tiếp lên tường 3D cho cả phòng họp cùng xem, hoặc chiếu nhanh chart TradingView:
        </p>
        <div className="flex flex-wrap gap-2">
          {!screenStream ? (
            <button
              type="button"
              onClick={onStartScreenShare}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-500 px-3 py-2 font-extrabold text-slate-950 hover:bg-teal-400"
            >
              <MonitorUp className="h-4 w-4" />
              Bắt đầu Share Màn Hình
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setScreenStageOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-3 py-2 font-extrabold text-slate-950 hover:bg-sky-400"
              >
                Phóng to màn hình đang share
              </button>
              <button
                type="button"
                onClick={onStopScreenShare}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3 py-2 font-bold text-white hover:bg-rose-500"
              >
                <StopCircle className="h-4 w-4" />
                Dừng Share
              </button>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-800 pt-2">
          <span className="inline-flex items-center gap-1 font-mono text-[10px] text-amber-400">
            <TrendingUp className="h-3.5 w-3.5" />
            Chiếu nhanh Chart:
          </span>
          {PRIORITY_SYMBOLS.slice(0, 3).map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                selectTvSymbol(s.tvSymbol, true);
                onBroadcastSymbol?.(s.tvSymbol);
              }}
              className="rounded-lg border border-amber-500/40 bg-amber-500/15 px-2 py-1 font-mono text-[10px] font-bold text-amber-300 hover:bg-amber-500/30"
            >
              ★ {s.shortName}
            </button>
          ))}
        </div>
      </div>

      {/* Invite Real Friends to EITHER Room */}
      <form onSubmit={applyIdentity} className="space-y-2 rounded-xl border border-teal-200 bg-teal-50/60 p-3.5">
        <div className="font-bold text-teal-950">Mời bạn bè thực tế vào bất kỳ gian phòng nào</div>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Tên hiển thị"
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
          />
          <select
            value={roleInput}
            onChange={(e) => setRoleInput(e.target.value as UserRole)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold"
          >
            <option value="Quant Researcher">Quant Researcher</option>
            <option value="AI Engineer">AI Engineer</option>
            <option value="Portfolio Manager">Portfolio Manager</option>
            <option value="Trader">Trader</option>
            <option value="Open-Source Contributor">Open-Source Contributor</option>
          </select>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="text"
            value={roomCode}
            onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono font-bold"
            placeholder="Mã phòng"
          />
          <select
            value={inviteZone}
            onChange={(e) => setInviteZone(e.target.value as RoomZone)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold"
          >
            <option value="quant">Vào thẳng: Phòng Quant Trading</option>
            <option value="ai">Vào thẳng: Phòng AI Research</option>
          </select>
        </div>
        <div className="flex gap-2">
          <button type="submit" className="rounded-lg bg-teal-700 px-3 py-1.5 font-bold text-white hover:bg-teal-800">
            Lưu hồ sơ
          </button>
          <button
            type="button"
            onClick={copyInvite}
            className="ml-auto inline-flex items-center gap-1 rounded-lg border border-teal-300 bg-white px-3 py-1.5 font-bold text-teal-800 hover:bg-teal-50"
          >
            {copiedInvite ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedInvite ? 'Đã copy link mời!' : 'Copy link mời bạn bè'}
          </button>
        </div>
      </form>

      {/* Google Meet */}
      <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3.5">
        <div className="flex items-center gap-1.5 font-bold text-slate-900">
          <Video className="h-4 w-4 text-teal-600" />
          Voice / Video Call (Google Meet)
        </div>
        <div className="flex gap-2">
          <input
            type="url"
            value={meetLink}
            onChange={(e) => setMeetLink(e.target.value)}
            className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono text-[11px]"
          />
          <a
            href={meetLink}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-3 py-1.5 font-bold text-white hover:bg-teal-700"
          >
            Vào Meet
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Friends List */}
      <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3.5">
        <div className="font-bold text-slate-900">Bạn bè Online trong cả 2 phòng</div>
        <form onSubmit={addFriend} className="flex gap-1.5">
          <input
            type="text"
            value={newFriendName}
            onChange={(e) => setNewFriendName(e.target.value)}
            placeholder="Nhập tên / GitHub handle bạn bè..."
            className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5"
          />
          <button type="submit" className="inline-flex items-center gap-1 rounded-lg bg-[#0F4C81] px-2.5 py-1.5 font-bold text-white">
            <UserPlus className="h-3.5 w-3.5" />
            Kết bạn
          </button>
        </form>
        <div className="space-y-1.5">
          {friends.map((f) => (
            <div key={f.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-2">
              <div>
                <div className="font-bold text-slate-800">{f.name}</div>
                <div className="text-[10px] text-slate-500">{f.role}</div>
              </div>
              {f.status === 'accepted' ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                  <UserCheck className="h-3 w-3" />
                  Đang online
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => acceptFriend(f.id)}
                  className="rounded-lg bg-sky-600 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-sky-700"
                >
                  Chấp nhận
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Whiteboard */}
      <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3.5">
        <div className="flex items-center justify-between">
          <span className="font-bold text-slate-900">Bảng trắng &amp; Biên bản chung</span>
          <button
            type="button"
            onClick={downloadMinutes}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-slate-900"
          >
            <Download className="h-3 w-3" />
            Xuất .MD
          </button>
        </div>
        <textarea
          rows={4}
          value={whiteboard}
          onChange={(e) => setWhiteboard(e.target.value)}
          className="w-full rounded-lg border border-slate-200 p-2.5 font-mono text-[11px] leading-relaxed"
        />
      </div>
    </div>
  );
};
