export type StationId =
  | 'library'
  | 'drive'
  | 'datacenter'
  | 'quant'
  | 'dev'
  | 'meet';

export type RoomZone = 'quant' | 'ai';

export type UserRole = 'Quant Researcher' | 'AI Engineer' | 'Portfolio Manager' | 'Trader' | 'Open-Source Contributor';

export type AvatarAction =
  | 'idle'
  | 'walk'
  | 'sit_laptop'
  | 'read_paper'
  | 'write_paper'
  | 'experiment'
  | 'meeting';

export interface MarketSymbolConfig {
  id: string;
  label: string;
  shortName: string;
  tvSymbol: string;
  binanceSymbol?: string;
  category: 'Index' | 'Commodity' | 'Crypto' | 'Equity' | 'FX';
  priority?: boolean;
}

export const PRIORITY_SYMBOLS: MarketSymbolConfig[] = [
  {
    id: 'NDX',
    label: 'NASDAQ 100',
    shortName: 'NAS100',
    tvSymbol: 'PEPPERSTONE:NAS100',
    category: 'Index',
    priority: true,
  },
  {
    id: 'XAUUSD',
    label: 'XAU / USD (Vàng)',
    shortName: 'XAU/USD',
    tvSymbol: 'OANDA:XAUUSD',
    binanceSymbol: 'PAXGUSDT',
    category: 'Commodity',
    priority: true,
  },
  {
    id: 'BTCUSDT',
    label: 'BTC / USDT',
    shortName: 'BTC/USDT',
    tvSymbol: 'BINANCE:BTCUSDT',
    binanceSymbol: 'BTCUSDT',
    category: 'Crypto',
    priority: true,
  },
  {
    id: 'ETHUSDT',
    label: 'ETH / USDT',
    shortName: 'ETH/USDT',
    tvSymbol: 'BINANCE:ETHUSDT',
    binanceSymbol: 'ETHUSDT',
    category: 'Crypto',
  },
  {
    id: 'NVDA',
    label: 'NVIDIA (NVDA)',
    shortName: 'NVDA',
    tvSymbol: 'NASDAQ:NVDA',
    category: 'Equity',
  },
  {
    id: 'EURUSD',
    label: 'EUR / USD',
    shortName: 'EUR/USD',
    tvSymbol: 'OANDA:EURUSD',
    binanceSymbol: 'EURUSDT',
    category: 'FX',
  },
];

export interface IntegrationStatus {
  key: string;
  label: string;
  connected: boolean;
  mode: 'live' | 'demo_available' | 'unconfigured';
  env_hint: string;
  detail: string;
}

export interface HealthResponse {
  status: 'ok' | 'degraded';
  app_name: string;
  version: string;
  timestamp: string;
  sqlite_ready: boolean;
  integrations: IntegrationStatus[];
}

export interface PlayerState {
  client_id: string;
  display_name: string;
  role: UserRole;
  position: [number, number, number];
  rotation_y: number;
  active_station: StationId | null;
  avatar_color: string;
}

export interface StationConfig {
  id: StationId;
  zone: RoomZone;
  name: string;
  shortLabel: string;
  subtitle: string;
  position: [number, number, number];
  seatPosition: [number, number, number];
  seatRotationY: number;
  defaultAction: AvatarAction;
  actionLabel: string;
  color: string;
  integrationKey: string;
}

export const ACTION_META: Record<AvatarAction, { label: string; emoji: string; desc: string }> = {
  idle: { label: 'Đứng quan sát', emoji: '🧍', desc: 'Quan sát 2 gian phòng 3D' },
  walk: { label: 'Đi dạo 2 phòng', emoji: '🚶', desc: 'Di chuyển giữa Quant & AI Lab' },
  sit_laptop: { label: 'Ngồi mở Laptop', emoji: '💻', desc: 'Xem TradingView & lập trình' },
  read_paper: { label: 'Đọc báo AI/Quant', emoji: '📖', desc: 'Đọc paper khoa học & trích dẫn' },
  write_paper: { label: 'Viết bài / Spec', emoji: '✍️', desc: 'Soạn thảo nghiên cứu & chiến lược' },
  experiment: { label: 'Chạy Backtest', emoji: '🧪', desc: 'Kiểm thử chiến lược & Monte Carlo' },
  meeting: { label: 'Họp & Share màn hình', emoji: '🤝', desc: 'Thảo luận nhóm & xem chart chung' },
};

