export type ChangelogKind = 'added' | 'fixed' | 'changed' | 'removed';

export interface ChangelogGroup {
  kind: ChangelogKind;
  items: string[];
}

export interface ChangelogRelease {
  version: string;
  anchor: string;
  /** Tag annotated trong git; `null` nếu bản chưa được gắn tag. */
  tag: string | null;
  /** Ngày commit phát hành (ISO). */
  date: string;
  dateLabel: string;
  commit: string;
  current?: boolean;
  summary: string;
  groups: ChangelogGroup[];
}

export const CHANGELOG_KIND_LABELS: Record<ChangelogKind, string> = {
  added: 'Thêm',
  fixed: 'Sửa',
  changed: 'Thay đổi',
  removed: 'Gỡ bỏ',
};

/**
 * Lịch sử phát hành lấy từ tag, commit trong repo và docs/session-log.md.
 * Mỗi mục đều có thật trong mã nguồn; không thêm tính năng dự kiến vào đây.
 */
export const CHANGELOG_RELEASES: ReadonlyArray<ChangelogRelease> = [
  {
    version: '1.0.1',
    anchor: 'v1-0-1',
    tag: null,
    date: '2026-12-16',
    dateLabel: '16/12/2026',
    commit: 'ea08374',
    current: true,
    summary:
      'Bản đang chạy. Làm lại giao diện theo phong cách “Bàn retro”, thêm trang Nhiệm vụ của tôi, đưa hệ thống về chế độ local/LAN và gỡ các script vận hành cũ.',
    groups: [
      {
        kind: 'added',
        items: [
          'Trang Nhiệm vụ của tôi tại `/my-tasks`: gom task được giao từ mọi board, lọc theo từ khoá, ưu tiên và board, kéo thả đổi cột và mở dialog sửa task.',
          'Làm lại workspace theo phong cách “Bàn retro”: bảng màu giấy–mực–bút dạ quang, font Bricolage Grotesque và Be Vietnam Pro, thẻ Kanban có gạch ưu tiên, giấy note vàng và khoảnh khắc Promote.',
          'Đăng nhập local qua LAN: seed owner local trên database mới bằng migration `009`, CORS nhận `localhost`/`127.0.0.1`/dải LAN, web chọn host API theo origin của trang; Mongo vẫn chỉ mở trên loopback.',
        ],
      },
      {
        kind: 'fixed',
        items: [
          'Giữ bảng trắng mounted khi bản sync item của chính mình echo về, không reset phiên tldraw.',
          'Ổn định test watcher của board: chờ Change Streams sẵn sàng và retry ghi unique.',
          'Format lại middleware chặn origin.',
        ],
      },
      {
        kind: 'changed',
        items: ['Cập nhật README theo trạng thái hiện tại.'],
      },
      {
        kind: 'removed',
        items: [
          'Gỡ public self-host/tunnel stack và tài liệu đi kèm; hệ thống trở lại chế độ local/LAN.',
          'Gỡ script vận hành cũ (profiler, backup, restore, mongo bootstrap); seed demo vẫn chạy bằng `npm run db:seed`.',
        ],
      },
    ],
  },
  {
    version: '1.0.0',
    anchor: 'v1-0-0',
    tag: 'v1.0',
    date: '2026-11-21',
    dateLabel: '21/11/2026',
    commit: '004523b',
    summary:
      'Bản production đầu tiên: Docker Compose production, Caddy TLS, MongoDB có xác thực, CI và runbook.',
    groups: [
      {
        kind: 'added',
        items: [
          'Hardening production: cookie `Secure`, trust proxy, kiểm tra origin và license tldraw qua biến môi trường.',
          '`docker-compose.prod.yml`, Caddy TLS và bootstrap MongoDB có auth/keyfile.',
          'Workflow CI, quy trình backup/restore và `docs/production-runbook.md`.',
          'Chế độ self-host công khai một lệnh (`start-public.sh`, `docker-compose.public.yml`, `docs/public-host.md`) — sau được gỡ ở 1.0.1.',
        ],
      },
      {
        kind: 'fixed',
        items: ['Giữ `docker-compose.yml` ở chế độ development.'],
      },
      {
        kind: 'changed',
        items: [
          'Staging production-like: Mongo auth, API health `1.0.0`, đăng ký/tạo board và backup/restore drill đều pass; bộ test 42 file, 188 test.',
          'Gỡ database test sau khi chạy suite.',
        ],
      },
    ],
  },
  {
    version: '0.8.0',
    anchor: 'v0-8-0',
    tag: 'v0.8',
    date: '2026-11-18',
    dateLabel: '18/11/2026',
    commit: '78bf21a',
    summary:
      'Cài đặt board, khung nhóm note, tìm kiếm toàn văn và phân trang cursor; 42 file với 186 test.',
    groups: [
      {
        kind: 'added',
        items: [
          'Cài đặt board cho Owner: đổi version và hạn mức phiếu `voter_budgets`, có transaction, chặn stale `409` và trả `422` khi dữ liệu sai.',
          'Khung (frame) nhóm note: frame là item `type: "frame"`, note giữ `parentFrameId`; xoá frame đưa note còn lại về page.',
          'Cursor pagination và tìm kiếm `$text` (`default_language: "none"`, index `tasks_board_text`): nút “Tải thêm”, khoá kéo thả khi còn trang, mutation/realtime reset về trang đầu.',
          'Playwright smoke `e2e/mvp-smoke.spec.ts` và script `test:e2e`.',
        ],
      },
      {
        kind: 'changed',
        items: [
          'Migration `007` cập nhật validator frame; migration `008` tạo text index. Seed demo có 12 item (9 note + 3 frame), 5 task.',
          'Explain 1000 task: `q` dùng `TEXT_MATCH` 2 ms; cursor dùng `IXSCAN` `tasks_kanban_order` 3 ms.',
          'Board 120 task: trang đầu 100, “Tải thêm” đủ 120.',
        ],
      },
    ],
  },
  {
    version: '0.7.0',
    anchor: 'v0-7-0',
    tag: 'v0.7',
    date: '2026-11-17',
    dateLabel: '17/11/2026',
    commit: 'ed61e8c',
    summary:
      'Vận hành và seed: board demo idempotent, profiler, backup/restore drill và README đầy đủ; 38 file với 164 test.',
    groups: [
      {
        kind: 'added',
        items: [
          'Seed board demo idempotent bằng `npm run db:seed`: 9 item, 5 task, 4 activity, 3 budget.',
          'Script profiler on/report/off và quy trình backup/restore drill vào database tạm (script sau được gỡ ở 1.0.1).',
          'README và bộ test hoàn thiện cho các giai đoạn trước.',
        ],
      },
      {
        kind: 'fixed',
        items: ['Sửa `shapeId` của seed thiếu prefix `shape:` để note hiện đúng trên bảng trắng.'],
      },
      {
        kind: 'changed',
        items: [
          'Profiler bắt được slow probe 190 ms `COLLSCAN`; backup 4.5 KB, restore khớp số lượng.',
        ],
      },
    ],
  },
  {
    version: '0.6.0',
    anchor: 'v0-6-0',
    tag: 'v0.6.0',
    date: '2026-11-17',
    dateLabel: '17/11/2026',
    commit: '2c79479',
    summary:
      'Bỏ phiếu bằng chấm và báo cáo: hạn mức phiếu theo người, kết quả vote và nhóm ý tưởng/task bị kẹt; 37 file với 162 test.',
    groups: [
      {
        kind: 'added',
        items: [
          'Dot voting: vote/unvote theo hạn mức, lưu trong `voter_budgets`; vote không tăng `item.version` và không ghi activity từng phiếu.',
          'Tab Báo cáo: kết quả bỏ phiếu bằng aggregation, nhóm ý tưởng bị kẹt và task bị kẹt.',
        ],
      },
      {
        kind: 'fixed',
        items: ['Sửa tên collection Mongoose từ `voterbudgets` thành `voter_budgets`.'],
      },
      {
        kind: 'changed',
        items: ['Migration `006` backfill budget theo user/board và thêm index cho báo cáo.'],
      },
    ],
  },
  {
    version: '0.5.0',
    anchor: 'v0-5-0',
    tag: 'v0.5.0',
    date: '2026-11-17',
    dateLabel: '17/11/2026',
    commit: '3bf6d66',
    summary:
      'Demote, hoạt động, batch và hoàn tác: đưa task về bảng trắng, lịch sử board và hoàn tác promote; 31 file với 144 test.',
    groups: [
      {
        kind: 'added',
        items: [
          'Demote (Về bảng trắng) bằng transaction; task lưu `demotedAt`/`demotedBy`, note được gỡ badge; panel Hoạt động có TTL và index.',
          'Batch promote nhiều note (tối đa 100) trong một transaction; mỗi note có activity và lượt hoàn tác riêng.',
          'Hoàn tác promote từng activity trong 10 phút; undo stale trả `409 UNDO_NO_LONGER_SAFE`; thêm hook fault injection để test rollback.',
        ],
      },
      {
        kind: 'changed',
        items: [
          'Migration `005` thêm activity TTL/index và validator cho task đã demote; task tạo tay không có nút Demote.',
        ],
      },
    ],
  },
  {
    version: '0.4.0',
    anchor: 'v0-4-0',
    tag: 'v0.4.0',
    date: '2026-11-10',
    dateLabel: '10/11/2026',
    commit: '9fd19b6',
    summary:
      'Realtime bằng Change Streams: Kanban, badge, presence và con trỏ cập nhật không cần reload; 24 file với 106 test.',
    groups: [
      {
        kind: 'added',
        items: [
          'Change Streams theo từng board, lưu checkpoint/resume token và bật pre/post images.',
          'Socket.IO có xác thực và room theo board; Kanban và badge cập nhật ngay khi client khác thao tác.',
          'Presence và con trỏ người khác; bảng trắng refetch khi item đổi (không live-merge tldraw).',
        ],
      },
      {
        kind: 'changed',
        items: ['Migration `004` tạo collection/index checkpoint cho watcher.'],
      },
    ],
  },
  {
    version: '0.3.0',
    anchor: 'v0-3-0',
    tag: 'v0.3.0',
    date: '2026-11-10',
    dateLabel: '10/11/2026',
    commit: '52840fe',
    summary:
      'Kanban đầy đủ: thứ tự fractional, sửa task trong dialog và Owner quản lý cột; 20 file với 99 test.',
    groups: [
      {
        kind: 'added',
        items: [
          'Phase 3A: thứ tự fractional, kéo thả đổi chỗ, lọc/tìm theo người, ưu tiên và nhãn, limit 100, index và explain.',
          'Phase 3B: tạo/sửa task (người phụ trách, ưu tiên, nhãn, hạn) và dialog sửa task trên web.',
          'Owner quản lý cột: 1–12 cột, đúng một cột Done, chặn xoá cột còn task bằng `COLUMN_NOT_EMPTY`.',
        ],
      },
      {
        kind: 'fixed',
        items: [
          'UI sort đổi từ `localeCompare` sang so sánh chuỗi trực tiếp để khớp thứ tự binary của MongoDB.',
        ],
      },
      {
        kind: 'changed',
        items: [
          'Migration `003` thêm unique order index và ba index cho bộ lọc; explain 1000 task: lọc theo người 1 key/1 doc, `q` trả 143 kết quả trong 6 ms.',
        ],
      },
    ],
  },
  {
    version: '0.2.0',
    anchor: 'v0-2-0',
    tag: 'v0.2.0',
    date: '2026-11-10',
    dateLabel: '10/11/2026',
    commit: 'da0547a',
    summary:
      'Xác thực, thành viên và toàn vẹn dữ liệu: tài khoản, phân quyền Owner/Member, lời mời và optimistic concurrency; 13 file với 67 test.',
    groups: [
      {
        kind: 'added',
        items: [
          'Phase 2A: đăng ký/đăng nhập/đăng xuất với Argon2id, JWT HS256 trong cookie HttpOnly `nextask_session`, vai trò Owner/Member, lời mời qua token và kiểm tra quyền.',
          'Phase 2B: `$jsonSchema` validator, `expectedVersion`/optimistic concurrency chặn ghi đè stale, transaction khi sync item.',
        ],
      },
      {
        kind: 'changed',
        items: ['Migration `001`–`002` tạo collection/validator; seed owner development.'],
      },
    ],
  },
];
