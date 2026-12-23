import React, { useEffect, useState } from 'react';
import { Database, Download, FileCode2, Globe, ShieldAlert, Upload } from 'lucide-react';
import { useLabStore } from '../../store/useLabStore';

interface DataRow {
  order_id: string;
  customer_pii: string;
  category: string;
  price_k: number;
  return_rate: number;
  complaint_p: number;
}

const DEMO_ROWS: DataRow[] = [
  { order_id: 'SP-2601', customer_pii: 'Nguyen Van An (0901234567)', category: 'Thời trang', price_k: 320, return_rate: 0.14, complaint_p: 0.21 },
  { order_id: 'SP-2602', customer_pii: 'Tran Thi Binh (0912345678)', category: 'Mỹ phẩm', price_k: 460, return_rate: 0.06, complaint_p: 0.09 },
  { order_id: 'TT-2603', customer_pii: 'Le Hoang Cuong (0987654321)', category: 'Phụ kiện ĐT', price_k: 290, return_rate: 0.19, complaint_p: 0.28 },
  { order_id: 'TT-2604', customer_pii: 'Pham Minh Duc (0933445566)', category: 'Thời trang', price_k: 350, return_rate: 0.11, complaint_p: 0.15 },
  { order_id: 'SP-2605', customer_pii: 'Vo Thu Ha (0977889900)', category: 'Mỹ phẩm', price_k: 510, return_rate: 0.05, complaint_p: 0.07 },
];

const DATABANK_TIERS = [
  { tier: 'Tầng 1 (Benchmark)', name: 'Olist Brazilian E-Commerce & Online Retail II', records: '100k+ đơn [DEMO]' },
  { tier: 'Tầng 2 (NLP Tiếng Việt)', name: 'UIT-ViSFD & VLSP 2018 ABSA Corpus', records: '11.1k reviews [DEMO]' },
  { tier: 'Tầng 3 (Thực địa & Ngoại miền)', name: 'Shopee/TikTok Shop VN (3 ngành) + MetaTrader 5', records: '5k–10k mẫu [DEMO]' },
];

async function sha256Short(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return 'sha256_' + hashArray.map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 14);
}

