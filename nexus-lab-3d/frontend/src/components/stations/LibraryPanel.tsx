import React, { useEffect, useState } from 'react';
import { Bookmark, Check, Copy, ExternalLink, Search, Trash2 } from 'lucide-react';
import { useLabStore } from '../../store/useLabStore';

interface PaperResult {
  id: string;
  source: 'OpenAlex' | 'CrossRef';
  title: string;
  authors: string[];
  year: number | null;
  venue: string;
  abstract: string;
  url: string;
  apa7: string;
}

const STORAGE_KEY = 'nexus_lab_saved_papers_v1';

function reconstructAbstract(inverted?: Record<string, number[]> | null): string {
  if (!inverted) return 'Không có tóm tắt mở (mở link DOI/PDF để xem bản đầy đủ).';
  const words: [number, string][] = [];
  for (const [word, positions] of Object.entries(inverted)) {
    for (const pos of positions) words.push([pos, word]);
  }
  words.sort((a, b) => a[0] - b[0]);
  const text = words.map((w) => w[1]).join(' ');
  return text.length > 260 ? `${text.slice(0, 260)}...` : text;
}

function buildApa7(authors: string[], year: number | null, title: string, venue: string, url: string): string {
  const a = authors.length === 0 ? 'Unknown Author' : authors.slice(0, 3).join(', ') + (authors.length > 3 ? ', et al.' : '');
  return `${a} (${year ?? 'n.d.'}). ${title}. ${venue}. ${url}`;
}

