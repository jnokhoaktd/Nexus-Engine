import React, { useMemo, useState } from 'react';
import { Bot, Cpu, Download, ExternalLink, FlaskConical, Play } from 'lucide-react';
import { useLabStore } from '../../store/useLabStore';

export const QuantAiPanel: React.FC = () => {
  const health = useLabStore((s) => s.health);
  const addActivityLog = useLabStore((s) => s.addActivityLog);
  const setAvatarAction = useLabStore((s) => s.setAvatarAction);

  const [tab, setTab] = useState<'quant' | 'ai'>('quant');
  const [priceK, setPriceK] = useState(320);
  const [complaintP, setComplaintP] = useState(14);
  const [demand30d, setDemand30d] = useState(4200);
  const [mcSeed, setMcSeed] = useState(1);

  // Deterministic Quant Core Calculation (strictly separated from LLM!)
  const metrics = useMemo(() => {
    const p = complaintP / 100;
    const baseHwReturn = 0.085;
    const ridgeWeight = 0.62;
    const expectedReturn = Math.min(0.45, baseHwReturn + ridgeWeight * p);
    const zScore = 0.78 - (p - 0.1) * 4.4 - (priceK - 320) / 280;
    const cogsFeeMkt = priceK * 0.74;
    const returnUnitCost = 42;
    const cm = priceK - (cogsFeeMkt + expectedReturn * returnUnitCost * 2.1);
    const rarMillion = (demand30d * (priceK / 1000) * expectedReturn) / 100;
    const survival = Math.max(0.25, 0.86 - p * 1.15);
    const clvK = cm * 6.5 * survival - 85;

    // 500-scenario Monte Carlo deterministic seeded simulation
    let seed = 42 + mcSeed * 17 + Math.round(complaintP * 10);
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    const samples: number[] = [];
    for (let i = 0; i < 500; i++) {
      const z = Math.sqrt(-2 * Math.log(Math.max(1e-6, rand()))) * Math.cos(2 * Math.PI * rand());
      const shock = Math.max(0.03, expectedReturn + z * 0.032);
      samples.push((demand30d * (priceK / 1000) * shock) / 100);
    }
    samples.sort((a, b) => a - b);
    const var95 = samples[Math.floor(samples.length * 0.95)];

    const bins = Array(8).fill(0);
    const minS = samples[0];
    const maxS = samples[samples.length - 1];
    const span = Math.max(0.1, maxS - minS);
    for (const s of samples) {
      const idx = Math.min(7, Math.floor(((s - minS) / span) * 8));
      bins[idx] += 1;
    }

    return { expectedReturn, zScore, cm, rarMillion, clvK, var95, bins };
  }, [priceK, complaintP, demand30d, mcSeed]);

  const runMonteCarlo = () => {
    setAvatarAction('experiment');
    setMcSeed((n) => n + 1);
    addActivityLog(
      'Trạm Định Lượng',
      `Chạy mô phỏng 500 kịch bản Monte Carlo (p=${complaintP}% -> RaR=${metrics.rarMillion.toFixed(1)}M, VaR95=${metrics.var95.toFixed(1)}M).`
    );
  };

  const exportColabIpynb = () => {
    const nb = {
      nbformat: 4,
      nbformat_minor: 5,
      metadata: {
        kernelspec: { display_name: 'Python 3', language: 'python', name: 'python3' },
        language_info: { name: 'python' },
      },
      cells: [
        {
          cell_type: 'markdown',
          metadata: {},
          source: [
            '# NEXUS ENGINE — Quantitative Risk & CLV Notebook (HUB NCKH 2026–2027)\n',
            'Xuất trực tiếp từ **Nexus Lab 3D**. Lõi toán Python chạy hoàn toàn tách bạch khỏi LLM.\n',
          ],
        },
        {
          cell_type: 'code',
          execution_count: null,
          metadata: {},
          outputs: [],
          source: [
            'import numpy as np\n',
            `price_k = ${priceK}\n`,
            `p_ikt = ${complaintP / 100}\n`,
            `demand_30d = ${demand30d}\n`,
            'r_hw = 0.085\n',
            'w_ridge = 0.62\n',
            'expected_r = r_hw + w_ridge * p_ikt\n',
            'cm_i = price_k - (price_k * 0.74 + expected_r * 42 * 2.1)\n',
            'rar_m = (demand_30d * (price_k / 1000) * expected_r) / 100\n',
            'print(f"Expected Return: {expected_r:.2%}")\n',
            'print(f"CM_i: {cm_i:.2f}k VND | RaR (30d): {rar_m:.2f}M VND")\n',
          ],
        },
      ],
    };
    const blob = new Blob([JSON.stringify(nb, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Nexus_Engine_Quant_Lab.ipynb';
    a.click();
    URL.revokeObjectURL(url);
    addActivityLog('Trạm Định Lượng', 'Đã xuất notebook Nexus_Engine_Quant_Lab.ipynb cho Google Colab.');
  };

  const exportHandoff = () => {
    const md = `# HANDOFF.md — Bàn giao từ Nexus Lab 3D\n\n- **Tham số thực nghiệm hiện tại:** P=${priceK}k, p_{i,k,t}=${complaintP}%, D_30d=${demand30d}\n- **Kết quả Lõi Toán Xác Định:** CM_i=${metrics.cm.toFixed(1)}k, Z_{i,t}=${metrics.zScore.toFixed(2)}, RaR=${metrics.rarMillion.toFixed(1)}M, VaR95=${metrics.var95.toFixed(1)}M, CLV_j=${metrics.clvK.toFixed(0)}k\n- **Ghi chú:** Sử dụng để chuyển tiếp cho Google Antigravity hoặc Claude.\n`;
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'HANDOFF.md';
    a.click();
    URL.revokeObjectURL(url);
    addActivityLog('AI Hub', 'Đã xuất file bàn giao HANDOFF.md.');
  };

  const ollama = health?.integrations.find((i) => i.key === 'ollama');
  const cloudAi = health?.integrations.find((i) => i.key === 'gemini_claude');

  return (
    <div className="space-y-4">
      <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
        <button
          type="button"
          onClick={() => setTab('quant')}
          className={`flex-1 rounded-lg px-2 py-1.5 ${tab === 'quant' ? 'bg-white text-[#D9480F] shadow-sm' : 'text-slate-600'}`}
        >
          Lõi Toán &amp; Thí Nghiệm
        </button>
        <button
          type="button"
          onClick={() => setTab('ai')}
          className={`flex-1 rounded-lg px-2 py-1.5 ${tab === 'ai' ? 'bg-white text-[#D9480F] shadow-sm' : 'text-slate-600'}`}
        >
          AI Hub, Colab &amp; Handoff
        </button>
      </div>

      {tab === 'quant' ? (
        <div className="space-y-3">
          <div className="rounded-xl border border-orange-200 bg-orange-50/70 p-3 text-xs">
            <div className="flex items-center justify-between font-bold text-[#D9480F]">
              <span className="inline-flex items-center gap-1.5">
                <Cpu className="h-4 w-4" />
                Tường lửa chống ảo giác số học LLM
              </span>
              <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px]">DETERMINISTIC</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-700">
              Mọi phép tính CMᵢ, Zᵢ,ₜ, Holt-Winters + Δp → RaR, CLV &amp; Monte Carlo chạy hoàn toàn tách bạch khỏi LLM.
            </p>
          </div>

          {/* Interactive Experiment Sliders */}
          <div className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-3 text-xs">
            <div>
              <div className="flex justify-between font-bold">
                <span>Phàn nàn khía cạnh p_ikt (5% → 35%)</span>
                <span className="font-mono text-[#D9480F]">{complaintP}%</span>
              </div>
              <input
                type="range"
                min={5}
                max={35}
                step={1}
                value={complaintP}
                onChange={(e) => {
                  setComplaintP(Number(e.target.value));
                  setAvatarAction('experiment');
                }}
                className="mt-1 w-full accent-[#D9480F]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-semibold text-slate-600">Giá bán Pᵢ (nghìn VNĐ)</label>
                <input
                  type="number"
                  value={priceK}
                  onChange={(e) => setPriceK(Math.max(50, Number(e.target.value)))}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1 font-mono font-bold"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-600">Cầu dự báo 30d (đơn)</label>
                <input
                  type="number"
                  value={demand30d}
                  onChange={(e) => setDemand30d(Math.max(100, Number(e.target.value)))}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1 font-mono font-bold"
                />
              </div>
            </div>
          </div>

          {/* Live Output Metrics */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl border border-slate-200 bg-white p-2.5">
              <div className="text-[11px] text-slate-500">Lãi đóng góp CMᵢ</div>
              <div className={`font-mono text-lg font-extrabold ${metrics.cm >= 30 ? 'text-emerald-700' : 'text-rose-600'}`}>
                {metrics.cm.toFixed(1)}k
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-2.5">
              <div className="text-[11px] text-slate-500">Doanh thu rủi ro RaR</div>
              <div className="font-mono text-lg font-extrabold text-[#D9480F]">{metrics.rarMillion.toFixed(1)}M</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-2.5">
              <div className="text-[11px] text-slate-500">Định vị Zᵢ,ₜ / CLVⱼ</div>
              <div className="font-mono text-base font-extrabold text-[#0F4C81]">
                {metrics.zScore >= 0 ? '+' : ''}{metrics.zScore.toFixed(2)} • {metrics.clvK.toFixed(0)}k
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-2.5">
              <div className="text-[11px] text-slate-500">Monte Carlo VaR 95%</div>
              <div className="font-mono text-base font-extrabold text-amber-700">{metrics.var95.toFixed(1)}M</div>
            </div>
          </div>

          {/* Monte Carlo Histogram */}
          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-bold text-slate-800">
                <FlaskConical className="h-3.5 w-3.5 text-[#D9480F]" />
                Phân phối 500 kịch bản Monte Carlo (RaR)
              </span>
              <button
                type="button"
                onClick={runMonteCarlo}
                className="inline-flex items-center gap-1 rounded-lg bg-[#D9480F] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-orange-700"
              >
                <Play className="h-3 w-3" />
                Chạy lại
              </button>
            </div>
            <div className="flex h-20 items-end gap-1.5 pt-2">
              {metrics.bins.map((count, i) => {
                const maxB = Math.max(...metrics.bins, 1);
                const hPct = Math.max(8, (count / maxB) * 100);
                return (
                  <div
                    key={i}
                    className="flex-1 rounded-t bg-gradient-to-t from-[#D9480F] to-amber-400 transition-all"
                    style={{ height: `${hPct}%` }}
                    title={`Nhóm ${i + 1}: ${count} kịch bản`}
                  />
                );
              })}
            </div>
            <div className="mt-2 flex justify-between font-mono text-[10px] text-slate-500">
              <span>Kiểm định mẫu [DEMO]: κ = 0.84</span>
              <span>ADF p &lt; 0.01 • DM p &lt; 0.01</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 text-xs">
          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            <div className="flex items-center justify-between font-bold text-slate-900">
              <span className="inline-flex items-center gap-1.5">
                <Bot className="h-4 w-4 text-emerald-600" />
                Local AI — Ollama 4-bit (Luật 91/2025/QH15)
              </span>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${ollama?.connected ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}`}>
                {ollama?.connected ? 'ĐANG CHẠY' : 'CHƯA KẾT NỐI'}
              </span>
            </div>
            <p className="mt-1 text-slate-600">
              Bắt buộc dùng cho dữ liệu nội bộ SMEs chưa ẩn danh. Cấu hình 1 dòng:
            </p>
            <code className="mt-1 block rounded bg-slate-50 p-2 font-mono text-[11px]">
              OLLAMA_BASE_URL=http://localhost:11434
            </code>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            <div className="flex items-center justify-between font-bold text-slate-900">
              <span>Cloud AI — Gemini / Claude API</span>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${cloudAi?.connected ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}`}>
                {cloudAi?.connected ? 'ĐÃ CẤU HÌNH' : 'CHƯA KẾT NỐI'}
              </span>
            </div>
            <code className="mt-1.5 block rounded bg-slate-50 p-2 font-mono text-[11px]">
              GEMINI_API_KEY=... hoặc ANTHROPIC_API_KEY=...
            </code>
          </div>

          <div className="grid grid-cols-1 gap-2">
            <button
              type="button"
              onClick={exportColabIpynb}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F4C81] px-3 py-2.5 font-bold text-white hover:bg-sky-800"
            >
              <Download className="h-4 w-4" />
              Xuất Notebook .ipynb (Google Colab)
            </button>
            <a
              href="https://colab.research.google.com/#create=true"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 font-bold text-amber-900 hover:bg-amber-100"
            >
              Mở Google Colab (Upload file .ipynb vừa tải)
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={exportHandoff}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 font-bold text-slate-800 hover:bg-slate-50"
            >
              <Download className="h-4 w-4" />
              Xuất Handoff Prompt (HANDOFF.md)
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
