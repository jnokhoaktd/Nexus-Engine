export type StationId =
  | 'library'
  | 'drive'
  | 'datacenter'
  | 'quant'
  | 'dev'
  | 'meet';

export type UserRole = 'Quant Researcher' | 'AI Engineer' | 'Portfolio Manager' | 'Trader';

export type AvatarAction =
  | 'idle'
  | 'walk'
  | 'sit_laptop'
  | 'read_paper'
  | 'write_paper'
  | 'experiment'
  | 'meeting';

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
  idle: { label: 'Đứng quan sát', emoji: '🧍', desc: 'Quan sát sàn Quant & AI Lab' },
  walk: { label: 'Đi dạo Lab', emoji: '🚶', desc: 'Di chuyển giữa các trạm' },
  sit_laptop: { label: 'Ngồi mở Laptop', emoji: '💻', desc: 'Viết bot & theo dõi Terminal' },
  read_paper: { label: 'Đọc báo AI/Quant', emoji: '📖', desc: 'Nghiên cứu paper ML & Alpha' },
  write_paper: { label: 'Viết chiến lược', emoji: '✍️', desc: 'Ghi chép Research Note & Alpha Spec' },
  experiment: { label: 'Chạy Backtest', emoji: '🧪', desc: 'Kiểm thử chiến lược & Monte Carlo' },
  meeting: { label: 'Thảo luận Desk', emoji: '🤝', desc: 'Họp nhóm giao dịch & quản trị rủi ro' },
};

export const LAB_STATIONS: StationConfig[] = [
  {
    id: 'datacenter',
    name: 'Bảng Bloomberg & Dữ Liệu',
    shortLabel: 'Bloomberg Terminal',
    subtitle: 'Bảng giá thị trường trực tiếp, World Bank Macro API, làm sạch SHA-256 & Stata .do',
    position: [7.4, 0, -4.8],
    seatPosition: [7.4, 0, -3.55],
    seatRotationY: Math.PI,
    defaultAction: 'sit_laptop',
    actionLabel: 'Mở Bloomberg',
    color: '#D97706',
    integrationKey: 'datacenter',
  },
  {
    id: 'quant',
    name: 'Trạm Backtest & AI Engine',
    shortLabel: 'Backtest & AI Rack',
    subtitle: 'Động cơ Backtest (Equity Curve, Sharpe, Drawdown, Monte Carlo) + AI Hub & Colab',
    position: [-7.4, 0, 3.4],
    seatPosition: [-7.4, 0, 4.65],
    seatRotationY: Math.PI,
    defaultAction: 'experiment',
    actionLabel: 'Chạy Backtest',
    color: '#D9480F',
    integrationKey: 'ollama',
  },
  {
    id: 'library',
    name: 'Thư Viện AI & Quant Papers',
    shortLabel: 'AI Research Desk',
    subtitle: 'Tìm bài báo AI / Quantitative Finance thật qua OpenAlex & CrossRef API + APA 7th',
    position: [-7.4, 0, -4.8],
    seatPosition: [-7.4, 0, -3.55],
    seatRotationY: Math.PI,
    defaultAction: 'read_paper',
    actionLabel: 'Ngồi đọc báo',
    color: '#0F4C81',
    integrationKey: 'literature',
  },
  {
    id: 'drive',
    name: 'Kho Chiến Lược & Tài Liệu',
    shortLabel: 'Strategy Vault',
    subtitle: 'Quản lý tài liệu Google Drive OAuth 2.0 & Trình viết Strategy Memo / Alpha Spec',
    position: [0, 0, -6.1],
    seatPosition: [0, 0, -4.85],
    seatRotationY: Math.PI,
    defaultAction: 'write_paper',
    actionLabel: 'Viết chiến lược',
    color: '#0284C7',
    integrationKey: 'drive',
  },
  {
    id: 'dev',
    name: 'Bàn Lập Trình Algo',
    shortLabel: 'Algo Dev Desk',
    subtitle: 'GitHub REST API thật, theo dõi CI/CD Actions, deep-link VS Code & Nhật ký hệ thống',
    position: [7.4, 0, 3.4],
    seatPosition: [7.4, 0, 4.65],
    seatRotationY: Math.PI,
    defaultAction: 'sit_laptop',
    actionLabel: 'Mở Laptop code',
    color: '#4F46E5',
    integrationKey: 'github',
  },
  {
    id: 'meet',
    name: 'Sàn Giao Dịch & Phòng Họp',
    shortLabel: 'Trading Lounge',
    subtitle: 'Kết nối cộng sự Quant/AI, link mời phòng, Google Meet & Bảng trắng nhận định thị trường',
    position: [0, 0, 6.2],
    seatPosition: [0, 0, 4.8],
    seatRotationY: 0,
    defaultAction: 'meeting',
    actionLabel: 'Họp Trading Desk',
    color: '#0D9488',
    integrationKey: 'meet',
  },
];
