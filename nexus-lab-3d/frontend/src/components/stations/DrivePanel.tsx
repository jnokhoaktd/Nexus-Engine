import React, { useState } from 'react';
import { Download, FileText, FolderOpen, KeyRound, PenLine } from 'lucide-react';
import { useLabStore } from '../../store/useLabStore';

const DEMO_DRIVE_DOCS = [
  {
    id: 'doc-1',
    name: '01_De_Cuong_NCKH_Nexus_Engine_HUB.docx',
    type: 'Đề cương 5 chương [DEMO]',
    updated: '22/12/2026',
    size: '1.4 MB',
  },
  {
    id: 'doc-2',
    name: '02_Bo_Quy_Tac_Gan_Nhan_ABSA_Kappa_084.xlsx',
    type: 'Codebook 4 khía cạnh [DEMO]',
    updated: '21/12/2026',
    size: '420 KB',
  },
  {
    id: 'doc-3',
    name: '03_Kich_Ban_Thuyet_Minh_Hoi_Dong_HUB.md',
    type: 'Kịch bản thuyết trình [DEMO]',
    updated: '23/12/2026',
    size: '68 KB',
  },
];

const INITIAL_DRAFT = `# BẢN THẢO ĐỀ CƯƠNG & BÀI BÁO JABES — NEXUS ENGINE

- **Nhóm nghiên cứu:** Trần Đăng Khoa (DH42KH01) & Trần Kim Mỹ Duyên (DH42TM01)
- **GVHD:** PGS.TS. Đinh Nguyễn Duy Hải (Khoa KHDLKD — HUB)
- **Lộ trình:** 11/2026 – 08/2027 (10 tháng)

## 1. Giả thuyết nghiên cứu cốt lõi
- **H1:** Tích hợp xác suất phàn nàn khía cạnh p_{i,k,t} vào mô hình Holt-Winters giúp giảm có ý nghĩa thống kê sai số dự báo hoàn hàng & RaR (RMSE, MAPE, Diebold-Mariano p < 0.01).
- **H2:** Kết hợp RFM, độ nhạy giá và mức độ hài lòng khía cạnh cải thiện độ chính xác ước lượng CLV_j.
- **H3:** Kiến trúc Hybrid Compute 4-bit cục bộ giữ sai lệch < 2% Macro F1 và tuân thủ Luật BVDLCN 91/2025/QH15.
`;

export const DrivePanel: React.FC = () => {
  const health = useLabStore((s) => s.health);
  const addActivityLog = useLabStore((s) => s.addActivityLog);
  const setAvatarAction = useLabStore((s) => s.setAvatarAction);

  const [filter, setFilter] = useState('');
  const [draft, setDraft] = useState(() => localStorage.getItem('nexus_lab_paper_draft_v1') || INITIAL_DRAFT);

  const driveIntegration = health?.integrations.find((i) => i.key === 'drive');
  const filteredDocs = DEMO_DRIVE_DOCS.filter((d) =>
    d.name.toLowerCase().includes(filter.toLowerCase())
  );

  const handleDraftChange = (val: string) => {
    setDraft(val);
    setAvatarAction('write_paper');
    try {
      localStorage.setItem('nexus_lab_paper_draft_v1', val);
    } catch {
      // ignore
    }
  };

  const downloadDraft = () => {
    const blob = new Blob([draft], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Nexus_Engine_Ban_Thao_NCKH.md';
    a.click();
    URL.revokeObjectURL(url);
    addActivityLog('Tủ Hồ Sơ & Tài Liệu', 'Đã xuất bản thảo bài viết Nexus_Engine_Ban_Thao_NCKH.md.');
  };

  return (
    <div className="space-y-4">
      {/* OAuth 2.0 Real Status Card */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs">
        <div className="flex items-center justify-between gap-2 font-bold text-amber-950">
          <span className="inline-flex items-center gap-1.5">
            <KeyRound className="h-4 w-4 text-amber-700" />
            Google Drive OAuth 2.0 — Thư mục: "Nexus -nckh"
          </span>
          <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-extrabold text-amber-800">
            {driveIntegration?.connected ? 'ĐÃ KẾT NỐI' : 'CHƯA KẾT NỐI'}
          </span>
        </div>
        {!driveIntegration?.connected && (
          <div className="mt-2 space-y-1 text-amber-900">
            <p>Hướng dẫn cấu hình 1 dòng trong file <code>.env</code> (không hardcode Folder ID):</p>
            <code className="block rounded bg-white/90 p-2 font-mono text-[11px] text-slate-800">
              GOOGLE_CLIENT_ID=... &amp; GOOGLE_CLIENT_SECRET=... &amp; GOOGLE_DRIVE_FOLDER_NAME="Nexus -nckh"
            </code>
          </div>
        )}
      </div>

      {/* Demo Folder Sandbox */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800">
            <FolderOpen className="h-4 w-4 text-sky-600" />
            Hồ sơ mẫu trong "Nexus -nckh" <span className="rounded bg-slate-200 px-1.5 py-0.5 font-mono text-[10px]">[DEMO]</span>
          </span>
        </div>
        <input
          type="text"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Lọc nhanh tên tài liệu..."
          className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs outline-none focus:border-sky-500"
        />
        <div className="space-y-1.5">
          {filteredDocs.map((doc) => (
            <div
              key={doc.id}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
            >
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

      {/* Live Proposal / Manuscript Writer (syncs with avatar writing action!) */}
      <div className="space-y-2 rounded-xl border border-sky-200 bg-sky-50/50 p-3.5">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0F4C81]">
            <PenLine className="h-4 w-4" />
            Soạn bài báo / Đề cương trực tiếp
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
          rows={9}
          value={draft}
          onChange={(e) => handleDraftChange(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-white p-3 font-mono text-xs leading-relaxed text-slate-800 outline-none focus:border-[#0F4C81]"
        />
        <p className="text-[11px] text-slate-500">
          Gõ nội dung tại đây sẽ tự lưu trên trình duyệt và kích hoạt cử chỉ ✍️ Viết bài cho nhân vật 3D.
        </p>
      </div>
    </div>
  );
};
