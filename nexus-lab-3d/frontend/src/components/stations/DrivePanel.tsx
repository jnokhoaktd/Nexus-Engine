import React, { useState } from 'react';
import { Download, FileText, FolderOpen, KeyRound, PenLine } from 'lucide-react';
import { useLabStore } from '../../store/useLabStore';

const DEMO_DRIVE_DOCS = [
  {
    id: 'doc-1',
    name: '01_Alpha_Factor_Research_Spec.md',
    type: 'Strategy Spec [DEMO]',
    updated: '23/12/2026',
    size: '840 KB',
  },
  {
    id: 'doc-2',
    name: '02_Multi_Asset_Backtest_Risk_Report.xlsx',
    type: 'Backtest Log [DEMO]',
    updated: '22/12/2026',
    size: '1.2 MB',
  },
  {
    id: 'doc-3',
    name: '03_LLM_Sentiment_Signal_Pipeline.pdf',
    type: 'AI Quant Note [DEMO]',
    updated: '21/12/2026',
    size: '620 KB',
  },
];

const INITIAL_DRAFT = `# QUANT STRATEGY RESEARCH NOTE — NEXUS LAB

## 1. Giả thuyết Alpha & Cấu trúc tín hiệu
- **Tài sản mục tiêu:** BTC/USDT, XAU/USD (Vàng), NVDA, EUR/USD
- **Tín hiệu vào lệnh:** Kết hợp EMA Crossover + bộ lọc biến động Volatility Targeting + tín hiệu cảm xúc thị trường (Local 4-bit LLM).
- **Quản trị rủi ro:** Stop-loss động theo ATR, giới hạn Drawdown danh mục < 8%, kiểm định Monte Carlo 500 kịch bản (VaR 95%).

## 2. Ghi chú thực nghiệm
- Tách bạch hoàn toàn lõi tính toán Backtest khỏi LLM để đảm bảo tính tái lập (deterministic).
`;

export const DrivePanel: React.FC = () => {
  const health = useLabStore((s) => s.health);
  const addActivityLog = useLabStore((s) => s.addActivityLog);
  const setAvatarAction = useLabStore((s) => s.setAvatarAction);

  const [filter, setFilter] = useState('');
  const [draft, setDraft] = useState(() => localStorage.getItem('nexus_quant_strategy_note_v2') || INITIAL_DRAFT);

  const driveIntegration = health?.integrations.find((i) => i.key === 'drive');
  const filteredDocs = DEMO_DRIVE_DOCS.filter((d) =>
    d.name.toLowerCase().includes(filter.toLowerCase())
  );

  const handleDraftChange = (val: string) => {
    setDraft(val);
    setAvatarAction('write_paper');
    try {
      localStorage.setItem('nexus_quant_strategy_note_v2', val);
    } catch {
      // ignore
    }
  };

  const downloadDraft = () => {
    const blob = new Blob([draft], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Nexus_Quant_Strategy_Note.md';
    a.click();
    URL.revokeObjectURL(url);
    addActivityLog('Strategy Vault', 'Đã tải xuống Nexus_Quant_Strategy_Note.md.');
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs">
        <div className="flex items-center justify-between gap-2 font-bold text-amber-950">
          <span className="inline-flex items-center gap-1.5">
            <KeyRound className="h-4 w-4 text-amber-700" />
            Google Drive OAuth 2.0 — Kho Tài Liệu Chiến Lược
          </span>
          <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-extrabold text-amber-800">
            {driveIntegration?.connected ? 'ĐÃ KẾT NỐI' : 'CHƯA KẾT NỐI'}
          </span>
        </div>
        {!driveIntegration?.connected && (
          <div className="mt-2 space-y-1 text-amber-900">
            <p>Cấu hình 1 dòng trong <code>.env</code> để đồng bộ trực tiếp thư mục Drive:</p>
            <code className="block rounded bg-white/90 p-2 font-mono text-[11px] text-slate-800">
              GOOGLE_CLIENT_ID=... &amp; GOOGLE_CLIENT_SECRET=... &amp; GOOGLE_DRIVE_FOLDER_NAME="Nexus-Quant-Vault"
            </code>
          </div>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800">
            <FolderOpen className="h-4 w-4 text-sky-600" />
            Tài liệu chiến lược mẫu <span className="rounded bg-slate-200 px-1.5 py-0.5 font-mono text-[10px]">[DEMO]</span>
          </span>
        </div>
        <input
          type="text"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Tìm nhanh tài liệu chiến lược..."
          className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs outline-none focus:border-sky-500"
        />
        <div className="space-y-1.5">
          {filteredDocs.map((doc) => (
            <div key={doc.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 font-bold text-slate-900">
                  <FileText className="h-3.5 w-3.5 shrink-0 text-sky-600" />
                  <span className="truncate">{doc.name}</span>
                </div>
                <div className="text-[11px] text-slate-500">
                  {doc.type} • {doc.size} • {doc.updated}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2 rounded-xl border border-sky-200 bg-sky-50/50 p-3.5">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0F4C81]">
            <PenLine className="h-4 w-4" />
            Soạn thảo Strategy Memo / Alpha Spec
          </span>
          <button
            type="button"
            onClick={downloadDraft}
            className="inline-flex items-center gap-1 rounded-lg bg-[#0F4C81] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-sky-800"
          >
            <Download className="h-3.5 w-3.5" />
            Tải .MD
          </button>
        </div>
        <textarea
          rows={8}
          value={draft}
          onChange={(e) => handleDraftChange(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-white p-3 font-mono text-xs leading-relaxed text-slate-800 outline-none focus:border-[#0F4C81]"
        />
      </div>
    </div>
  );
};
