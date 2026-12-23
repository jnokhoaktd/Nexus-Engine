import React, { useEffect, useState } from 'react';
import { Download, FileCode2, Globe, Play, RefreshCw, ShieldAlert, TrendingUp, Upload } from 'lucide-react';
import { PRIORITY_SYMBOLS } from '../../types/lab';
import { useLabStore } from '../../store/useLabStore';

interface DataCenterPanelProps {
  onBroadcastSymbol?: (tvSymbol: string) => void;
}

interface TickerQuote {
  symbol: string;
  label: string;
  price: number;
  changePct: number;
  high: number;
  low: number;
  volumeM: number;
  live: boolean;
}

const FALLBACK_QUOTES: TickerQuote[] = [
  { symbol: 'BTCUSDT', label: 'BTC / USD', price: 96420.5, changePct: 2.41, high: 97150, low: 93800, volumeM: 2840, live: false },
  { symbol: 'ETHUSDT', label: 'ETH / USD', price: 3485.2, changePct: 1.85, high: 3540, low: 3390, volumeM: 1420, live: false },
  { symbol: 'PAXGUSDT', label: 'XAU / USD (Gold)', price: 2668.4, changePct: 0.74, high: 2682, low: 2645, volumeM: 185, live: false },
  { symbol: 'SOLUSDT', label: 'SOL / USD', price: 214.8, changePct: 4.12, high: 219.5, low: 204.2, volumeM: 890, live: false },
  { symbol: 'EURUSDT', label: 'EUR / USD', price: 1.0482, changePct: -0.22, high: 1.052, low: 1.044, volumeM: 120, live: false },
];

const GLOBAL_MACRO_DEMO = [
  { name: 'S&P 500', val: '6,042.10', chg: '+0.84%', up: true },
  { name: 'NASDAQ 100', val: '21,580.40', chg: '+1.28%', up: true },
  { name: 'NVDA', val: '142.65', chg: '+3.15%', up: true },
  { name: 'VIX', val: '13.82', chg: '-4.12%', up: false },
  { name: 'US 10Y', val: '4.38%', chg: '+0.04%', up: true },
  { name: 'DXY', val: '106.45', chg: '-0.18%', up: false },
];

interface DataRow {
  trade_id: string;
  account_pii: string;
  asset: string;
  price: number;
  volatility: number;
  alpha_signal: number;
}

const DEMO_ROWS: DataRow[] = [
  { trade_id: 'TR-9001', account_pii: 'desk_trader_01@quant.io', asset: 'BTCUSDT', price: 96420, volatility: 0.032, alpha_signal: 0.74 },
  { trade_id: 'TR-9002', account_pii: 'pm_desk_02@quant.io', asset: 'XAUUSD', price: 2668, volatility: 0.011, alpha_signal: 0.42 },
  { trade_id: 'TR-9003', account_pii: 'ai_agent_03@quant.io', asset: 'NVDA', price: 142.6, volatility: 0.028, alpha_signal: 0.81 },
  { trade_id: 'TR-9004', account_pii: 'risk_ops_04@quant.io', asset: 'EURUSD', price: 1.048, volatility: 0.006, alpha_signal: -0.25 },
  { trade_id: 'TR-9005', account_pii: 'quant_sys_05@quant.io', asset: 'ETHUSDT', price: 3485, volatility: 0.038, alpha_signal: 0.63 },
];

async function sha256Short(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return 'sha256_' + hashArray.map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 14);
}

