import React, { useEffect, useRef, useState } from 'react';
import {
  ExternalLink,
  Maximize2,
  Minimize2,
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
  const [expanded, setExpanded] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && screenStream) {
      videoRef.current.srcObject = screenStream;
      videoRef.current.play().catch(() => {});
    }
  }, [screenStream, screenStageOpen]);

  if (!chartStageOpen && !screenStageOpen) return null;

  const showingScreen = screenStageOpen && Boolean(screenStream);

  // Official TradingView Advanced Chart Widget Embed URL (sanctioned embed endpoint)
  const tvEmbedUrl = `https://s3.tradingview.com/widgetembed/?symbol=${encodeURIComponent(
    activeTvSymbol
  )}&interval=${interval}&hidesidetoolbar=0&symboledit=1&saveimage=1&toolbarbg=0a0e17&theme=dark&style=1&timezone=Asia%2FHo_Chi_Minh&locale=vi_VN`;

  const activeCfg = PRIORITY_SYMBOLS.find((s) => s.tvSymbol === activeTvSymbol);

  const handlePickSymbol = (tvSym: string) => {
    selectTvSymbol(tvSym, true);
    onBroadcastSymbol(tvSym);
  };

  return (
    <div
      className={`fixed z-40 flex flex-col overflow-hidden rounded-2xl border border-amber-500/40 bg-[#090D16]/98 text-white shadow-2xl backdrop-blur-md transition-all ${
        expanded
          ? 'inset-4'
          : 'bottom-20 left-1/2 top-20 w-[min(960px,calc(100vw-32px))] -translate-x-1/2'
      }`}
    >
      {/* Top Broadcast Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-[#0D1322] px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/20 px-2.5 py-0.5 font-mono text-[11px] font-bold text-rose-400">
            <Radio className="h-3.5 w-3.5 animate-pulse" />
            CHIẾU TRỰC TIẾP • PHÒNG {roomCode}
          </span>
          <div className="flex rounded-lg bg-slate-900 p-0.5 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setChartStageOpen(true);
                setScreenStageOpen(false);
              }}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 ${
                !showingScreen ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
              }`}
            >
              <TrendingUp className="h-3.5 w-3.5" />
              TradingView Live
            </button>
            <button
              type="button"
              onClick={() => {
                if (screenStream) {
                  setScreenStageOpen(true);
                } else {
                  onStartScreenShare();
                }
              }}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 ${
                showingScreen ? 'bg-teal-500 text-slate-950' : 'text-slate-300 hover:text-white'
              }`}
            >
              <MonitorUp className="h-3.5 w-3.5" />
              {screenStream ? `Share Màn Hình (${screenSharerName || 'Live'})` : 'Share Màn Hình (Discord)'}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {screenStream && (
            <button
              type="button"
              onClick={onStopScreenShare}
              className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-rose-500"
            >
              <StopCircle className="h-3.5 w-3.5" />
              Dừng Share
            </button>
          )}
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:text-white"
            title={expanded ? 'Thu nhỏ' : 'Toàn màn hình'}
          >
            {expanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => {
              setChartStageOpen(false);
              setScreenStageOpen(false);
            }}
            className="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:text-white"
            title="Đóng màn hình chiếu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Priority Symbol Selector Strip when showing TradingView */}
      {!showingScreen && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-[#0A0E17] px-4 py-2 font-mono text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            {PRIORITY_SYMBOLS.map((sym) => {
              const active = sym.tvSymbol === activeTvSymbol;
              return (
                <button
                  key={sym.id}
                  type="button"
                  onClick={() => handlePickSymbol(sym.tvSymbol)}
                  className={`rounded-lg px-2.5 py-1 font-bold transition ${
                    active
                      ? 'bg-amber-500 text-slate-950'
                      : sym.priority
                      ? 'border border-amber-500/40 bg-amber-500/10 text-amber-300 hover:bg-amber-500/25'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {sym.priority ? '★ ' : ''}
                  {sym.shortName}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5">
            {(['5', '15', '60', '240', 'D'] as const).map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => setInterval(tf)}
                className={`rounded px-2 py-0.5 text-[11px] font-bold ${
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
              className="ml-1 inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2 py-0.5 text-[11px] text-sky-300 hover:bg-slate-700"
            >
              TradingView.com
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      )}

      {/* Main Live Stage Content */}
      <div className="relative flex-1 bg-black">
        {showingScreen ? (
          <div className="flex h-full w-full flex-col items-center justify-center">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="h-full w-full object-contain"
            />
          </div>
        ) : (
          <iframe
            key={`${activeTvSymbol}-${interval}`}
            src={tvEmbedUrl}
            title={`TradingView Live Chart — ${activeCfg?.label || activeTvSymbol}`}
            className="h-full w-full border-0"
            allowFullScreen
          />
        )}
      </div>
    </div>
  );
};
