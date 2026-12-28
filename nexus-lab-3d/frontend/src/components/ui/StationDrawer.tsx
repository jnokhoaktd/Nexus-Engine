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
    <aside className="flex h-full w-[440px] max-w-[92vw] shrink-0 flex-col border-l border-slate-200 bg-white shadow-xl">
      <div
        className="flex items-start justify-between border-b border-slate-200 px-4 py-3.5"
        style={{ borderTop: `3px solid ${station.color}` }}
      >
        <div className="min-w-0 pr-2">
          <div className="flex items-center gap-1.5">
            <span
              className="rounded px-1.5 py-0.5 font-mono text-[10px] font-bold text-white"
              style={{ backgroundColor: station.color }}
            >
              {station.zone === 'quant' ? 'QUANT ROOM' : 'AI LAB'}
            </span>
            <span className="font-mono text-[10px] font-semibold text-slate-500">
              {station.shortLabel}
            </span>
          </div>
          <h2 className="mt-1 truncate text-base font-extrabold text-slate-900">{station.name}</h2>
          <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-slate-500">{station.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => openDrawer(null)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          title="Đóng (Esc)"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">{renderPanel()}</div>
    </aside>
  );
};
