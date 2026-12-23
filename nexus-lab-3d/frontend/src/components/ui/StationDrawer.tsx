import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FolderGit2,
  FlaskConical,
  ShieldCheck,
  Terminal,
  X,
} from 'lucide-react';
import { LAB_STATIONS } from '../../types/lab';
import { useLabStore } from '../../store/useLabStore';
import { IS_PUBLIC_HTTPS } from '../../services/api';

export const StationDrawer: React.FC = () => {
  const activeDrawer = useLabStore((s) => s.activeDrawer);
  const openDrawer = useLabStore((s) => s.openDrawer);
  const health = useLabStore((s) => s.health);
  const backendOnline = useLabStore((s) => s.backendOnline);

  if (!activeDrawer) return null;

  const station = LAB_STATIONS.find((s) => s.id === activeDrawer);
  if (!station) return null;

  const integration = health?.integrations.find((item) => item.key === station.integrationKey);

  return (
    <aside className="fixed bottom-4 right-4 top-20 z-30 flex w-full max-w-md flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white/95 shadow-2xl backdrop-blur-md">
      {/* Header */}
      <div
        className="flex items-start justify-between border-b border-slate-200 p-5"
        style={{ borderTop: `4px solid ${station.color}` }}
      >
        <div>
          <div className="flex items-center gap-2">
            <span
              className="rounded-md px-2 py-0.5 font-mono text-[11px] font-bold text-white"
              style={{ backgroundColor: station.color }}
            >
              {station.shortLabel}
            </span>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-600">
              {station.phaseTarget}
            </span>
          </div>
          <h2 className="mt-2 text-lg font-extrabold text-slate-900">{station.name}</h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">{station.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => openDrawer(null)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          title="Đóng (Esc)"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 space-y-4 overflow-y-auto p-5">
        {/* Real Integration Status Card */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Trạng thái kết nối thực tế (/health)
            </span>
            {!backendOnline ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                <AlertCircle className="h-3.5 w-3.5" />
                {IS_PUBLIC_HTTPS ? 'Chưa kết nối (Online DEMO)' : 'Backend ngoại tuyến'}
              </span>
            ) : integration?.connected ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Đã kết nối
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                <AlertCircle className="h-3.5 w-3.5" />
                Chưa kết nối
              </span>
            )}
          </div>

          {integration ? (
            <div className="mt-2.5 space-y-2 text-xs">
              <p className="font-semibold text-slate-800">{integration.label}</p>
              <p className="text-slate-600">{integration.detail}</p>
              {!integration.connected && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-2.5">
                  <div className="font-bold text-amber-900">Hướng dẫn cấu hình 1 dòng (.env):</div>
                  <code className="mt-1 block break-all font-mono text-[11px] text-amber-950">
                    {integration.env_hint}
                  </code>
                </div>
              )}
            </div>
          ) : (
            <div className="mt-2 space-y-2 text-xs">
              <p className="text-slate-700">
                {IS_PUBLIC_HTTPS
                  ? 'Bạn đang truy cập bản công khai trên GitHub Pages (chỉ chạy Frontend 3D). Để kết nối API thật & SQLite nội bộ:'
                  : 'Hãy khởi chạy FastAPI backend tại cổng 8000 (xem README_VI.md) để kiểm tra trạng thái thật.'}
              </p>
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-2.5">
                <div className="font-bold text-amber-900">Hướng dẫn cấu hình 1 dòng (.env):</div>
                <code className="mt-1 block break-all font-mono text-[11px] text-amber-950">
                  {IS_PUBLIC_HTTPS
                    ? 'VITE_API_BASE_URL=https://<backend-cua-ban> (hoặc chạy cục bộ cổng 8000)'
                    : 'cd nexus-lab-3d/backend; .\\.venv\\Scripts\\python.exe -m uvicorn app.main:app --port 8000'}
                </code>
              </div>
            </div>
          )}
        </div>

        {/* Compliance & No-Fake Policy Notice */}
        <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4 text-xs text-sky-950">
          <div className="flex items-center gap-2 font-bold text-[#0F4C81]">
            <ShieldCheck className="h-4 w-4" />
            Nguyên tắc Kiến trúc Phase 1 &amp; Luật 91/2025/QH15
          </div>
          <p className="mt-1.5 leading-relaxed text-slate-700">
            Không sử dụng iframe giả hay số liệu bịa đặt. Các kết nối API thật &amp; sandbox{' '}
            <span className="rounded bg-white px-1.5 py-0.5 font-mono font-bold text-slate-800">
              [DEMO]
            </span>{' '}
            của trạm này sẽ được kích hoạt đầy đủ theo lộ trình ở <strong>{station.phaseTarget}</strong>.
          </p>
        </div>

        {/* Planned Capabilities */}
        <div>
          <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
            <FlaskConical className="h-3.5 w-3.5" />
            Chức năng trạm theo thiết kế
          </div>
          <ul className="space-y-2">
            {station.capabilities.map((cap, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-700"
              >
                <span
                  className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold text-white"
                  style={{ backgroundColor: station.color }}
                >
                  {idx + 1}
                </span>
                <span>{cap}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Quick Dev Deep-Link Preview on Dev Desk */}
        {station.id === 'dev' && (
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3.5 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-indigo-900">
              <FolderGit2 className="h-4 w-4" />
              Mở nhanh thư mục dự án cục bộ
            </div>
            <a
              href="vscode://file/D:/nghien-cuu-ck/nexus-lab-3d"
              className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 font-semibold text-white hover:bg-indigo-700"
            >
              <Terminal className="h-3.5 w-3.5" />
              Mở bằng VS Code (vscode://)
            </a>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-5 py-3 text-xs text-slate-500">
        <span>Phím tắt: [Esc] để đóng Drawer</span>
        <button
          type="button"
          onClick={() => openDrawer(null)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1 font-semibold text-slate-700 hover:bg-slate-100"
        >
          Đóng lại
        </button>
      </div>
    </aside>
  );
};