export const DataCenterPanel: React.FC<DataCenterPanelProps> = ({ onBroadcastSymbol }) => {
  const addActivityLog = useLabStore((s) => s.addActivityLog);
  const activeTvSymbol = useLabStore((s) => s.activeTvSymbol);
  const selectTvSymbol = useLabStore((s) => s.selectTvSymbol);
  const [tab, setTab] = useState<'bloomberg' | 'worldbank' | 'clean'>('bloomberg');

  // Bloomberg Live Market State
  const [quotes, setQuotes] = useState<TickerQuote[]>(FALLBACK_QUOTES);
  const [selectedSymbol, setSelectedSymbol] = useState('BTCUSDT');
  const [bbLoading, setBbLoading] = useState(false);
  const [isLiveFeed, setIsLiveFeed] = useState(false);

  // World Bank Live API
  const [wbCountry, setWbCountry] = useState('USA');
  const [wbIndicator, setWbIndicator] = useState('NY.GDP.MKTP.KD.ZG');
  const [wbData, setWbData] = useState<{ year: string; value: number }[]>([]);
  const [wbLoading, setWbLoading] = useState(false);
  const [wbError, setWbError] = useState<string | null>(null);

  // Clean / SHA-256 / Stata
  const [rows, setRows] = useState<DataRow[]>(DEMO_ROWS);
  const [anonymized, setAnonymized] = useState(false);

  const fetchLiveMarket = async () => {
    setBbLoading(true);
    try {
      const symbols = ['BTCUSDT', 'ETHUSDT', 'PAXGUSDT', 'SOLUSDT', 'EURUSDT'];
      const labels: Record<string, string> = {
        BTCUSDT: 'BTC / USD',
        ETHUSDT: 'ETH / USD',
        PAXGUSDT: 'XAU / USD (Gold)',
        SOLUSDT: 'SOL / USD',
        EURUSDT: 'EUR / USD',
      };
      const url = `https://api.binance.com/api/v3/ticker/24hr?symbols=${encodeURIComponent(JSON.stringify(symbols))}`;
      const resp = await fetch(url);
      if (!resp.ok) throw new Error(`Binance HTTP ${resp.status}`);
      const data = await resp.json();
      const mapped: TickerQuote[] = (data || []).map((d: any) => ({
        symbol: d.symbol,
        label: labels[d.symbol] || d.symbol,
        price: Number(d.lastPrice),
        changePct: Number(d.priceChangePercent),
        high: Number(d.highPrice),
        low: Number(d.lowPrice),
        volumeM: Number(d.quoteVolume) / 1_000_000,
        live: true,
      }));
      if (mapped.length > 0) {
        setQuotes(mapped);
        setIsLiveFeed(true);
        addActivityLog('Bloomberg Terminal', `Cập nhật giá thị trường LIVE từ Binance API (${mapped.length} cặp tài sản).`);
      }
    } catch {
      setIsLiveFeed(false);
    } finally {
      setBbLoading(false);
    }
  };

  useEffect(() => {
    fetchLiveMarket();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadWorldBank = async () => {
    setWbLoading(true);
    setWbError(null);
    try {
      const url = `https://api.worldbank.org/v2/country/${wbCountry}/indicator/${wbIndicator}?date=2015:2024&format=json&per_page=20`;
      const resp = await fetch(url);
      if (!resp.ok) throw new Error(`World Bank HTTP ${resp.status}`);
      const json = await resp.json();
      const series = (json[1] || [])
        .filter((d: any) => d.value !== null)
        .map((d: any) => ({ year: String(d.date), value: Number(d.value) }))
        .reverse();
      setWbData(series);
      addActivityLog('Bloomberg Terminal', `Truy vấn World Bank Macro (${wbCountry} • ${wbIndicator}).`);
    } catch (err: any) {
      setWbError(`World Bank API: ${err?.message || 'Lỗi mạng'}`);
    } finally {
      setWbLoading(false);
    }
  };

  useEffect(() => {
    if (tab === 'worldbank' && wbData.length === 0) {
      loadWorldBank();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const handleAnonymizeSha256 = async () => {
    const hashed = await Promise.all(
      rows.map(async (r) => ({ ...r, account_pii: await sha256Short(r.account_pii) }))
    );
    setRows(hashed);
    setAnonymized(true);
    addActivityLog('Data Pipeline', 'Đã ẩn danh hóa cột tài khoản bằng SHA-256.');
  };

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const lines = text.trim().split(/\r?\n/).slice(1, 21);
      const parsed: DataRow[] = lines.map((line, i) => {
        const cols = line.split(',');
        return {
          trade_id: cols[0]?.trim() || `CSV-${i + 1}`,
          account_pii: cols[1]?.trim() || `acct_${i + 1}`,
          asset: cols[2]?.trim() || 'BTCUSDT',
          price: Number(cols[3]) || 100,
          volatility: Number(cols[4]) || 0.02,
          alpha_signal: Number(cols[5]) || 0.5,
        };
      });
      if (parsed.length > 0) {
        setRows(parsed);
        setAnonymized(false);
      }
    };
    reader.readAsText(file);
  };

  const exportCsv = () => {
    const header = 'trade_id,account_id,asset,price,volatility,alpha_signal\n';
    const body = rows.map((r) => `${r.trade_id},"${r.account_pii}","${r.asset}",${r.price},${r.volatility},${r.alpha_signal}`).join('\n');
    const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quant_market_data_${anonymized ? 'sha256' : 'raw'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportStataDo = () => {
    const doScript = `* NEXUS AI & QUANT LAB — Auto-Generated Stata .do Pipeline\nclear all\nset more off\nimport delimited "quant_market_data_${anonymized ? 'sha256' : 'raw'}.csv", encoding(UTF-8) clear\nsummarize price volatility alpha_signal, detail\nregress alpha_signal volatility, robust\nsave "quant_clean_dataset.dta", replace\n`;
    const blob = new Blob([doScript], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'quant_pipeline.do';
    a.click();
    URL.revokeObjectURL(url);
    addActivityLog('Data Pipeline', 'Đã xuất script Stata quant_pipeline.do.');
  };

  const activeQuote = quotes.find((q) => q.symbol === selectedSymbol) || quotes[0];

  return (
    <div className="space-y-4">
      <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
        <button
          type="button"
          onClick={() => setTab('bloomberg')}
          className={`flex-1 rounded-lg px-2 py-1.5 ${tab === 'bloomberg' ? 'bg-slate-900 text-amber-400 shadow-sm' : 'text-slate-600'}`}
        >
          Bảng Bloomberg
        </button>
        <button
          type="button"
          onClick={() => setTab('worldbank')}
          className={`flex-1 rounded-lg px-2 py-1.5 ${tab === 'worldbank' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600'}`}
        >
          Vĩ mô World Bank
        </button>
        <button
          type="button"
          onClick={() => setTab('clean')}
          className={`flex-1 rounded-lg px-2 py-1.5 ${tab === 'clean' ? 'bg-white text-[#0F4C81] shadow-sm' : 'text-slate-600'}`}
        >
          SHA-256 &amp; Stata
        </button>
      </div>

      {tab === 'bloomberg' && (
        <div className="space-y-3 rounded-2xl border border-slate-800 bg-[#090D16] p-3.5 text-white shadow-inner">
          {/* Terminal Top Bar */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-2 font-mono text-[11px]">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-amber-400" />
              <span className="font-extrabold tracking-wider text-amber-400">NEXUS BLOOMBERG TERMINAL</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`rounded px-2 py-0.5 text-[10px] font-bold ${isLiveFeed ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-300'}`}>
                {isLiveFeed ? '● LIVE API' : '[DEMO SNAPSHOT]'}
              </span>
              <button
                type="button"
                onClick={fetchLiveMarket}
                disabled={bbLoading}
                className="rounded border border-slate-700 bg-slate-800 p-1 text-amber-300 hover:bg-slate-700"
                title="Làm mới bảng giá"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${bbLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {/* Priority TradingView Live Launchers (NAS100, XAU/USD, BTC/USDT) */}
          <div className="space-y-1.5">
            <div className="font-mono text-[10px] font-bold text-amber-400">
              ★ ƯU TIÊN CHIẾU CHART TRADINGVIEW TRỰC TIẾP (BẤM ĐỂ MỞ):
            </div>
            <div className="grid grid-cols-3 gap-1.5 font-mono text-[11px]">
              {PRIORITY_SYMBOLS.slice(0, 3).map((sym) => {
                const active = activeTvSymbol === sym.tvSymbol;
                return (
                  <button
                    key={sym.id}
                    type="button"
                    onClick={() => {
                      selectTvSymbol(sym.tvSymbol, true);
                      onBroadcastSymbol?.(sym.tvSymbol);
                    }}
                    className={`flex flex-col items-start rounded-xl border p-2 text-left transition ${
                      active
                        ? 'border-amber-400 bg-amber-500/20 text-amber-300'
                        : 'border-slate-700 bg-slate-900 text-white hover:border-amber-400'
                    }`}
                  >
                    <span className="text-[9px] text-slate-400">{sym.category}</span>
                    <span className="font-extrabold">{sym.shortName}</span>
                    <span className="mt-1 inline-flex items-center gap-1 text-[9px] font-bold text-emerald-400">
                      <Play className="h-2.5 w-2.5" />
                      Chart Live
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Ticker Table (click any row to launch TradingView!) */}
          <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950/80 font-mono text-[11px]">
            <table className="w-full text-left">
              <thead className="bg-slate-900 text-[10px] text-amber-400/90">
                <tr>
                  <th className="px-2.5 py-2">MÃ (BẤM XEM CHART)</th>
                  <th className="px-2 py-2 text-right">GIÁ KHỚP</th>
                  <th className="px-2 py-2 text-right">24H %</th>
                  <th className="px-2.5 py-2 text-right">VOL ($M)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {quotes.map((q) => {
                  const up = q.changePct >= 0;
                  const sel = q.symbol === selectedSymbol;
                  const tvMap: Record<string, string> = {
                    BTCUSDT: 'BINANCE:BTCUSDT',
                    ETHUSDT: 'BINANCE:ETHUSDT',
                    PAXGUSDT: 'OANDA:XAUUSD',
                    SOLUSDT: 'BINANCE:SOLUSDT',
                    EURUSDT: 'OANDA:EURUSD',
                  };
                  return (
                    <tr
                      key={q.symbol}
                      onClick={() => {
                        setSelectedSymbol(q.symbol);
                        const tv = tvMap[q.symbol] || `BINANCE:${q.symbol}`;
                        selectTvSymbol(tv, true);
                        onBroadcastSymbol?.(tv);
                      }}
                      className={`cursor-pointer transition ${sel ? 'bg-amber-500/15' : 'hover:bg-slate-900'}`}
                    >
                      <td className="px-2.5 py-2 font-bold text-slate-100">{q.label}</td>
                      <td className="px-2 py-2 text-right font-bold text-white">
                        {q.price < 10 ? q.price.toFixed(4) : q.price.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                      </td>
                      <td className={`px-2 py-2 text-right font-bold ${up ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {up ? '+' : ''}{q.changePct.toFixed(2)}%
                      </td>
                      <td className="px-2.5 py-2 text-right text-slate-400">{q.volumeM.toFixed(0)}M</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Selected Instrument Order Book & Spread */}
          {activeQuote && (
            <div className="grid grid-cols-2 gap-2 font-mono text-[10px]">
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
                <div className="mb-1.5 font-bold text-amber-400">24H RANGE • {activeQuote.label}</div>
                <div className="flex justify-between text-slate-300">
                  <span>HIGH:</span>
                  <span className="text-emerald-400">{activeQuote.high.toLocaleString('en-US', { maximumFractionDigits: 4 })}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>LOW:</span>
                  <span className="text-rose-400">{activeQuote.low.toLocaleString('en-US', { maximumFractionDigits: 4 })}</span>
                </div>
                <div className="mt-1 flex justify-between text-slate-400">
                  <span>SPREAD EST:</span>
                  <span className="text-amber-300">1.2 bps</span>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
                <div className="mb-1.5 font-bold text-sky-400">ORDER BOOK DEPTH [DEMO]</div>
                <div className="flex justify-between text-rose-400">
                  <span>ASK {(activeQuote.price * 1.0004).toFixed(activeQuote.price < 10 ? 4 : 1)}</span>
                  <span>14.2</span>
                </div>
                <div className="flex justify-between text-rose-300">
                  <span>ASK {(activeQuote.price * 1.0002).toFixed(activeQuote.price < 10 ? 4 : 1)}</span>
                  <span>8.7</span>
                </div>
                <div className="flex justify-between text-emerald-300">
                  <span>BID {(activeQuote.price * 0.9998).toFixed(activeQuote.price < 10 ? 4 : 1)}</span>
                  <span>11.5</span>
                </div>
                <div className="flex justify-between text-emerald-400">
                  <span>BID {(activeQuote.price * 0.9996).toFixed(activeQuote.price < 10 ? 4 : 1)}</span>
                  <span>19.4</span>
                </div>
              </div>
            </div>
          )}

          {/* Global Equity / Macro Heatmap */}
          <div>
            <div className="mb-1.5 font-mono text-[10px] font-bold text-slate-400">
              GLOBAL INDICES &amp; RATES [DEMO]
            </div>
            <div className="grid grid-cols-3 gap-1.5 font-mono text-[10px]">
              {GLOBAL_MACRO_DEMO.map((m) => (
                <div key={m.name} className="rounded-lg border border-slate-800 bg-slate-900/90 p-2">
                  <div className="text-slate-400">{m.name}</div>
                  <div className="mt-0.5 font-bold text-white">{m.val}</div>
                  <div className={m.up ? 'text-emerald-400' : 'text-rose-400'}>{m.chg}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'worldbank' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <select
              value={wbCountry}
              onChange={(e) => setWbCountry(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold"
            >
              <option value="USA">Hoa Kỳ (USA)</option>
              <option value="VNM">Việt Nam (VNM)</option>
              <option value="SGP">Singapore (SGP)</option>
              <option value="JPN">Nhật Bản (JPN)</option>
              <option value="DEU">Đức (DEU)</option>
            </select>
            <select
              value={wbIndicator}
              onChange={(e) => setWbIndicator(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold"
            >
              <option value="NY.GDP.MKTP.KD.ZG">Tăng trưởng GDP (%)</option>
              <option value="FP.CPI.TOTL.ZG">Lạm phát CPI (%)</option>
              <option value="NE.TRD.GNFS.ZS">Thương mại (% GDP)</option>
              <option value="IT.NET.USER.ZS">Internet Adoption (%)</option>
            </select>
          </div>
          <button
            type="button"
            onClick={loadWorldBank}
            disabled={wbLoading}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700"
          >
            <Globe className="h-4 w-4" />
            {wbLoading ? 'Đang tải World Bank API...' : 'Truy vấn Dữ Liệu Vĩ Mô LIVE'}
          </button>

          {wbError && <div className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{wbError}</div>}

          {wbData.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <div className="mb-2 text-xs font-bold text-slate-800">
                World Bank REST API ({wbCountry} • 2015–2024)
              </div>
              <div className="space-y-1.5">
                {wbData.map((pt) => {
                  const maxVal = Math.max(...wbData.map((d) => Math.abs(d.value)), 1);
                  const pct = Math.min(100, (Math.abs(pt.value) / maxVal) * 100);
                  return (
                    <div key={pt.year} className="flex items-center gap-2 text-[11px]">
                      <span className="w-10 font-mono font-bold text-slate-600">{pt.year}</span>
                      <div className="h-3.5 flex-1 overflow-hidden rounded bg-slate-100">
                        <div className="h-full rounded bg-emerald-600" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="w-14 text-right font-mono font-bold text-slate-900">{pt.value.toFixed(2)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'clean' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50">
              <Upload className="h-3.5 w-3.5" />
              Nhập CSV
              <input type="file" accept=".csv" className="hidden" onChange={handleCsvUpload} />
            </label>
            <button
              type="button"
              onClick={handleAnonymizeSha256}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white ${
                anonymized ? 'bg-emerald-600' : 'bg-rose-600 hover:bg-rose-700'
              }`}
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              {anonymized ? 'Đã ẩn danh SHA-256 ✓' : 'Ẩn danh hóa SHA-256'}
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-[11px]">
              <thead className="bg-slate-50 font-mono text-slate-600">
                <tr>
                  <th className="px-2.5 py-2">ID</th>
                  <th className="px-2.5 py-2">Account (PII)</th>
                  <th className="px-2.5 py-2">Asset</th>
                  <th className="px-2.5 py-2">Alpha</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((r) => (
                  <tr key={r.trade_id}>
                    <td className="px-2.5 py-1.5 font-mono font-bold">{r.trade_id}</td>
                    <td className={`px-2.5 py-1.5 font-mono ${anonymized ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {r.account_pii}
                    </td>
                    <td className="px-2.5 py-1.5 font-mono font-bold">{r.asset}</td>
                    <td className="px-2.5 py-1.5 font-mono font-bold text-emerald-700">{r.alpha_signal.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700"
            >
              <Download className="h-3.5 w-3.5" />
              Xuất CSV / Excel
            </button>
            <button
              type="button"
              onClick={exportStataDo}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F4C81] px-3 py-2 text-xs font-bold text-white hover:bg-sky-800"
            >
              <FileCode2 className="h-3.5 w-3.5" />
              Sinh Script Stata (.do)
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
