export type RoadmapColumnId = 'dang-lam' | 'sap-toi' | 'y-tuong';

export interface RoadmapItem {
  id: string;
  title: string;
  body: string;
  /** Vài dòng tiến độ ngắn, chỉ dùng khi có thông tin thật để tách. */
  bullets?: string[];
  labels: string[];
  /** Trích dẫn nguồn để người đọc tự kiểm tra trong repo. */
  source: string;
}

export interface RoadmapColumn {
  id: RoadmapColumnId;
  title: string;
  status: string;
  hint: string;
  items: RoadmapItem[];
}

/**
 * Lộ trình lấy từ trạng thái repo và phần “Ngoài phạm vi” trong tài liệu.
 * Cột Ý tưởng là dự kiến, không phải tính năng đã có hay cam kết ngày phát hành.
 */
export const ROADMAP_COLUMNS: ReadonlyArray<RoadmapColumn> = [
  {
    id: 'dang-lam',
    title: 'Đang làm',
    status: 'Đang làm',
    hint: 'Có thay đổi trong repo ngay lúc này',
    items: [
      {
        id: 'trang-cong-khai',
        title: 'Bộ trang công khai cho NexTask',
        body: 'Giới thiệu sản phẩm ngoài workspace, trước khi chốt bản 1.0.1: trang chủ, demo, thư viện mẫu retro, kiến trúc, nhật ký phát hành và lộ trình.',
        bullets: [
          'Đã có: trang chủ, demo, mẫu retro, kiến trúc.',
          'Đang làm: nhật ký phát hành và lộ trình.',
        ],
        labels: ['Web', 'Chưa commit'],
        source: 'Working tree `apps/web` — chưa commit',
      },
    ],
  },
  {
    id: 'sap-toi',
    title: 'Sắp tới',
    status: 'Sắp tới',
    hint: 'Đã nêu trong tài liệu, chưa triển khai',
    items: [
      {
        id: 'live-smoke-production',
        title: 'Live smoke production theo runbook',
        body: 'Chạy thử bản production trên VPS/domain thật: Caddy TLS, DNS, license tldraw và kiểm tra watermark. Bản 1.0.1 hiện trở lại chế độ local/LAN nên đây vẫn là điều kiện còn lại của v1.',
        labels: ['Vận hành', 'Phase 9'],
        source: '`docs/phases/09-production-v1.md` §15 · `docs/production-runbook.md`',
      },
      {
        id: 'e2e-man-hinh-moi',
        title: 'Bộ E2E cho các màn hình mới',
        body: 'Hiện repo chỉ có một kịch bản smoke. Bổ sung kiểm thử tự động cho bàn retro, Nhiệm vụ của tôi, thư viện mẫu và các trang công khai.',
        labels: ['Kiểm thử', 'Playwright'],
        source: '`e2e/mvp-smoke.spec.ts` là kịch bản E2E duy nhất trong repo',
      },
      {
        id: 'dong-bo-tai-lieu-kien-truc',
        title: 'Đồng bộ tài liệu kiến trúc với 1.0.1',
        body: 'Cập nhật `docs/architecture.md` đang để trạng thái “Chờ duyệt” và ghi tag `v1.0` còn chờ live deploy, cho khớp bản đang chạy.',
        labels: ['Tài liệu'],
        source: '`docs/architecture.md` — phần trạng thái tài liệu',
      },
    ],
  },
  {
    id: 'y-tuong',
    title: 'Ý tưởng',
    status: 'Dự kiến',
    hint: 'Ngoài phạm vi v1 — dự kiến, chưa cam kết',
    items: [
      {
        id: 'thong-bao',
        title: 'Thông báo & nhắc việc',
        body: 'Báo cho thành viên khi task được giao hoặc board có thay đổi.',
        labels: ['Ngoài phạm vi v1'],
        source: '`docs/architecture.md` §1',
      },
      {
        id: 'binh-luan-dinh-kem-checklist',
        title: 'Bình luận, đính kèm, checklist',
        body: 'Thêm ngữ cảnh và các bước nhỏ ngay trên thẻ task.',
        labels: ['Ngoài phạm vi v1'],
        source: '`docs/architecture.md` §1',
      },
      {
        id: 'xuat-du-lieu',
        title: 'Xuất dữ liệu board',
        body: 'Tải board và task ra tệp để lưu trữ hoặc báo cáo.',
        labels: ['Ngoài phạm vi v1'],
        source: '`docs/architecture.md` §1',
      },
      {
        id: 'facilitator-timer',
        title: 'Facilitator riêng & timer',
        body: 'Vai trò điều phối buổi retro và đồng hồ đếm giờ theo vòng.',
        labels: ['Ngoài phạm vi v1'],
        source: '`docs/architecture.md` §1',
      },
      {
        id: 'email-sso',
        title: 'Email mời tự động, đặt lại mật khẩu, SSO',
        body: 'Gửi lời mời và email tài khoản thật; đăng nhập qua nhà cung cấp định danh.',
        labels: ['Ngoài phạm vi v1'],
        source: '`docs/phases/09-production-v1.md` §14 · `docs/phases/02-proposal.md` §4',
      },
      {
        id: 'nhieu-instance',
        title: 'Chạy nhiều instance API',
        body: 'Socket.IO Redis adapter, rate limit dùng kho chung, MongoDB nhiều node và CDN/WAF.',
        labels: ['Ngoài phạm vi v1'],
        source: '`docs/architecture.md` §17 · `docs/phases/09-production-v1.md` §14',
      },
      {
        id: 'crdt',
        title: 'CRDT cho bảng trắng',
        body: 'Cho phép nhiều người sửa cùng một shape mà không ghi đè theo kiểu last-write-wins.',
        labels: ['Ngoài phạm vi v1'],
        source: '`docs/architecture.md` §1, §17',
      },
      {
        id: 'tim-kiem-nang-cao',
        title: 'Tìm kiếm nâng cao',
        body: 'Highlight kết quả, lọc kết hợp nhãn/người phụ trách và cursor cho items, activities, reports.',
        labels: ['Ngoài phạm vi 8C'],
        source: '`docs/phases/08c-cursor-text-search.md` §12',
      },
      {
        id: 'mobile-ai',
        title: 'Ứng dụng mobile & AI',
        body: 'App di động cho thành viên và AI hỗ trợ tổng hợp ý tưởng sau buổi retro.',
        labels: ['Ngoài phạm vi v1'],
        source: '`docs/architecture.md` §1',
      },
      {
        id: 'thu-hoi-phien',
        title: 'Thu hồi phiên tức thời',
        body: 'Refresh token và thu hồi JWT ngay, thay vì chờ cookie hết hạn sau 7 ngày.',
        labels: ['Ngoài phạm vi v1'],
        source: '`docs/phases/02-proposal.md` §4 · `docs/architecture.md` §17',
      },
    ],
  },
];
