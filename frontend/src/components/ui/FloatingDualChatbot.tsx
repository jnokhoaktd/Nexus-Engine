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
    { role: 'b', txt: 'Đặt câu hỏi điều hành dựa trên số liệu thực đang nạp (SKU lỗ, RaR 30 ngày, VIP rủi ro, Playbook)...' },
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
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="pointer-events-auto fixed bottom-4 right-4 z-40 px-4 py-2.5 rounded-xl bg-[#14171f] hover:bg-[#1a1e28] border border-[#C9A96E]/50 text-[#F3EFE6] text-xs font-semibold shadow-[0_14px_34px_rgba(0,0,0,0.65)] flex items-center gap-2"
        >
          <MessageSquare className="w-4 h-4 text-[#C9A96E]" /> Cố vấn AI (CSKH & Điều hành)
        </button>
      )}

      {open && (
        <div className="pointer-events-auto fixed bottom-4 right-4 z-50 w-[360px] max-w-[92vw] obsidian-glass-strong rounded-xl border border-[#C9A96E]/35 overflow-hidden flex flex-col max-h-[72vh]">
          <div className="px-3.5 py-2.5 border-b border-white/10 flex items-center justify-between bg-[#0c0e13]">
            <div className="flex gap-1.5">
              <button
                onClick={() => setTab('cskh')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 ${
                  tab === 'cskh' ? 'exec-pill-active' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Bot className="w-3.5 h-3.5 text-[#C9A96E]" /> CSKH
              </button>
              <button
                onClick={() => setTab('exec')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 ${
                  tab === 'exec' ? 'exec-pill-active' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Briefcase className="w-3.5 h-3.5 text-[#C9A96E]" /> Điều hành BI
              </button>
            </div>
            <button onClick={() => setOpen(false)} className="p-1 rounded-lg hover:bg-white/5 text-slate-400">
              <X className="w-4 h-4" />
            </button>
          </div>

          {tab === 'cskh' ? (
            <div className="p-3.5 space-y-2.5 overflow-y-auto text-xs">
              <textarea
                rows={3}
                value={cskhText}
                onChange={(e) => setCskhText(e.target.value)}
                className="w-full rounded-lg bg-[#0d1016] border border-white/10 p-2 text-xs text-white focus:outline-none focus:border-[#C9A96E]"
              />
              <button
                onClick={async () => {
                  const res = await generateCustomerReply(cskhText, 2);
                  setCskhReply(res.suggested_replies?.professional || '');
                }}
                className="w-full py-2 rounded-lg exec-btn-brass font-semibold"
              >
                Soạn phản hồi chuẩn doanh nghiệp
              </button>
              {cskhReply && (
                <div className="p-2.5 rounded-lg bg-[#0d1016] border border-white/10 text-slate-200 leading-relaxed">
                  {cskhReply}
                </div>
              )}
            </div>
          ) : (
            <div className="p-3 flex flex-col gap-2 h-80">
              <div className="flex-1 overflow-y-auto space-y-2 text-xs">
                {execLog.map((m, i) => (
                  <div
                    key={i}
                    className={`p-2.5 rounded-lg whitespace-pre-wrap ${
                      m.role === 'u'
                        ? 'exec-pill-active ml-6'
                        : 'bg-[#0d1016] text-slate-200 mr-4 border border-white/10'
                    }`}
                  >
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
                  className="flex-1 rounded-lg bg-[#0d1016] border border-white/10 px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#C9A96E]"
                />
                <button type="submit" className="px-2.5 rounded-lg exec-btn-brass">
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