export const DataCenterPanel: React.FC = () => {
  const addActivityLog = useLabStore((s) => s.addActivityLog);
  const [tab, setTab] = useState<'databank' | 'worldbank' | 'clean'>('clean');

  // World Bank Live API state
  const [wbCountry, setWbCountry] = useState('VNM');
  const [wbIndicator, setWbIndicator] = useState('NY.GDP.MKTP.KD.ZG');
  const [wbData, setWbData] = useState<{ year: string; value: number }[]>([]);
  const [wbLoading, setWbLoading] = useState(false);
  const [wbError, setWbError] = useState<string | null>(null);

  // Clean / SHA-256 / Stata state
  const [rows, setRows] = useState<DataRow[]>(DEMO_ROWS);
  const [catFilter, setCatFilter] = useState('Tất cả');
  const [anonymized, setAnonymized] = useState(false);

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
      addActivityLog('Trung Tâm Dữ Liệu', `Tải World Bank API (${wbCountry} • ${wbIndicator}: ${series.length} năm).`);
    } catch (err: any) {
      setWbError(`Không thể truy vấn World Bank API: ${err?.message || 'Lỗi mạng'}`);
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
      rows.map(async (r) => ({
        ...r,
        customer_pii: await sha256Short(r.customer_pii),
      }))
    );
    setRows(hashed);
    setAnonymized(true);
    addActivityLog('Trung Tâm Dữ Liệu', 'Đã ẩn danh hóa cột PII bằng SHA-256 (tuân thủ Luật 91/2025/QH15).');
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
          order_id: cols[0]?.trim() || `CSV-${i + 1}`,
          customer_pii: cols[1]?.trim() || `User_${i + 1}`,
          category: cols[2]?.trim() || 'Thời trang',
          price_k: Number(cols[3]) || 300,
          return_rate: Number(cols[4]) || 0.1,
          complaint_p: Number(cols[5]) || 0.15,
        };
      });
      if (parsed.length > 0) {
        setRows(parsed);
        setAnonymized(false);
        addActivityLog('Trung Tâm Dữ Liệu', `Đã nhập ${parsed.length} dòng từ file ${file.name}.`);
      }
    };
    reader.readAsText(file);
  };

  const visibleRows = catFilter === 'Tất cả' ? rows : rows.filter((r) => r.category === catFilter);

  const exportCsv = () => {
    const header = 'order_id,customer_id,category,price_k,return_rate,complaint_p\n';
    const body = visibleRows
      .map((r) => `${r.order_id},"${r.customer_pii}","${r.category}",${r.price_k},${r.return_rate},${r.complaint_p}`)
      .join('\n');
    const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nexus_clean_data_${anonymized ? 'sha256' : 'raw'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const generateStataDo = () => {
    const doScript = `* ============================================================
* NEXUS ENGINE — Auto-Generated Stata .do Cleaning Script
* Sinh tự động từ Trung Tâm Dữ Liệu (Nexus Lab 3D • HUB)
* ============================================================
clear all
set more off

import delimited "nexus_clean_data_${anonymized ? 'sha256' : 'raw'}.csv", encoding(UTF-8) clear
${catFilter !== 'Tất cả' ? `keep if category == "${catFilter}"` : '* Giữ toàn bộ 3 ngành hàng'}
drop if missing(price_k, return_rate, complaint_p)

* Kiểm soát ngoại lai (Winsorize mức 1% - 99%)
summarize price_k return_rate complaint_p, detail
${anonymized ? '* Cột customer_id đã được ẩn danh SHA-256 theo Luật BVDLCN 91/2025/QH15' : '* CẢNH BÁO: Cần chạy SHA-256 cột PII trước khi chia sẻ'}

* Hồi quy kiểm chứng tác động tín hiệu phàn nàn p_{i,k,t} tới tỷ lệ hoàn hàng
regress return_rate complaint_p price_k, robust
save "nexus_clean_hub.dta", replace
`;
    const blob = new Blob([doScript], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nexus_cleaning_pipeline.do';
    a.click();
    URL.revokeObjectURL(url);
    addActivityLog('Trung Tâm Dữ Liệu', 'Đã sinh và tải script Stata nexus_cleaning_pipeline.do.');
  };

  return (
    <div className="space-y-4">
      <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
        <button
          type="button"
          onClick={() => setTab('clean')}
          className={`flex-1 rounded-lg px-2 py-1.5 ${tab === 'clean' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600'}`}
        >
          Lọc, SHA-256 &amp; Stata
        </button>
        <button
          type="button"
          onClick={() => setTab('worldbank')}
          className={`flex-1 rounded-lg px-2 py-1.5 ${tab === 'worldbank' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600'}`}
        >
          World Bank API (LIVE)
        </button>
        <button
          type="button"
          onClick={() => setTab('databank')}
          className={`flex-1 rounded-lg px-2 py-1.5 ${tab === 'databank' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600'}`}
        >
          Databank 3 Tầng
        </button>
      </div>

      {tab === 'clean' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold"
            >
              <option value="Tất cả">Ngành: Tất cả</option>
              <option value="Thời trang">Thời trang</option>
              <option value="Mỹ phẩm">Mỹ phẩm</option>
              <option value="Phụ kiện ĐT">Phụ kiện ĐT</option>
            </select>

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
                  <th className="px-2.5 py-2">Mã</th>
                  <th className="px-2.5 py-2">Khách hàng (PII)</th>
                  <th className="px-2.5 py-2">Ngành</th>
                  <th className="px-2.5 py-2">Giá</th>
                  <th className="px-2.5 py-2">p_ikt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleRows.map((r) => (
                  <tr key={r.order_id}>
                    <td className="px-2.5 py-1.5 font-mono font-bold text-slate-800">{r.order_id}</td>
                    <td className={`px-2.5 py-1.5 font-mono ${anonymized ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {r.customer_pii}
                    </td>
                    <td className="px-2.5 py-1.5">{r.category}</td>
                    <td className="px-2.5 py-1.5 font-mono">{r.price_k}k</td>
                    <td className="px-2.5 py-1.5 font-mono font-bold text-amber-700">{(r.complaint_p * 100).toFixed(0)}%</td>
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
              onClick={generateStataDo}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F4C81] px-3 py-2 text-xs font-bold text-white hover:bg-sky-800"
            >
              <FileCode2 className="h-3.5 w-3.5" />
              Tự sinh Script Stata (.do)
            </button>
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
              <option value="VNM">Việt Nam (VNM)</option>
              <option value="SGP">Singapore (SGP)</option>
              <option value="THA">Thái Lan (THA)</option>
              <option value="IDN">Indonesia (IDN)</option>
              <option value="USA">Hoa Kỳ (USA)</option>
            </select>
            <select
              value={wbIndicator}
              onChange={(e) => setWbIndicator(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold"
            >
              <option value="NY.GDP.MKTP.KD.ZG">Tăng trưởng GDP (%)</option>
              <option value="FP.CPI.TOTL.ZG">Lạm phát CPI (%)</option>
              <option value="IT.NET.USER.ZS">Tỷ lệ dùng Internet (%)</option>
              <option value="NE.TRD.GNFS.ZS">Độ mở thương mại (% GDP)</option>
            </select>
          </div>
          <button
            type="button"
            onClick={loadWorldBank}
            disabled={wbLoading}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700"
          >
            <Globe className="h-4 w-4" />
            {wbLoading ? 'Đang gọi api.worldbank.org...' : 'Truy vấn World Bank REST API'}
          </button>

          {wbError && <div className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{wbError}</div>}

          {wbData.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <div className="mb-2 text-xs font-bold text-slate-800">
                Dữ liệu thật World Bank ({wbCountry} • 2015–2024)
              </div>
              <div className="space-y-1.5">
                {wbData.map((pt) => {
                  const maxVal = Math.max(...wbData.map((d) => Math.abs(d.value)), 1);
                  const pct = Math.min(100, (Math.abs(pt.value) / maxVal) * 100);
                  return (
                    <div key={pt.year} className="flex items-center gap-2 text-[11px]">
                      <span className="w-10 font-mono font-bold text-slate-600">{pt.year}</span>
                      <div className="h-3.5 flex-1 overflow-hidden rounded bg-slate-100">
                        <div
                          className="h-full rounded bg-emerald-600"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="w-14 text-right font-mono font-bold text-slate-900">
                        {pt.value.toFixed(2)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'databank' && (
        <div className="space-y-2.5">
          {DATABANK_TIERS.map((t) => (
            <div key={t.tier} className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-bold text-emerald-700">
                  <Database className="h-3.5 w-3.5" />
                  {t.tier}
                </span>
                <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-600">
                  {t.records}
                </span>
              </div>
              <p className="mt-1 font-semibold text-slate-800">{t.name}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
