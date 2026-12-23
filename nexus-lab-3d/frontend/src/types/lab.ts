export type StationId =
  | 'library'
  | 'drive'
  | 'datacenter'
  | 'quant'
  | 'dev'
  | 'meet';

export type UserRole = 'Chủ nhiệm' | 'Đồng tác giả' | 'GVHD' | 'Khách mời';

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
  idle: { label: 'Đứng nghỉ', emoji: '🧍', desc: 'Quan sát phòng Lab 3D' },
  walk: { label: 'Đi dạo', emoji: '🚶', desc: 'Di chuyển giữa các trạm' },
  sit_laptop: { label: 'Ngồi mở Laptop', emoji: '💻', desc: 'Gõ code & kiểm tra dữ liệu' },
  read_paper: { label: 'Ngồi đọc báo', emoji: '📖', desc: 'Đọc bài báo khoa học & trích dẫn' },
  write_paper: { label: 'Viết bài NCKH', emoji: '✍️', desc: 'Soạn đề cương & bản thảo JABES' },
  experiment: { label: 'Làm thí nghiệm', emoji: '🧪', desc: 'Chạy mô phỏng định lượng & AI' },
  meeting: { label: 'Họp & Thảo luận', emoji: '🤝', desc: 'Trao đổi nhóm nghiên cứu HUB' },
};

export const LAB_STATIONS: StationConfig[] = [
  {
    id: 'library',
    name: 'Bàn Đọc Bài Báo',
    shortLabel: 'Library Desk',
    subtitle: 'Tìm bài báo thật qua OpenAlex & CrossRef API, trích dẫn APA 7th & Google Scholar',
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
    name: 'Tủ Hồ Sơ & Tài Liệu',
    shortLabel: 'Drive Station',
    subtitle: 'Google Drive OAuth 2.0 ("Nexus -nckh") & Trình soạn thảo đề cương NCKH',
    position: [0, 0, -6.1],
    seatPosition: [0, 0, -4.85],
    seatRotationY: Math.PI,
    defaultAction: 'write_paper',
    actionLabel: 'Ngồi viết bài',
    color: '#0284C7',
    integrationKey: 'drive',
  },
  {
    id: 'datacenter',
    name: 'Trung Tâm Dữ Liệu',
    shortLabel: 'Data Center',
    subtitle: 'Databank 3 tầng, World Bank REST API thật, ẩn danh SHA-256 & Cầu nối Excel/Stata',
    position: [7.4, 0, -4.8],
    seatPosition: [7.4, 0, -3.55],
    seatRotationY: Math.PI,
    defaultAction: 'sit_laptop',
    actionLabel: 'Ngồi mở Laptop',
    color: '#059669',
    integrationKey: 'datacenter',
  },
  {
    id: 'quant',
    name: 'Trạm Định Lượng & AI Hub',
    shortLabel: 'AI & Quant Rack',
    subtitle: 'Lõi toán độc lập (CMᵢ, Zᵢ,ₜ, RaR, CLV, Monte Carlo), Ollama 4-bit & Xuất Colab .ipynb',
    position: [-7.4, 0, 3.4],
    seatPosition: [-7.4, 0, 4.65],
    seatRotationY: Math.PI,
    defaultAction: 'experiment',
    actionLabel: 'Làm thí nghiệm',
    color: '#D9480F',
    integrationKey: 'ollama',
  },
  {
    id: 'dev',
    name: 'Bàn Lập Trình',
    shortLabel: 'Dev Desk',
    subtitle: 'GitHub REST API thật (jnokhoaktd), GitHub Actions & Deep-link VS Code',
    position: [7.4, 0, 3.4],
    seatPosition: [7.4, 0, 4.65],
    seatRotationY: Math.PI,
    defaultAction: 'sit_laptop',
    actionLabel: 'Mở Laptop lập trình',
    color: '#4F46E5',
    integrationKey: 'github',
  },
  {
    id: 'meet',
    name: 'Phòng Họp & Kết Bạn',
    shortLabel: 'Meet & Collab Lounge',
    subtitle: 'Cộng sự nghiên cứu, link mời phòng, Google Meet & Bảng trắng biên bản họp',
    position: [0, 0, 6.2],
    seatPosition: [0, 0, 4.8],
    seatRotationY: 0,
    defaultAction: 'meeting',
    actionLabel: 'Ngồi họp nhóm',
    color: '#0D9488',
    integrationKey: 'meet',
  },
];
