export type StationId =
  | 'library'
  | 'drive'
  | 'datacenter'
  | 'quant'
  | 'dev'
  | 'meet';

export type UserRole = 'Chủ nhiệm' | 'Đồng tác giả' | 'GVHD' | 'Khách mời';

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
  color: string;
  integrationKey: string;
  phaseTarget: string;
  capabilities: string[];
}

export const LAB_STATIONS: StationConfig[] = [
  {
    id: 'library',
    name: 'Bàn Đọc Bài Báo',
    shortLabel: 'Library Desk',
    subtitle: 'Tìm kiếm học thuật OpenAlex, Semantic Scholar, CrossRef & trích dẫn APA 7th',
    position: [-7.5, 0, -5.0],
    color: '#0F4C81',
    integrationKey: 'literature',
    phaseTarget: 'Phase 2',
    capabilities: [
      'Tìm bài báo thật qua OpenAlex, Semantic Scholar, CrossRef API',
      'Xem abstract, link PDF mở & trích dẫn APA 7th copy 1 click',
      'Lưu thư mục cá nhân vào SQLite + nút mở Google Scholar',
    ],
  },
  {
    id: 'drive',
    name: 'Tủ Hồ Sơ & Tài Liệu',
    shortLabel: 'Drive Station',
    subtitle: 'Kết nối Google Drive OAuth 2.0 tới thư mục "Nexus -nckh"',
    position: [0, 0, -6.2],
    color: '#0284C7',
    integrationKey: 'drive',
    phaseTarget: 'Phase 2',
    capabilities: [
      'Kết nối Google Drive API (OAuth 2.0) qua GOOGLE_DRIVE_FOLDER_NAME',
      'Xem danh sách, tìm kiếm, tải/upload tài liệu đề cương & kịch bản',
      'Không hardcode Folder ID thật trong mã nguồn',
    ],
  },
  {
    id: 'datacenter',
    name: 'Trung Tâm Dữ Liệu',
    shortLabel: 'Data Center',
    subtitle: 'Databank 3 tầng, World Bank API, ẩn danh SHA-256 & Cầu nối Excel/Stata',
    position: [7.5, 0, -5.0],
    color: '#059669',
    integrationKey: 'datacenter',
    phaseTarget: 'Phase 3',
    capabilities: [
      'Quản lý Databank 3 tầng (Olist, Online Retail II, UIT-ViSFD, VLSP, Shopee/TikTok, MT5)',
      'Truy vấn World Bank DataBank REST API + Bộ lọc trực quan & ẩn danh SHA-256',
      'Nhập/xuất .xlsx, .csv, .dta và tự động sinh script Stata .do',
    ],
  },
  {
    id: 'quant',
    name: 'Trạm Định Lượng & AI Hub',
    shortLabel: 'AI & Quant Rack',
    subtitle: 'Lõi toán Python độc lập + Ollama Local 4-bit + Gemini/Claude + Colab',
    position: [-7.5, 0, 3.5],
    color: '#D9480F',
    integrationKey: 'ollama',
    phaseTarget: 'Phase 4',
    capabilities: [
      'Lõi toán Python độc lập: CMᵢ, Zᵢ,ₜ, Holt-Winters + Δp -> RaR, CLV, ADF, Hurst, DM, Kappa, Monte Carlo',
      'Ollama cục bộ (http://localhost:11434) tuân thủ Luật BVDLCN 91/2025/QH15',
      'Xuất notebook .ipynb mở Google Colab + Handoff Prompt HANDOFF.md',
    ],
  },
  {
    id: 'dev',
    name: 'Bàn Lập Trình',
    shortLabel: 'Dev Desk',
    subtitle: 'GitHub REST API (jnokhoaktd) + Deep-link VS Code + Log thực thi',
    position: [7.5, 0, 3.5],
    color: '#4F46E5',
    integrationKey: 'github',
    phaseTarget: 'Phase 5',
    capabilities: [
      'Theo dõi repo, commit, GitHub Actions qua GitHub REST API (GITHUB_OWNER="jnokhoaktd")',
      'Mở thư mục cục bộ trực tiếp bằng deep-link vscode://file/<path>',
      'Theo dõi log thực thi backend & đồng bộ mã nguồn',
    ],
  },
  {
    id: 'meet',
    name: 'Phòng Họp & Kết Bạn Online',
    shortLabel: 'Meet & Collab Lounge',
    subtitle: 'Cộng sự nghiên cứu, phân quyền vai trò, Google Meet & Bảng trắng',
    position: [0, 0, 6.2],
    color: '#0D9488',
    integrationKey: 'meet',
    phaseTarget: 'Phase 5 (WebSocket Live)',
    capabilities: [
      'Phòng WebSocket nhiều người: đồng bộ nhân vật 3D, chat & trạng thái trạm',
      'Kết bạn, mời vào room (room_code), phân quyền (Chủ nhiệm / Đồng tác giả / GVHD / Khách mời)',
      'Tạo/gắn phòng họp Google Meet + Bảng trắng ghi chú & biên bản họp lưu SQLite',
    ],
  },
];