export const LibraryPanel: React.FC = () => {
  const addActivityLog = useLabStore((s) => s.addActivityLog);
  const [query, setQuery] = useState('quantitative trading reinforcement learning transformer volatility');
  const [source, setSource] = useState<'openalex' | 'crossref'>('openalex');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<PaperResult[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [tab, setTab] = useState<'search' | 'saved'>('search');
  const [saved, setSaved] = useState<PaperResult[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as PaperResult[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    } catch {
      // ignore storage quota
    }
  }, [saved]);

  const handleSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const q = query.trim();
    if (!q) return;
    setLoading(true);
    setError(null);
    try {
      if (source === 'openalex') {
        const resp = await fetch(
          `https://api.openalex.org/works?search=${encodeURIComponent(q)}&per-page=6&sort=cited_by_count:desc`
        );
        if (!resp.ok) throw new Error(`OpenAlex HTTP ${resp.status}`);
        const json = await resp.json();
        const mapped: PaperResult[] = (json.results || []).map((w: any) => {
          const authors = (w.authorships || []).map((a: any) => a.author?.display_name).filter(Boolean);
          const venue = w.primary_location?.source?.display_name || 'OpenAlex Journal';
          const url = w.open_access?.oa_url || w.doi || w.id || '';
          const title = w.display_name || 'Untitled';
          const year = w.publication_year ?? null;
          return {
            id: String(w.id),
            source: 'OpenAlex',
            title,
            authors,
            year,
            venue,
            abstract: reconstructAbstract(w.abstract_inverted_index),
            url,
            apa7: buildApa7(authors, year, title, venue, url),
          };
        });
        setResults(mapped);
        addActivityLog('Bàn Đọc Bài Báo', `Tra cứu OpenAlex "${q}" (${mapped.length} bài báo thật).`);
      } else {
        const resp = await fetch(
          `https://api.crossref.org/works?query=${encodeURIComponent(q)}&rows=6`
        );
        if (!resp.ok) throw new Error(`CrossRef HTTP ${resp.status}`);
        const json = await resp.json();
        const mapped: PaperResult[] = (json.message?.items || []).map((it: any) => {
          const authors = (it.author || []).map((a: any) => `${a.family || ''} ${a.given || ''}`.trim()).filter(Boolean);
          const title = Array.isArray(it.title) ? it.title[0] : 'Untitled';
          const venue = Array.isArray(it['container-title']) ? it['container-title'][0] || 'CrossRef' : 'CrossRef';
          const year = it.issued?.['date-parts']?.[0]?.[0] ?? null;
          const url = it.URL || (it.DOI ? `https://doi.org/${it.DOI}` : '');
          return {
            id: String(it.DOI || title),
            source: 'CrossRef',
            title,
            authors,
            year,
            venue,
            abstract: it.abstract
              ? String(it.abstract).replace(/<[^>]+>/g, '').slice(0, 260)
              : 'Mở đường dẫn DOI để xem bản gốc trên nhà xuất bản.',
            url,
            apa7: buildApa7(authors, year, title, venue, url),
          };
        });
        setResults(mapped);
        addActivityLog('Bàn Đọc Bài Báo', `Tra cứu CrossRef "${q}" (${mapped.length} bài báo thật).`);
      }
    } catch (err: any) {
      setError(`Không thể kết nối API học thuật: ${err?.message || 'Lỗi mạng'}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleSearch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const copyApa = async (paper: PaperResult) => {
    try {
      await navigator.clipboard.writeText(paper.apa7);
      setCopiedId(paper.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const toggleSave = (paper: PaperResult) => {
    setSaved((prev) => {
      const exists = prev.some((p) => p.id === paper.id);
      if (exists) return prev.filter((p) => p.id !== paper.id);
      addActivityLog('Bàn Đọc Bài Báo', `Đã lưu bài "${paper.title.slice(0, 48)}..."`);
      return [paper, ...prev];
    });
  };

  const scholarUrl = `https://scholar.google.com/scholar?q=${encodeURIComponent(query)}`;

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => setTab('search')}
            className={`rounded-lg px-3 py-1.5 ${tab === 'search' ? 'bg-white text-[#0F4C81] shadow-sm' : 'text-slate-600'}`}
          >
            Tìm API thật (OpenAlex / CrossRef)
          </button>
          <button
            type="button"
            onClick={() => setTab('saved')}
            className={`rounded-lg px-3 py-1.5 ${tab === 'saved' ? 'bg-white text-[#0F4C81] shadow-sm' : 'text-slate-600'}`}
          >
            Thư viện đã lưu ({saved.length})
          </button>
        </div>

        <a
          href={scholarUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-xs font-bold text-[#0F4C81] hover:bg-sky-100"
        >
          Google Scholar
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      {tab === 'search' ? (
        <>
          <form onSubmit={handleSearch} className="space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Nhập từ khóa nghiên cứu (VD: Holt-Winters, CLV, ABSA)..."
                className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-[#0F4C81]"
              />
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F4C81] px-3.5 py-2 text-xs font-bold text-white hover:bg-sky-800 disabled:opacity-60"
              >
                <Search className="h-3.5 w-3.5" />
                {loading ? 'Đang tìm...' : 'Tìm thật'}
              </button>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-slate-500">Nguồn API:</span>
              <button
                type="button"
                onClick={() => setSource('openalex')}
                className={`rounded-lg px-2.5 py-1 font-semibold ${source === 'openalex' ? 'bg-[#0F4C81] text-white' : 'bg-slate-100 text-slate-600'}`}
              >
                OpenAlex (LIVE)
              </button>
              <button
                type="button"
                onClick={() => setSource('crossref')}
                className={`rounded-lg px-2.5 py-1 font-semibold ${source === 'crossref' ? 'bg-[#0F4C81] text-white' : 'bg-slate-100 text-slate-600'}`}
              >
                CrossRef DOI (LIVE)
              </button>
            </div>
          </form>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div className="space-y-3">
            {results.map((p) => {
              const isSaved = saved.some((s) => s.id === p.id);
              return (
                <article key={p.id} className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="rounded bg-sky-50 px-2 py-0.5 font-mono font-bold text-[#0F4C81]">
                      {p.source} • {p.year ?? 'n.d.'}
                    </span>
                    <span className="truncate font-medium text-slate-500">{p.venue}</span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-bold leading-snug text-slate-900">{p.title}</h3>
                  <p className="mt-1 text-[11px] font-semibold text-slate-600">
                    {p.authors.slice(0, 4).join(', ') || 'Chưa rõ tác giả'}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{p.abstract}</p>

                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => copyApa(p)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:border-sky-400 hover:text-[#0F4C81]"
                    >
                      {copiedId === p.id ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedId === p.id ? 'Đã chép APA 7th' : 'Copy APA 7th'}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleSave(p)}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                        isSaved
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <Bookmark className="h-3.5 w-3.5" />
                      {isSaved ? 'Đã lưu' : 'Lưu thư viện'}
                    </button>
                    {p.url && (
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-[#0F4C81] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-sky-800"
                      >
                        Mở PDF / DOI
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </>
      ) : (
        <div className="space-y-2.5">
          {saved.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500">
              Chưa có bài báo nào trong thư viện. Hãy bấm "Lưu thư viện" từ kết quả tìm kiếm!
            </p>
          ) : (
            saved.map((p) => (
              <div key={p.id} className="rounded-xl border border-slate-200 bg-white p-3 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div className="font-bold text-slate-900">{p.title}</div>
                  <button
                    type="button"
                    onClick={() => toggleSave(p)}
                    className="text-slate-400 hover:text-rose-600"
                    title="Xóa khỏi thư viện"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-1.5 rounded bg-slate-50 p-2 font-mono text-[11px] text-slate-700">{p.apa7}</p>
                <button
                  type="button"
                  onClick={() => copyApa(p)}
                  className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-[#0F4C81]"
                >
                  <Copy className="h-3 w-3" />
                  {copiedId === p.id ? 'Đã copy!' : 'Copy trích dẫn APA 7th'}
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
