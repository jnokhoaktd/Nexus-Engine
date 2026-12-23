import React, { useEffect, useState } from 'react';
import { ExternalLink, FolderGit2, GitCommit, RefreshCw, Terminal } from 'lucide-react';
import { useLabStore } from '../../store/useLabStore';

interface CommitInfo {
  sha: string;
  message: string;
  author: string;
  date: string;
  url: string;
}

export const DevPanel: React.FC = () => {
  const activityLogs = useLabStore((s) => s.activityLogs);
  const addActivityLog = useLabStore((s) => s.addActivityLog);

  const [owner] = useState('jnokhoaktd');
  const [repo] = useState('Nexus-Engine');
  const [commits, setCommits] = useState<CommitInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadGithubCommits = async () => {
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch(`https://api.github.com/repos/${owner}/${repo}/commits?per_page=6`);
      if (!resp.ok) throw new Error(`GitHub HTTP ${resp.status}`);
      const json = await resp.json();
      const mapped: CommitInfo[] = (json || []).map((c: any) => ({
        sha: String(c.sha).slice(0, 7),
        message: String(c.commit?.message || '').split('\n')[0],
        author: c.commit?.author?.name || owner,
        date: new Date(c.commit?.author?.date || Date.now()).toLocaleString('vi-VN'),
        url: c.html_url,
      }));
      setCommits(mapped);
      addActivityLog('Bàn Lập Trình', `Đồng bộ ${mapped.length} commit thật từ GitHub ${owner}/${repo}.`);
    } catch (err: any) {
      setError(`GitHub REST API: ${err?.message || 'Chưa tải được (giới hạn rate-limit công khai)'}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGithubCommits();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-4">
      {/* Quick VS Code & Repo Deep Links */}
      <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3.5 text-xs">
        <div className="flex items-center justify-between font-bold text-indigo-950">
          <span className="inline-flex items-center gap-1.5">
            <FolderGit2 className="h-4 w-4 text-indigo-600" />
            {owner}/{repo} (GitHub REST API LIVE)
          </span>
          <button
            type="button"
            onClick={loadGithubCommits}
            disabled={loading}
            className="inline-flex items-center gap-1 rounded-lg bg-white px-2 py-1 text-[11px] font-bold text-indigo-700 shadow-sm hover:bg-indigo-100"
          >
            <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} />
            Làm mới
          </button>
        </div>

        <div className="mt-2.5 flex flex-wrap gap-2">
          <a
            href="vscode://file/D:/nghien-cuu-ck/nexus-lab-3d"
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 font-bold text-white hover:bg-indigo-700"
          >
            <Terminal className="h-3.5 w-3.5" />
            Mở VS Code
          </a>
          <a
            href={`https://github.com/${owner}/${repo}/tree/main/nexus-lab-3d`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 font-bold text-white hover:bg-emerald-700"
          >
            Mã nguồn mở (Xây chung UI)
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a
            href={`https://github.com/${owner}/${repo}/pulls`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-300 bg-white px-3 py-1.5 font-bold text-indigo-800 hover:bg-indigo-50"
          >
            Gửi Pull Request
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Open-Source Community Invitation Card */}
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-950">
        <div className="font-extrabold text-emerald-900">
          🌍 Dự án Mã nguồn mở — Mời cộng đồng cùng xây dựng AI &amp; Quant Lab 3D
        </div>
        <p className="mt-1 leading-relaxed text-emerald-900/90">
          Mọi người đều có thể fork repo, tự thiết kế thêm trạm AI mới, nội thất 3D, chỉ báo Backtest hoặc skin giao diện trong <code>nexus-lab-3d/frontend/src/components/</code> rồi gửi PR (xem <code>CONTRIBUTING.md</code>).
        </p>
      </div>

      {/* Real Commits List */}
      <div className="space-y-2">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Lịch sử Commit mới nhất (API thật)
        </div>
        {error && <div className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800">{error}</div>}
        <div className="space-y-1.5">
          {commits.map((c) => (
            <a
              key={c.sha}
              href={c.url}
              target="_blank"
              rel="noreferrer"
              className="block rounded-xl border border-slate-200 bg-white p-2.5 text-xs transition hover:border-indigo-400"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 font-mono font-bold text-indigo-700">
                  <GitCommit className="h-3.5 w-3.5" />
                  {c.sha}
                </span>
                <span className="text-[10px] text-slate-400">{c.date}</span>
              </div>
              <p className="mt-1 font-semibold text-slate-800">{c.message}</p>
            </a>
          ))}
        </div>
      </div>

      {/* Live Execution Log */}
      <div className="space-y-1.5">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Nhật ký thực thi Phòng Lab
        </div>
        <div className="max-h-44 space-y-1 overflow-y-auto rounded-xl bg-slate-900 p-3 font-mono text-[11px] text-emerald-300">
          {activityLogs.map((log) => (
            <div key={log.id}>
              <span className="text-slate-400">[{log.time}]</span>{' '}
              <span className="text-sky-300">[{log.station}]</span> {log.text}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
