import React, { useState } from 'react';
import { Bot, Briefcase, MessageSquare, Send, X } from 'lucide-react';
import { useNexusStore } from '../../store/useNexusStore';
import { askExecutiveAssistant, generateCustomerReply } from '../../services/api';

export const FloatingDualChatbot: React.FC = () => {
  const open = useNexusStore((s) => s.floatingChatOpen);
  const setOpen = useNexusStore((s) => s.setFloatingChatOpen);
  const tab = useNexusStore((s) => s.floatingChatTab);
  const setTab = useNexusStore((s) => s.setFloatingChatTab);
  const params = useNexusStore((s) => s.params);
  const overview = useNexusStore((s) => s.overview);

  const [cskhText, setCskhText] = useState('Áo hơi chật size M, shop hỗ trợ đổi size dc ko ạ?');
  const [cskhReply, setCskhReply] = useState<string>('');
  const [execInput, setExecInput] = useState('');
  const [execLog, setExecLog] = useState<Array<{ role: 'u' | 'b'; txt: string }>>([
    { role: 'b', txt: 'Hỏi nhanh bất kỳ chỉ số thực nào (SKU lỗ, RaR 30 ngày, VIP rủi ro, Playbook)...' },
  ]);

  const handleExecAsk = async (q: string) => {
    if (!q.trim()) return;
    setExecLog((p) => [...p, { role: 'u', txt: q }]);
    setExecInput('');
    const r = await askExecutiveAssistant(q, params, overview);
    setExecLog((p) => [...p, { role: 'b', txt: r.answer_markdown }]);
  };

  return (
    <>
      {/* Floating Trigger Pill (bottom-right) */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="pointer-events-auto fixed bottom-5 right-5 z-40 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-violet-600/90 to-sky-500/90 hover:from-violet-500 hover:to-sky-400 border border-sky-300/50 text-white text-xs font-bold shadow-[0_12px_36px_rgba(56,189,248,0.4)] flex items-center gap-2"
        >
          <MessageSquare className="w-4 h-4" /> Dual AI Chat (CSKH & BI)
        </button>
      )}

      {/* Dual AI Chatbot Drawer */}
      {open && (
        <div className="pointer-events-auto fixed bottom-5 right-5 z-50 w-[360px] max-w-[92vw] obsidian-glass-strong rounded-2xl border border-sky-400/40 overflow-hidden flex flex-col max-h-[72vh]">
          <div className="px-3.5 py-2.5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
            <div className="flex gap-1.5">
              <button
                onClick={() => setTab('cskh')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 ${
                  tab === 'cskh' ? 'bg-violet-500/35 text-white border border-violet-400/50' : 'text-slate-400'
                }`}
              >
                <Bot className="w-3.5 h-3.5" /> CSKH AI
              </button>
              <button
                onClick={() => setTab('exec')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 ${
                  tab === 'exec' ? 'bg-sky-500/35 text-white border border-sky-400/50' : 'text-slate-400'
                }`}
              >
                <Briefcase className="w-3.5 h-3.5" /> Cố vấn BI
              </button>
            </div>
            <button onClick={() => setOpen(false)} className="p-1 rounded-lg hover:bg-slate-800 text-slate-400">
              <X className="w-4 h-4" />
            </button>
          </div>

          {tab === 'cskh' ? (
            <div className="p-3.5 space-y-2.5 overflow-y-auto text-xs">
              <textarea
                rows={3}
                value={cskhText}
                onChange={(e) => setCskhText(e.target.value)}
                className="w-full rounded-xl bg-slate-950/75 border border-slate-700 p-2 text-xs text-white"
              />
              <button
                onClick={async () => {
                  const res = await generateCustomerReply(cskhText, 2);
                  setCskhReply(res.suggested_replies?.professional || '');
                }}
                className="w-full py-2 rounded-xl bg-violet-500/30 hover:bg-violet-500/45 border border-violet-400/50 text-white font-semibold"
              >
                Sinh câu trả lời CSKH chuẩn
              </button>
              {cskhReply && (
                <div className="p-2.5 rounded-xl bg-slate-950/75 border border-emerald-500/35 text-slate-200 leading-relaxed">
                  {cskhReply}
                </div>
              )}
            </div>
          ) : (
            <div className="p-3 flex flex-col gap-2 h-80">
              <div className="flex-1 overflow-y-auto space-y-2 text-xs">
                {execLog.map((m, i) => (
                  <div key={i} className={`p-2 rounded-xl whitespace-pre-wrap ${m.role === 'u' ? 'bg-sky-500/25 text-white ml-6' : 'bg-slate-950/70 text-slate-200 mr-4 border border-slate-800'}`}>
                    {m.txt}
                  </div>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleExecAsk(execInput);
                }}
                className="flex gap-1.5"
              >
                <input
                  value={execInput}
                  onChange={(e) => setExecInput(e.target.value)}
                  placeholder="Hỏi số liệu thật..."
                  className="flex-1 rounded-lg bg-slate-950/80 border border-slate-700 px-2.5 py-1.5 text-xs text-white"
                />
                <button type="submit" className="px-2.5 rounded-lg bg-sky-500/35 border border-sky-400/50 text-white">
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </>
  );
};
