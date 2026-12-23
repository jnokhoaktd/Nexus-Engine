import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, ExternalLink, UserCheck, UserPlus, Video } from 'lucide-react';
import { useLabStore } from '../../store/useLabStore';
import { UserRole } from '../../types/lab';

interface FriendItem {
  id: string;
  name: string;
  role: UserRole;
  status: 'accepted' | 'pending';
}

const DEFAULT_FRIENDS: FriendItem[] = [
  { id: 'f-1', name: 'Alex (AI Signal Researcher)', role: 'AI Engineer', status: 'accepted' },
  { id: 'f-2', name: 'Maya (Backtest & Risk Lead)', role: 'Quant Researcher', status: 'accepted' },
  { id: 'f-3', name: 'Leo (Multi-Asset Trader)', role: 'Portfolio Manager', status: 'pending' },
];

export const MeetPanel: React.FC = () => {
  const displayName = useLabStore((s) => s.displayName);
  const role = useLabStore((s) => s.role);
  const roomCode = useLabStore((s) => s.roomCode);
  const setIdentity = useLabStore((s) => s.setIdentity);
  const setRoomCode = useLabStore((s) => s.setRoomCode);
  const addActivityLog = useLabStore((s) => s.addActivityLog);

  const [nameInput, setNameInput] = useState(displayName);
  const [roleInput, setRoleInput] = useState<UserRole>(role);
  const [meetLink, setMeetLink] = useState(
    () => localStorage.getItem('nexus_quant_meet_url') || 'https://meet.google.com/new'
  );
  const [whiteboard, setWhiteboard] = useState(
    () =>
      localStorage.getItem('nexus_quant_whiteboard') ||
      '- Theo dõi biến động BTC/USDT và XAU/USD phiên Mỹ.\n- Đánh giá lại Sharpe Ratio và Max Drawdown của chiến lược Volatility Targeting AI.'
  );
  const [friends, setFriends] = useState<FriendItem[]>(() => {
    try {
      const raw = localStorage.getItem('nexus_quant_friends_v2');
      return raw ? (JSON.parse(raw) as FriendItem[]) : DEFAULT_FRIENDS;
    } catch {
      return DEFAULT_FRIENDS;
    }
  });
  const [newFriendName, setNewFriendName] = useState('');
  const [copiedInvite, setCopiedInvite] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('nexus_quant_friends_v2', JSON.stringify(friends));
      localStorage.setItem('nexus_quant_meet_url', meetLink);
      localStorage.setItem('nexus_quant_whiteboard', whiteboard);
    } catch {
      // ignore
    }
  }, [friends, meetLink, whiteboard]);

  const inviteUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(roomCode)}`
      : `?room=${roomCode}`;

  const copyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopiedInvite(true);
      setTimeout(() => setCopiedInvite(false), 1800);
      addActivityLog('Trading Lounge', `Đã sao chép link mời phòng ${roomCode}.`);
    } catch {
      // ignore
    }
  };

  const applyIdentity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    setIdentity(nameInput.trim(), roleInput);
    addActivityLog('Trading Lounge', `Cập nhật nhân vật 3D: ${nameInput.trim()} (${roleInput}).`);
  };

  const addFriend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFriendName.trim()) return;
    setFriends((prev) => [
      { id: `f-${Date.now()}`, name: newFriendName.trim(), role: 'Trader', status: 'pending' },
      ...prev,
    ]);
    setNewFriendName('');
    addActivityLog('Trading Lounge', `Đã gửi lời mời kết nối tới ${newFriendName.trim()}.`);
  };

  const acceptFriend = (id: string) => {
    setFriends((prev) => prev.map((f) => (f.id === id ? { ...f, status: 'accepted' } : f)));
  };

  const downloadMinutes = () => {
    const content = `# TRADING DESK NOTES (${roomCode})\n- Thành viên: ${displayName} (${role})\n- Link Google Meet: ${meetLink}\n\n## Nhận định & Kế hoạch giao dịch:\n${whiteboard}\n`;
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Trading_Desk_Notes_${roomCode}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4 text-xs">
      <form onSubmit={applyIdentity} className="space-y-2 rounded-xl border border-teal-200 bg-teal-50/60 p-3.5">
        <div className="font-bold text-teal-950">Hồ sơ nhân vật 3D &amp; Phòng Trading</div>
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
          </select>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={roomCode}
            onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
            className="w-36 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono font-bold"
          />
          <button type="submit" className="rounded-lg bg-teal-700 px-3 py-1.5 font-bold text-white hover:bg-teal-800">
            Lưu hồ sơ
          </button>
          <button
            type="button"
            onClick={copyInvite}
            className="ml-auto inline-flex items-center gap-1 rounded-lg border border-teal-300 bg-white px-2.5 py-1.5 font-bold text-teal-800 hover:bg-teal-50"
          >
            {copiedInvite ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedInvite ? 'Đã copy link' : 'Copy link mời'}
          </button>
        </div>
      </form>

      <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3.5">
        <div className="flex items-center gap-1.5 font-bold text-slate-900">
          <Video className="h-4 w-4 text-teal-600" />
          Họp nhóm trực tuyến Google Meet
        </div>
        <div className="flex gap-2">
          <input
            type="url"
            value={meetLink}
            onChange={(e) => setMeetLink(e.target.value)}
            placeholder="https://meet.google.com/xxx-xxxx-xxx"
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

      <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3.5">
        <div className="font-bold text-slate-900">Cộng sự Quant &amp; AI Lab</div>
        <form onSubmit={addFriend} className="flex gap-1.5">
          <input
            type="text"
            value={newFriendName}
            onChange={(e) => setNewFriendName(e.target.value)}
            placeholder="Nhập tên / handle cộng sự..."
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
                  Đang kết nối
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

      <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3.5">
        <div className="flex items-center justify-between">
          <span className="font-bold text-slate-900">Bảng trắng nhận định thị trường</span>
          <button
            type="button"
            onClick={downloadMinutes}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-slate-900"
          >
            <Download className="h-3 w-3" />
            Xuất Note .MD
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
