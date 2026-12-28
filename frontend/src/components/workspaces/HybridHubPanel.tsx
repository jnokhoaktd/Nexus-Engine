import React, { useEffect, useState } from 'react';
import { BookOpen, Chrome, KeyRound, MessageSquare, Plus, RefreshCw, Shield, Trash2, TrendingUp } from 'lucide-react';
import {
  addWatchlistProduct,
  deleteWatchlistItem,
  fetchHybridDashboardSync,
  fetchVietnamTrends,
  generateCustomerReply,
} from '../../services/api';
import type { HybridSyncResponse } from '../../types/nexus';
import { formatVnd } from '../../utils/format';

export const HybridHubPanel: React.FC = () => {
  const [syncData, setSyncData] = useState<HybridSyncResponse | null>(null);
  const [trends, setTrends] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState(
    () => (typeof window !== 'undefined' ? window.localStorage.getItem('nexus_api_key') || '' : '')
  );

  // Manual watchlist add form
  const [wSku, setWSku] = useState('SKU-POLO-01');
  const [wPlatform, setWPlatform] = useState('shopee');
  const [wTitle, setWTitle] = useState('Áo Polo Cotton Compact 2026');
  const [wPrice, setWPrice] = useState(249000);

  // CSKH Auto-Reply tester
  const [chatMsg, setChatMsg] = useState('Shop ơi áo hơi chật size M, vải cx ổn áp mà mik muốn đổi size L dc ko ạ?');
  const [replyRes, setReplyRes] = useState<any>(null);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [s, t] = await Promise.all([fetchHybridDashboardSync(), fetchVietnamTrends()]);
      setSyncData(s);
      setTrends(t.trends || []);
    } catch {
      // handled silently
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSaveApiKey = () => {
    window.localStorage.setItem('nexus_api_key', apiKeyInput.trim());
    loadAll();
  };

  const handleAddWatchlist = async (e: React.FormEvent) => {
    e.preventDefault();
    await addWatchlistProduct({
      sku_group: wSku,
      platform: wPlatform,
      title: wTitle,
      current_price: Number(wPrice),
      rating: 4.7,
      sold_count: 1200,
    });
    loadAll();
  };

  const handleGenerateReply = async () => {
    const res = await generateCustomerReply(chatMsg, 3);
    setReplyRes(res);
  };

  return (
    <div className="pointer-events-auto max-w-6xl mx-auto space-y-4 pb-24">
      <div className="obsidian-glass rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-wider text-cyan-300">
            HYBRID HUB v2.0 • SHOPEE / TIKTOK / META / ZALO • SQLITE + CHROME EXTENSION 0Đ
          </div>
          <h2 className="text-lg font-bold text-white">Trung tâm Kết nối API, Watchlist Đối thủ & Auto-Reply CSKH</h2>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="/guide"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 text-xs font-medium flex items-center gap-1.5"
          >
            <BookOpen className="w-3.5 h-3.5" /> Hướng dẫn A4 (2 trang)
          </a>
          <button
            onClick={loadAll}
            className="px-3 py-1.5 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 text-sky-200 text-xs font-medium flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Đồng bộ
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-4">
        {/* Watchlist SQLite + Add Form */}
        <div className="lg:col-span-7 obsidian-glass rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-sky-300">WATCHLIST ĐỐI THỦ REAL-TIME (SQLITE)</span>
            <span className="text-[11px] font-mono text-slate-400">
              {syncData?.watchlist?.length || 0} sản phẩm đang theo dõi
            </span>
          </div>

          <form onSubmit={handleAddWatchlist} className="grid grid-cols-2 md:grid-cols-5 gap-2">
            <input
              value={wSku}
              onChange={(e) => setWSku(e.target.value)}
              placeholder="SKU Group"
              className="rounded-lg bg-slate-950/70 border border-slate-700 px-2.5 py-1.5 text-xs text-white"
            />
            <select
              value={wPlatform}
              onChange={(e) => setWPlatform(e.target.value)}
              className="rounded-lg bg-slate-950/70 border border-slate-700 px-2 py-1.5 text-xs text-white"
            >
              <option value="shopee">Shopee</option>
              <option value="tiktok">TikTok</option>
              <option value="lazada">Lazada</option>
            </select>
            <input
              value={wTitle}
              onChange={(e) => setWTitle(e.target.value)}
              placeholder="Tên sản phẩm"
              className="md:col-span-2 rounded-lg bg-slate-950/70 border border-slate-700 px-2.5 py-1.5 text-xs text-white"
            />
            <div className="flex gap-1">
              <input
                type="number"
                value={wPrice}
                onChange={(e) => setWPrice(Number(e.target.value))}
                className="w-full rounded-lg bg-slate-950/70 border border-slate-700 px-2 py-1.5 text-xs text-white font-mono"
              />
              <button type="submit" className="px-2.5 rounded-lg bg-sky-500/30 hover:bg-sky-500/45 border border-sky-400/50 text-white">
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </form>

          <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
            {(syncData?.watchlist || []).map((item: any) => (
              <div key={item.id} className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between text-xs">
                <div className="truncate pr-2">
                  <span className="font-mono text-sky-300 uppercase mr-1.5">[{item.platform}]</span>
                  <span className="text-white font-medium">{item.title}</span>
                  <div className="text-[10px] font-mono text-slate-400">{item.sku_group} • {item.rating}★ • Đã bán {item.sold_count}</div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono font-bold text-emerald-300 tabular-nums">{formatVnd(item.current_price)}</span>
                  <button
                    onClick={async () => {
                      await deleteWatchlistItem(item.id);
                      loadAll();
                    }}
                    className="p-1 rounded hover:bg-rose-500/20 text-slate-400 hover:text-rose-300"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
            {(!syncData?.watchlist || syncData.watchlist.length === 0) && (
              <div className="text-xs text-slate-400 py-6 text-center">
                Chưa có sản phẩm Watchlist. Thêm nhanh ở form trên hoặc bấm Chrome Extension trên trang Shopee/TikTok!
              </div>
            )}
          </div>
        </div>

        {/* Security, Connectors & Chrome Extension Status */}
        <div className="lg:col-span-5 obsidian-glass rounded-2xl p-4 space-y-3">
          <div className="text-xs font-mono font-bold text-emerald-300 flex items-center gap-1.5">
            <Shield className="w-4 h-4" /> BẢO MẬT API KEY, CONNECTORS & CHROME EXTENSION
          </div>

          <div className="flex gap-2">
            <div className="relative flex-1">
              <KeyRound className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="password"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder="X-Nexus-Api-Key (nếu bật bảo vệ cloud)"
                className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-950/70 border border-slate-700 text-xs text-white"
              />
            </div>
            <button onClick={handleSaveApiKey} className="px-3 py-1.5 rounded-lg bg-emerald-500/25 border border-emerald-400/40 text-xs text-emerald-100">
              Lưu khóa
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
            {syncData?.integrations &&
              Object.entries(syncData.integrations)
                .filter(([k]) => ['shopee', 'tiktok', 'meta_facebook', 'zalo_oa', 'chrome_extension', 'web_security'].includes(k))
                .map(([key, val]: [string, any]) => (
                  <div key={key} className="p-2 rounded-lg bg-slate-950/60 border border-slate-800">
                    <div className="text-slate-400 uppercase text-[10px]">{key}</div>
                    <div className="text-sky-300 font-bold truncate">{val.mode}</div>
                  </div>
                ))}
          </div>

          <div className="p-2.5 rounded-xl bg-sky-950/35 border border-sky-500/35 text-[11px] text-slate-300 flex items-start gap-2">
            <Chrome className="w-4 h-4 text-sky-300 shrink-0 mt-0.5" />
            <span>
              <strong>Chrome Extension 0đ Proxy:</strong> Load Unpacked thư mục{' '}
              <code className="text-sky-200">nexus-hybrid/chrome-extension</code> vào Chrome để quét giá đối thủ & tự điền Auto-Reply.
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Row: Vietnamese Slang CSKH Auto-Reply + Google Trends VN */}
      <div className="grid lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 obsidian-glass rounded-2xl p-4 space-y-2.5">
          <div className="text-xs font-mono font-bold text-violet-300 flex items-center gap-1.5">
            <MessageSquare className="w-4 h-4" /> TRỢ LÝ CSKH TIẾNG VIỆT & TIẾNG LÓNG GEN Z (AUTO-REPLY)
          </div>
          <div className="flex gap-2">
            <input
              value={chatMsg}
              onChange={(e) => setChatMsg(e.target.value)}
              className="flex-1 rounded-xl bg-slate-950/70 border border-slate-700 px-3 py-2 text-xs text-white"
            />
            <button
              onClick={handleGenerateReply}
              className="px-4 py-2 rounded-xl bg-violet-500/25 hover:bg-violet-500/40 border border-violet-400/50 text-xs font-medium text-violet-100"
            >
              Sinh 3 kịch bản
            </button>
          </div>
          {replyRes && (
            <div className="grid md:grid-cols-3 gap-2 text-[11px]">
              <div className="p-2.5 rounded-xl bg-slate-950/60 border border-sky-500/35">
                <div className="font-mono text-sky-300 mb-1">👔 Chuyên nghiệp</div>
                <div className="text-slate-200">{replyRes.suggested_replies?.professional}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-950/60 border border-violet-500/35">
                <div className="font-mono text-violet-300 mb-1">⚡ Gen Z Thân thiện</div>
                <div className="text-slate-200">{replyRes.suggested_replies?.friendly_genz}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-950/60 border border-rose-500/35">
                <div className="font-mono text-rose-300 mb-1">🛡️ Xử lý khủng hoảng</div>
                <div className="text-slate-200">{replyRes.suggested_replies?.crisis_recovery}</div>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 obsidian-glass rounded-2xl p-4 space-y-2">
          <div className="text-xs font-mono font-bold text-amber-300 flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4" /> GOOGLE TRENDS VIỆT NAM (LIVE RSS)
          </div>
          <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto">
            {trends.map((tr, i) => (
              <span key={i} className="px-2.5 py-1 rounded-full bg-slate-950/65 border border-slate-700/70 text-[11px] text-slate-200">
                {tr.keyword} <span className="font-mono text-amber-300 ml-1">{tr.approx_traffic}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
