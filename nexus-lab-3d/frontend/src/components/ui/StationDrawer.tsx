import React from 'react';
import { X } from 'lucide-react';
import { LAB_STATIONS } from '../../types/lab';
import { useLabStore } from '../../store/useLabStore';
import { LibraryPanel } from '../stations/LibraryPanel';
import { DrivePanel } from '../stations/DrivePanel';
import { DataCenterPanel } from '../stations/DataCenterPanel';
import { QuantAiPanel } from '../stations/QuantAiPanel';
import { DevPanel } from '../stations/DevPanel';
import { MeetPanel } from '../stations/MeetPanel';

interface StationDrawerProps {
  onBroadcastSymbol: (tvSymbol: string) => void;
  onStartScreenShare: () => void;
  onStopScreenShare: () => void;
}

export const StationDrawer: React.FC<StationDrawerProps> = ({
  onBroadcastSymbol,
  onStartScreenShare,
  onStopScreenShare,
}) => {
  const activeDrawer = useLabStore((s) => s.activeDrawer);
  const openDrawer = useLabStore((s) => s.openDrawer);

  if (!activeDrawer) return null;
  const station = LAB_STATIONS.find((s) => s.id === activeDrawer);
  if (!station) return null;

  const renderPanel = () => {
    switch (station.id) {
      case 'library':
        return <LibraryPanel />;
      case 'drive':
        return <DrivePanel />;
      case 'datacenter':
        return <DataCenterPanel onBroadcastSymbol={onBroadcastSymbol} />;
      case 'quant':
        return <QuantAiPanel />;
      case 'dev':
        return <DevPanel />;
      case 'meet':
        return (
          <MeetPanel
            onBroadcastSymbol={onBroadcastSymbol}
            onStartScreenShare={onStartScreenShare}
            onStopScreenShare={onStopScreenShare}
          />
        );
    }
  };

  return (
    <aside className="fixed bottom-4 right-4 top-20 z-30 flex w-full max-w-[490px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white/95 shadow-2xl backdrop-blur-md">
      <div
        className="flex items-start justify-between border-b border-slate-200 px-5 py-4"
        style={{ borderTop: `4px solid ${station.color}` }}
      >
        <div>
          <div className="flex items-center gap-2">
            <span
              className="rounded-md px-2 py-0.5 font-mono text-[11px] font-bold text-white"
              style={{ backgroundColor: station.color }}
            >
              {station.zone === 'quant' ? 'PHÒNG QUANT' : 'PHÒNG AI RESEARCH'}
            </span>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-700">
              {station.shortLabel}
            </span>
          </div>
          <h2 className="mt-1.5 text-lg font-extrabold text-slate-900">{station.name}</h2>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{station.subtitle}</p>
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

      <div className="flex-1 overflow-y-auto p-5">{renderPanel()}</div>

      <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-5 py-2.5 text-xs text-slate-500">
        <span>Phím tắt: [Esc] đóng • Click sàn để đi sang phòng kế bên</span>
        <button
          type="button"
          onClick={() => openDrawer(null)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1 font-semibold text-slate-700 hover:bg-slate-100"
        >
          Đóng
        </button>
      </div>
    </aside>
  );
};
