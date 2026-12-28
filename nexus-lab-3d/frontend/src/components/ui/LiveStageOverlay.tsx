import React, { useEffect, useRef, useState } from 'react';
import {
  ExternalLink,
  MonitorUp,
  Radio,
  StopCircle,
  TrendingUp,
  X,
} from 'lucide-react';
import { PRIORITY_SYMBOLS } from '../../types/lab';
import { useLabStore } from '../../store/useLabStore';

interface LiveStageOverlayProps {
  onBroadcastSymbol: (tvSymbol: string) => void;
  onStartScreenShare: () => void;
  onStopScreenShare: () => void;
}

export const LiveStageOverlay: React.FC<LiveStageOverlayProps> = ({
  onBroadcastSymbol,
  onStartScreenShare,
  onStopScreenShare,
}) => {
  const activeTvSymbol = useLabStore((s) => s.activeTvSymbol);
  const chartStageOpen = useLabStore((s) => s.chartStageOpen);
  const setChartStageOpen = useLabStore((s) => s.setChartStageOpen);
  const selectTvSymbol = useLabStore((s) => s.selectTvSymbol);

  const screenStream = useLabStore((s) => s.screenStream);
  const screenStageOpen = useLabStore((s) => s.screenStageOpen);
  const screenSharerName = useLabStore((s) => s.screenSharerName);
  const setScreenStageOpen = useLabStore((s) => s.setScreenStageOpen);
  const roomCode = useLabStore((s) => s.roomCode);

  const [interval, setInterval] = useState<'5' | '15' | '60' | '240' | 'D'>('15');
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && screenStream) {
      videoRef.current.srcObject = screenStream;
      videoRef.current.play().catch(() => {});
    }
  }, [screenStream, screenStageOpen]);

  if (!chartStageOpen && !screenStageOpen) return null;

  const showingScreen = screenStageOpen && Boolean(screenStream);
  const tvEmbedUrl = `https://s3.tradingview.com/widgetembed/?symbol=${encodeURIComponent(
    activeTvSymbol
  )}&interval=${interval}&hidesidetoolbar=0&symboledit=1&saveimage=1&toolbarbg=0a0e17&theme=dark&style=1&timezone=Asia%2FHo_Chi_Minh&locale=vi_VN`;

  const activeCfg = PRIORITY_SYMBOLS.find((s) => s.tvSymbol === activeTvSymbol);

  const handlePickSymbol = (tvSym: string) => {
    selectTvSymbol(tvSym, true);
    onBroadcastSymbol(tvSym);
  };

  return (
    <div className="absolute inset-3 z-20 flex flex-col overflow-hidden rounded-xl border border-slate-700 bg-[#090D16] text-white shadow-2xl">
      {/* Clean Single-Row Stage Header */}
      <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-slate-800 bg-[#0D1322] px-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded bg-rose-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-rose-400">
            <Radio className="h-3 w-3 animate-pulse" />
            LIVE · {roomCode}
          </span>
          <div className="flex rounded-lg bg-slate-900 p-0.5 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => {
                setChartStageOpen(true);
              }}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 ${
                !showingScreen ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
              }`}
            >
              <TrendingUp className="h-3.5 w-3.5" />
              TradingView
            </button>
            <button
              type="button"
              onClick={() => {
                if (screenStream) setScreenStageOpen(true);
                else onStartScreenShare();
              }}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 ${
                showingScreen ? 'bg-teal-500 text-slate-950' : 'text-slate-300 hover:text-white'
              }`}
            >
              <MonitorUp className="h-3.5 w-3.5" />
              {screenStream ? `Screen (${screenSharerName || 'Live'})` : 'Share Màn Hình'}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {screenStream && (
            <button
              type="button"
              onClick={onStopScreenShare}
              className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2 py-1 text-[11px] font-bold text-white hover:bg-rose-500"
            >
              <StopCircle className="h-3.5 w-3.5" />
              Dừng Share
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setChartStageOpen(false);
              setScreenStageOpen(false);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-slate-200 hover:bg-slate-700"
          >
            <X className="h-3.5 w-3.5" />
            Quay lại 3D
          </button>
        </div>
      </div>

      {/* Symbol & Timeframe Bar */}
      {!showingScreen && (
        <div className="flex h-10 shrink-0 items-center justify-between gap-2 overflow-x-auto border-b border-slate-800 bg-[#0A0E17] px-3 font-mono text-[11px]">
          <div className="flex items-center gap-1">
            {PRIORITY_SYMBOLS.map((sym) => {
              const active = sym.tvSymbol === activeTvSymbol;
              return (
                <button
                  key={sym.id}
                  type="button"
                  onClick={() => handlePickSymbol(sym.tvSymbol)}
                  className={`whitespace-nowrap rounded-md px-2 py-1 font-bold transition ${
                    active
                      ? 'bg-amber-500 text-slate-950'
                      : sym.priority
                      ? 'bg-amber-500/15 text-amber-300 hover:bg-amber-500/30'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {sym.shortName}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1">
            {(['5', '15', '60', '240', 'D'] as const).map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => setInterval(tf)}
                className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                  interval === tf ? 'bg-sky-500 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {tf === 'D' ? '1D' : tf === '240' ? '4H' : tf === '60' ? '1H' : `${tf}m`}
              </button>
            ))}
            <a
              href={`https://www.tradingview.com/chart/?symbol=${encodeURIComponent(activeTvSymbol)}`}
              target="_blank"
              rel="noreferrer"
              className="ml-1 inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2 py-0.5 text-[10px] text-sky-300 hover:bg-slate-700"
            >
              Mở gốc
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      )}

      <div className="relative flex-1 bg-black">
        {showingScreen ? (
          <video ref={videoRef} autoPlay playsInline muted className="h-full w-full object-contain" />
        ) : (
          <iframe
            key={`${activeTvSymbol}-${interval}`}
            src={tvEmbedUrl}
            title={`TradingView Live — ${activeCfg?.label || activeTvSymbol}`}
            className="h-full w-full border-0"
            allowFullScreen
          />
        )}
      </div>
    </div>
  );
};
