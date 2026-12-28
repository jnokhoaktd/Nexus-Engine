import type {
  DatasetSummaryItem,
  FeePreset,
  HybridSyncResponse,
  QuantOverviewResponse,
  StressTestParamsPayload,
} from '../types/nexus';

// Strictly relative `/api/...` paths (zero hardcoded localhost or `/nexus` URLs!)
function getHeaders(extra?: Record<string, string>): Record<string, string> {
  const apiKey = typeof window !== 'undefined' ? window.localStorage.getItem('nexus_api_key') || '' : '';
  return {
    ...(apiKey ? { 'X-Nexus-Api-Key': apiKey } : {}),
    ...(extra || {}),
  };
}

export async function fetchHealth() {
  const res = await fetch('/api/health', { headers: getHeaders() });
  if (!res.ok) throw new Error(`Health check failed (${res.status})`);
  return res.json();
}

export async function fetchDatasets(): Promise<{ datasets: DatasetSummaryItem[]; fee_presets: FeePreset[] }> {
  const res = await fetch('/api/datasets', { headers: getHeaders() });
  if (!res.ok) throw new Error(`Không tải được danh mục bộ dữ liệu (${res.status})`);
  return res.json();
}

export async function runQuantStressTest(params: StressTestParamsPayload): Promise<QuantOverviewResponse> {
  const res = await fetch('/api/quant/stress-test', {
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `Quant Engine error (${res.status})`);
  }
  return res.json();
}

export async function uploadSellerDataset(file: File): Promise<{
  status: string;
  dataset_id: string;
  upload_report: Record<string, any>;
  overview: QuantOverviewResponse;
}> {
  const form = new FormData();
  form.append('file', file);
  const res = await fetch('/api/datasets/upload', {
    method: 'POST',
    headers: getHeaders(),
    body: form,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `Upload failed (${res.status})`);
  }
  return res.json();
}

export async function fetchPrivacyBeforeAfter() {
  const res = await fetch('/api/privacy/demo', { headers: getHeaders() });
  if (!res.ok) throw new Error(`Privacy demo failed (${res.status})`);
  return res.json();
}

export async function runAbsaSensor(text: string, rating?: number) {
  const res = await fetch('/api/absa/sensor', {
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ text, rating, prefer_ollama: true }),
  });
  if (!res.ok) throw new Error(`ABSA sensor failed (${res.status})`);
  return res.json();
}

export async function exportVerifiedArtifact(
  fmt: 'csv' | 'json' | 'report',
  params: StressTestParamsPayload
): Promise<{ blob: Blob; filename: string; certId: string }> {
  const res = await fetch(`/api/export/${fmt}`, {
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const msg =
      typeof err.detail === 'object' && err.detail?.message
        ? err.detail.message
        : err.detail || `Export blocked (${res.status})`;
    throw new Error(msg);
  }
  const certId = res.headers.get('X-Nexus-QAQC-Cert') || 'VERIFIED';
  const blob = await res.blob();
  const ext = fmt === 'report' ? 'html' : fmt;
  return { blob, filename: `nexus_${fmt}_${certId}.${ext}`, certId };
}

// Preserved Hybrid Hub API calls (relative `/api/v1/...`)
export async function fetchHybridDashboardSync(): Promise<HybridSyncResponse> {
  const res = await fetch('/api/v1/hybrid/dashboard-sync', { headers: getHeaders() });
  if (!res.ok) throw new Error(`Hybrid sync failed (${res.status})`);
  return res.json();
}

export async function addWatchlistProduct(payload: {
  sku_group: string;
  platform: string;
  title: string;
  current_price: number;
  rating: number;
  sold_count: number;
  product_url?: string;
}) {
  const res = await fetch('/api/v1/watchlist/capture', {
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ ...payload, source: 'spatial_ui_manual' }),
  });
  if (!res.ok) throw new Error(`Lưu Watchlist thất bại (${res.status})`);
  return res.json();
}

export async function deleteWatchlistItem(id: number) {
  const res = await fetch(`/api/v1/watchlist/${id}`, {
    method: 'DELETE',
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error(`Xóa Watchlist thất bại (${res.status})`);
  return res.json();
}

export async function generateCustomerReply(text: string, rating?: number) {
  const res = await fetch('/api/v1/chatbot/customer-reply', {
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ text, rating }),
  });
  if (!res.ok) throw new Error(`CSKH AI lỗi (${res.status})`);
  return res.json();
}

export async function fetchVietnamTrends() {
  const res = await fetch('/api/v1/trends/vietnam?limit=10', { headers: getHeaders() });
  if (!res.ok) throw new Error(`Trends lỗi (${res.status})`);
  return res.json();
}