// Two connected wings:
// LEFT WING (x: -14 .. -0.5): QUANT TRADING ROOM
// RIGHT WING (x: +0.5 .. +14): AI RESEARCH & ONLINE COLLAB ROOM
export const LAB_STATIONS: StationConfig[] = [
  // === LEFT WING: QUANT TRADING ROOM ===
  {
    id: 'datacenter',
    zone: 'quant',
    name: 'Bloomberg & TradingView',
    shortLabel: 'Quant Terminal',
    subtitle: 'Bấm bất kỳ mã nào (NAS100, XAU/USD, BTC/USDT) để mở chart TradingView trực tiếp chiếu cho cả phòng',
    position: [-9.2, 0, -4.6],
    seatPosition: [-9.2, 0, -3.3],
    seatRotationY: Math.PI,
    defaultAction: 'sit_laptop',
    actionLabel: 'Mở TradingView',
    color: '#D97706',
    integrationKey: 'datacenter',
  },
  {
    id: 'quant',
    zone: 'quant',
    name: 'Trạm Backtest Engine',
    shortLabel: 'Backtest Rack',
    subtitle: 'Động cơ Backtest (Equity Curve, Sharpe, Drawdown, Monte Carlo) + xuất Colab .ipynb',
    position: [-9.2, 0, 3.6],
    seatPosition: [-9.2, 0, 4.9],
    seatRotationY: Math.PI,
    defaultAction: 'experiment',
    actionLabel: 'Chạy Backtest',
    color: '#D9480F',
    integrationKey: 'ollama',
  },
  {
    id: 'dev',
    zone: 'quant',
    name: 'Bàn Code & Mã Nguồn Mở',
    shortLabel: 'Open-Source Dev',
    subtitle: 'GitHub REST API, đóng góp giao diện AI Lab mã nguồn mở & deep-link VS Code',
    position: [-3.4, 0, 3.6],
    seatPosition: [-3.4, 0, 4.9],
    seatRotationY: Math.PI,
    defaultAction: 'sit_laptop',
    actionLabel: 'Mở Laptop code',
    color: '#4F46E5',
    integrationKey: 'github',
  },

  // === RIGHT WING: AI RESEARCH & ONLINE FRIENDS ROOM ===
  {
    id: 'library',
    zone: 'ai',
    name: 'Thư Viện AI & Papers',
    shortLabel: 'AI Research Desk',
    subtitle: 'Tìm bài báo AI & khoa học thật qua OpenAlex, CrossRef API, trích dẫn APA 7th & Google Scholar',
    position: [3.6, 0, -4.6],
    seatPosition: [3.6, 0, -3.3],
    seatRotationY: Math.PI,
    defaultAction: 'read_paper',
    actionLabel: 'Ngồi đọc báo',
    color: '#0F4C81',
    integrationKey: 'literature',
  },
  {
    id: 'drive',
    zone: 'ai',
    name: 'Kho Nghiên Cứu & Viết Bài',
    shortLabel: 'Research Vault',
    subtitle: 'Google Drive OAuth 2.0 & Trình soạn thảo bài báo / chiến lược chung cho nhóm',
    position: [9.4, 0, -4.6],
    seatPosition: [9.4, 0, -3.3],
    seatRotationY: Math.PI,
    defaultAction: 'write_paper',
    actionLabel: 'Ngồi viết bài',
    color: '#0284C7',
    integrationKey: 'drive',
  },
  {
    id: 'meet',
    zone: 'ai',
    name: 'Phòng Họp & Share Màn Hình',
    shortLabel: 'Discord Stage & Meet',
    subtitle: 'Mời bạn bè thật vào phòng, Share màn hình kiểu Discord, chiếu Chart chung & Google Meet',
    position: [6.8, 0, 3.8],
    seatPosition: [6.8, 0, 2.3],
    seatRotationY: 0,
    defaultAction: 'meeting',
    actionLabel: 'Họp & Share màn hình',
    color: '#0D9488',
    integrationKey: 'meet',
  },
];
