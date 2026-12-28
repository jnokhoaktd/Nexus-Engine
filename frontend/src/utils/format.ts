export function formatVnd(v: number): string {
  if (!Number.isFinite(v)) return '0₫';
  return `${Math.round(v).toLocaleString('vi-VN')}₫`;
}

export function formatVndCompact(v: number): string {
  if (!Number.isFinite(v)) return '0₫';
  const abs = Math.abs(v);
  const sign = v < 0 ? '-' : '';
  if (abs >= 1e9) return `${sign}${(abs / 1e9).toFixed(2)} tỷ`;
  if (abs >= 1e6) return `${sign}${(abs / 1e6).toFixed(1)} tr`;
  if (abs >= 1e3) return `${sign}${(abs / 1e3).toFixed(0)}k`;
  return `${sign}${Math.round(abs)}₫`;
}

export function formatPct(ratio: number, decimals = 1): string {
  if (!Number.isFinite(ratio)) return '0%';
  return `${(ratio * 100).toFixed(decimals)}%`;
}

export function formatSigned(v: number, decimals = 2): string {
  if (!Number.isFinite(v)) return '0.00';
  return `${v >= 0 ? '+' : ''}${v.toFixed(decimals)}`;
}

export function getGuideUrl(): string {
  if (typeof window === 'undefined') return '/guide';
  const p = window.location.pathname;
  if (p.includes('/Nexus-Engine/nexus') || p.includes('/Nexus-Engine/lab') || p.includes('/Nexus-Engine/hybrid')) {
    return '../guide/';
  }
  if (p.includes('/Nexus-Engine')) {
    return './guide/';
  }
  return '/guide';
}
