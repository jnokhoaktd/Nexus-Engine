import React, { useEffect, useState } from 'react';
import { CheckCircle2, Download, FileJson, FileSpreadsheet, FileText, Lock, ShieldAlert, ShieldCheck, X } from 'lucide-react';
import { useNexusStore } from '../../store/useNexusStore';
import { exportVerifiedArtifact, fetchPrivacyBeforeAfter } from '../../services/api';

export const QAQCCertificateModal: React.FC = () => {
  const open = useNexusStore((s) => s.qaModalOpen);
  const setOpen = useNexusStore((s) => s.setQaModalOpen);
  const overview = useNexusStore((s) => s.overview);
  const params = useNexusStore((s) => s.params);
  const [exportMsg, setExportMsg] = useState<string | null>(null);
  const [exportErr, setExportErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!open || !overview) return null;
  const cert = overview.qa_qc_certificate;

  const handleExport = async (fmt: 'csv' | 'json' | 'report') => {
    setBusy(true);
    setExportErr(null);
    setExportMsg(null);
    try {
      const { blob, filename, certId } = await exportVerifiedArtifact(fmt, params);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setExportMsg(`Đã xuất thành công ${filename} (Chứng chỉ ${certId}).`);
    } catch (e: any) {
      setExportErr(e?.message || 'Xuất tệp bị chặn bởi QA/QC Gate.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4">
      <div className="obsidian-glass-strong rounded-2xl max-w-2xl w-full p-6 border border-slate-700/80 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            {cert.passed ? (
              <ShieldCheck className="w-8 h-8 text-emerald-400" />
            ) : (
              <ShieldAlert className="w-8 h-8 text-rose-400" />
            )}
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-sky-300">
                PRE-EXPORT 6-POINT QA/QC GATE CERTIFICATE
              </div>
              <h3 className="text-lg font-bold text-white">
                {cert.certificate_id} — {cert.passed ? 'VERIFIED & APPROVED' : 'BLOCKED'}
              </h3>
            </div>
          </div>
          <button onClick={() => setOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 my-4 text-xs font-mono">
          <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
            <div className="text-slate-400">Dataset Source</div>
            <div className="text-slate-100 mt-0.5 truncate">{cert.dataset_source}</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800">
            <div className="text-slate-400">Provenance SHA-256</div>
            <div className="text-emerald-300 mt-0.5">{cert.provenance_sha256}</div>
          </div>
        </div>

        <div className="space-y-2 mb-5">
          {cert.checks.map((c) => (
            <div
              key={c.check_id}
              className={`p-3 rounded-xl border flex items-start justify-between gap-3 ${
                c.passed
                  ? 'bg-emerald-950/25 border-emerald-500/35'
                  : 'bg-rose-950/35 border-rose-500/50'
              }`}
            >
              <div>
                <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                  <CheckCircle2 className={`w-4 h-4 ${c.passed ? 'text-emerald-400' : 'text-rose-400'}`} />
                  {c.title_vi}
                </div>
                <div className="text-[11px] text-slate-300 mt-0.5">{c.detail_vi}</div>
              </div>
              <div className="text-right font-mono text-[11px] shrink-0">
                <div className={c.passed ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
                  {c.metric_value}
                </div>
                <div className="text-slate-400 text-[10px]">Ngưỡng: {c.threshold}</div>
              </div>
            </div>
          ))}
        </div>

        {exportMsg && (
          <div className="mb-3 p-3 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-xs text-emerald-200">
            {exportMsg}
          </div>
        )}
        {exportErr && (
          <div className="mb-3 p-3 rounded-xl bg-rose-500/15 border border-rose-400/50 text-xs text-rose-200">
            {exportErr}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800">
          <div className="text-xs text-slate-400">
            {cert.export_allowed
              ? 'Tất cả 6/6 kiểm định đạt chuẩn — Đã mở khóa xuất dữ liệu.'
              : 'Xuất dữ liệu bị khóa cứng (HTTP 422) cho tới khi khắc phục tiêu chí chưa đạt.'}
          </div>
          <div className="flex items-center gap-2">
            <button
              disabled={!cert.export_allowed || busy}
              onClick={() => handleExport('csv')}
              className="px-3.5 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 disabled:opacity-40 border border-sky-400/40 text-sky-100 text-xs font-medium flex items-center gap-1.5"
            >
              <FileSpreadsheet className="w-4 h-4" /> Xuất CSV
            </button>
            <button
              disabled={!cert.export_allowed || busy}
              onClick={() => handleExport('json')}
              className="px-3.5 py-2 rounded-xl bg-violet-500/20 hover:bg-violet-500/30 disabled:opacity-40 border border-violet-400/40 text-violet-100 text-xs font-medium flex items-center gap-1.5"
            >
              <FileJson className="w-4 h-4" /> Xuất JSON
            </button>
            <button
              disabled={!cert.export_allowed || busy}
              onClick={() => handleExport('report')}
              className="px-3.5 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 disabled:opacity-40 border border-emerald-400/40 text-emerald-100 text-xs font-medium flex items-center gap-1.5"
            >
              <FileText className="w-4 h-4" /> <Download className="w-3.5 h-3.5" /> Báo cáo PDF/HTML
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const PrivacyBeforeAfterModal: React.FC = () => {
  const open = useNexusStore((s) => s.privacyModalOpen);
  const setOpen = useNexusStore((s) => s.setPrivacyModalOpen);
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    if (open && !data) {
      fetchPrivacyBeforeAfter().then(setData).catch(() => {});
    }
  }, [open, data]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4">
      <div className="obsidian-glass-strong rounded-2xl max-w-4xl w-full p-6 border border-slate-700/80 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <Lock className="w-7 h-7 text-emerald-400" />
            <div>
              <div className="text-[11px] font-mono uppercase text-emerald-300">
                LUẬT BẢO VỆ DỮ LIỆU CÁ NHÂN SỐ 91/2025/QH15
              </div>
              <h3 className="text-lg font-bold text-white">
                Kiểm chứng Trực tiếp: Trước vs. Sau Ẩn danh hóa Salted SHA-256
              </h3>
            </div>
          </div>
          <button onClick={() => setOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        {data ? (
          <div className="mt-4 space-y-4">
            <p className="text-xs text-slate-300">{data.note}</p>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="rounded-xl p-4 bg-rose-950/25 border border-rose-500/40">
                <div className="text-xs font-mono font-bold text-rose-300 mb-2">TRƯỚC ẨN DANH (CHẶN LƯU TRỮ)</div>
                <pre className="text-[11px] font-mono text-rose-100/90 whitespace-pre-wrap overflow-x-auto">
                  {JSON.stringify(data.before_sample, null, 2)}
                </pre>
              </div>
              <div className="rounded-xl p-4 bg-emerald-950/25 border border-emerald-500/40">
                <div className="text-xs font-mono font-bold text-emerald-300 mb-2">SAU ẨN DANH SALTED SHA-256 (LƯU & QUANT)</div>
                <pre className="text-[11px] font-mono text-emerald-100/90 whitespace-pre-wrap overflow-x-auto">
                  {JSON.stringify(data.after_sample, null, 2)}
                </pre>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/70 border border-emerald-500/35 text-xs font-mono flex flex-wrap gap-4 text-emerald-300">
              <span>Đã xóa {data.audit.pii_fields_stripped} trường PII trực tiếp</span>
              <span>Ẩn {data.audit.inline_pii_tokens_redacted} SĐT/Email/CCCD trong văn bản</span>
              <span>Zero Raw PII: {data.audit.zero_raw_pii_verified ? 'VERIFIED ✓' : 'FAILED'}</span>
            </div>
          </div>
        ) : (
          <div className="py-10 text-center text-xs text-slate-400">Đang gọi /api/privacy/demo...</div>
        )}
      </div>
    </div>
  );
};
