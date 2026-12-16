import { githubRepoUrl } from '../../lib/site';

export type ArchitectureNodeId = 'browser' | 'web' | 'api' | 'mongo';

export type VisualEdge = 'ssr' | 'internal' | 'rest' | 'socket' | 'mongoWrite' | 'changeStream';

export type PacketEdge = 'restRequest' | 'restResponse' | 'socket' | 'mongoWrite' | 'changeStream';

export interface ArchitectureNode {
  id: ArchitectureNodeId;
  name: string;
  diagramTitle: string;
  diagramSub: string;
  tech: string;
  summary: string;
  points: string[];
  docLabel: string;
  docHref: string;
}

export const architectureDocUrl = `${githubRepoUrl}/blob/main/docs/architecture.md`;
export const mongoNotesDocUrl = `${githubRepoUrl}/blob/main/docs/mongodb-notes.md`;
export const phasesDocUrl = `${githubRepoUrl}/tree/main/docs/phases`;

export const ARCH_NODES: Record<ArchitectureNodeId, ArchitectureNode> = {
  browser: {
    id: 'browser',
    name: 'Trình duyệt',
    diagramTitle: 'Trình duyệt',
    diagramSub: 'REST · Socket.IO',
    tech: 'Máy khách · REST + Socket.IO',
    summary:
      'Nơi người dùng làm việc trên whiteboard và Kanban; gọi REST/WebSocket trực tiếp tới API ở môi trường local.',
    points: [
      'Nhận trang SSR từ Next.js web, sau đó gọi REST tới Express API.',
      'Mở kết nối Socket.IO tới cùng cổng API để nhận sự kiện theo board.',
      'Dedupe sự kiện theo `event.id` và bỏ qua event có `version` cũ hơn state hiện tại.',
      'Khi socket reconnect, client refetch snapshot board để đảm bảo hội tụ.',
    ],
    docLabel: 'architecture.md · Mục 3 & 9',
    docHref: architectureDocUrl,
  },
  web: {
    id: 'web',
    name: 'Next.js web',
    diagramTitle: 'Next.js web',
    diagramSub: 'SSR · fetch nội bộ',
    tech: 'Next.js 16.4.3 · React 19.3.1',
    summary:
      'Service render giao diện, tách riêng khỏi API trong Docker Compose; gọi API bằng fetch nội bộ.',
    points: [
      'Next.js App Router, React 19, TypeScript và Tailwind 4.3.3.',
      'Phục vụ SSR và REST cho trình duyệt; gọi API bằng fetch nội bộ.',
      'Web và API là hai service riêng trong Docker Compose.',
      'Ở local, trình duyệt gọi REST/WebSocket trực tiếp tới API; khi triển khai thật nên đặt cùng origin sau reverse proxy (ngoài phạm vi v1).',
    ],
    docLabel: 'architecture.md · Mục 2, 3 & 13',
    docHref: architectureDocUrl,
  },
  api: {
    id: 'api',
    name: 'Express API',
    diagramTitle: 'Express API',
    diagramSub: 'REST /api/v1 · Socket.IO',
    tech: 'Express 5.3.0 · Socket.IO 4.8.4',
    summary:
      'Một service phục vụ REST /api/v1 và Socket.IO trên cùng cổng API; xác thực, phân quyền và mở transaction tại đây.',
    points: [
      'Xác thực JWT trong cookie HttpOnly, kiểm tra membership ở server cho từng route và socket join.',
      'Promote/demote chạy trong transaction; callback chỉ gồm thao tác DB, không gọi mạng hay emit socket.',
      'Mở watcher Change Streams theo board khi có client trong room; ghi checkpoint theo `(boardId, collection)`.',
      'Presence và cursor lưu trong Map bộ nhớ của một instance API; không ghi MongoDB.',
    ],
    docLabel: 'architecture.md · Mục 6, 9 & 10',
    docHref: architectureDocUrl,
  },
  mongo: {
    id: 'mongo',
    name: 'MongoDB replica set',
    diagramTitle: 'MongoDB',
    diagramSub: '8.0 · replica set rs0',
    tech: 'MongoDB 8.0 · replica set rs0',
    summary:
      'Replica set một nút ở local, cần cho transaction và Change Streams; dữ liệu nằm trong các collection tách biệt items và tasks.',
    points: [
      'Replica set `rs0` một nút: đủ cho transaction và Change Streams nhưng không có failover thật.',
      'Transaction dùng `readConcern: "snapshot"`, `writeConcern: { w: "majority", j: true }` và đọc từ primary.',
      'Unique partial index chống promote trùng; `$jsonSchema` là hàng rào cuối ở database.',
      'Change Streams phát thay đổi sau commit; resume token lưu trong `change_stream_checkpoints`.',
    ],
    docLabel: 'mongodb-notes.md · MongoDB & Change Streams',
    docHref: mongoNotesDocUrl,
  },
};

export const FLOW_STEP_MS = 3000;

export interface FlowStep {
  id: string;
  title: string;
  body: string;
  nodes: ArchitectureNodeId[];
  visualEdge?: VisualEdge;
  packetEdge?: PacketEdge;
}

export const FLOW_STEPS: readonly FlowStep[] = [
  {
    id: 'request',
    title: 'Trình duyệt gửi yêu cầu promote',
    body: 'Người dùng chọn một note rồi promote. Trình duyệt gửi REST tới Express API; ở môi trường local, REST và Socket.IO đều đi trực tiếp tới API.',
    nodes: ['browser', 'api'],
    visualEdge: 'rest',
    packetEdge: 'restRequest',
  },
  {
    id: 'validate',
    title: 'Xác thực, phân quyền và validate',
    body: 'Express xác thực JWT, kiểm tra membership ở server, rồi zod validate board, item, cột đích và assignee. Item phải là note và chưa được promote; assignee có thể là null hoặc phải là thành viên board.',
    nodes: ['api'],
  },
  {
    id: 'transaction',
    title: 'Một transaction ghi task, item và activity',
    body: 'Mở transaction với readConcern snapshot, writeConcern majority + j: true, đọc từ primary: đọc item và cột đích, tính order mới, insert task active kèm sourceItemId và origin, update item theo promotedTaskId: null cùng version mong đợi, rồi insert activity item.promoted.',
    nodes: ['api', 'mongo'],
    visualEdge: 'mongoWrite',
    packetEdge: 'mongoWrite',
  },
  {
    id: 'commit',
    title: 'Commit và trả kết quả cho client',
    body: 'Khi mọi lệnh thành công, transaction commit và API trả task, item, activity cho client. Item vẫn tồn tại trên whiteboard và mang promotedTaskId. Nếu một bước lỗi, toàn bộ transaction abort.',
    nodes: ['api', 'browser'],
    visualEdge: 'rest',
    packetEdge: 'restResponse',
  },
  {
    id: 'change-stream',
    title: 'Change Streams phát sự kiện sau commit',
    body: 'Watcher theo board đọc thay đổi đã commit trên items và tasks, ánh xạ sự kiện rồi ghi checkpoint sau khi xử lý. Không có socket nào được emit bên trong transaction — Change Streams là nguồn realtime duy nhất.',
    nodes: ['mongo', 'api'],
    visualEdge: 'changeStream',
    packetEdge: 'changeStream',
  },
  {
    id: 'socket',
    title: 'Socket.IO đẩy sự kiện cho cả nhóm',
    body: 'Express đẩy sự kiện như item:promoted, task:created tới room của board. Client dedupe theo event.id, bỏ qua event có version cũ hơn state hiện tại rồi cập nhật badge và Kanban.',
    nodes: ['api', 'browser'],
    visualEdge: 'socket',
    packetEdge: 'socket',
  },
];

export interface DesignDecision {
  id: string;
  tag: string;
  title: string;
  why: string;
  facts: string[];
  docLabel: string;
  docHref: string;
}

export const DESIGN_DECISIONS: readonly DesignDecision[] = [
  {
    id: 'transaction',
    tag: 'Transaction',
    title: 'Promote là một transaction, không phải hai lệnh rời',
    why: 'Task và item phải cùng thành công hoặc cùng giữ nguyên; không có trạng thái nửa vời.',
    facts: [
      'Một transaction tạo task trong `tasks`, cập nhật `items.promotedTaskId`, tăng `version` và ghi activity `item.promoted`.',
      '`readConcern: "snapshot"`, `writeConcern: { w: "majority", j: true }`, đọc từ primary.',
      'Callback chỉ gồm thao tác DB: không gọi mạng, không ghi log nghiệp vụ, không emit socket.',
      'Unique partial index `uniq_active_task_per_item` chặn hai request promote đồng thời; request thua nhận `409 ALREADY_PROMOTED` kèm task hiện có nếu đọc được.',
    ],
    docLabel: 'architecture.md · Mục 6 · Promote, Demote và transaction',
    docHref: architectureDocUrl,
  },
  {
    id: 'version',
    tag: 'Optimistic concurrency',
    title: 'expectedVersion chống ghi đè',
    why: 'Không so sánh thời gian; mỗi thay đổi mang theo bản mà client đang thấy.',
    facts: [
      'Repository dùng filter `{ _id, version: expectedVersion }` và `$inc: { version: 1 }`.',
      'Nếu `matchedCount === 0`, đọc lại document để phân biệt 404 và 409. API trả `409 VERSION_CONFLICT` kèm `currentVersion` và dữ liệu mới nhất.',
      'Không dùng `__v` của Mongoose; `version` do service quản lý, bắt đầu từ 1.',
      'Realtime event mang `version`; client bỏ qua event cũ hơn state hiện tại.',
    ],
    docLabel: 'architecture.md · Mục 7 · Optimistic concurrency',
    docHref: architectureDocUrl,
  },
  {
    id: 'fractional',
    tag: 'Fractional indexing',
    title: 'Kéo thả không cập nhật hàng loạt',
    why: '`tasks.order` là string sinh bởi fractional-indexing, không phải số thực.',
    facts: [
      'Chèn đầu, cuối hoặc giữa đều chỉ sinh một order mới giữa hai order lân cận.',
      'Di chuyển cột: cập nhật `columnId`, `order`, `version` trong một lệnh.',
      'Unique index `(boardId, columnId, order)` cho task active; hai client chèn cùng vị trí thì request thua retry một lần, sau đó trả 409.',
      'Sắp xếp theo `order` tăng dần, tie-breaker `_id` tăng dần; v1 không cần rebalancing định kỳ.',
    ],
    docLabel: 'architecture.md · Mục 8 · Kanban và fractional indexing',
    docHref: architectureDocUrl,
  },
  {
    id: 'ttl',
    tag: 'TTL index',
    title: 'Activity log tự dọn sau 90 ngày',
    why: 'Activity log là log vận hành có hạn, không phải audit vĩnh viễn.',
    facts: [
      'Index `{ createdAt: 1 }` với `expireAfterSeconds: 7776000` (90 ngày) trên `activities`.',
      'TTL monitor chạy nền, không xóa đúng từng giây.',
      'Lịch sử task demoted vẫn nằm trong `tasks`; demote không xóa task.',
      'Undo promote chỉ áp dụng trong 10 phút kể từ lúc promote và kiểm tra `task.version`.',
    ],
    docLabel: 'architecture.md · Mục 4.6 & 6.6 · activities',
    docHref: architectureDocUrl,
  },
];

export interface StackRow {
  component: string;
  version: string;
  reason: string;
}

export const STACK_ROWS: readonly StackRow[] = [
  {
    component: 'Node.js',
    version: '26',
    reason:
      'Khớp môi trường local; image `node:26-bookworm-slim` có sẵn; Mongoose yêu cầu Node >= 20.19.',
  },
  {
    component: 'TypeScript',
    version: '6.0.3',
    reason:
      '`typescript-eslint` 8.72.1 hỗ trợ TypeScript < 6.1.0; TypeScript 7 chưa tương thích toolchain lint.',
  },
  {
    component: 'Express',
    version: '5.3.0',
    reason: 'Ít lớp trừu tượng, async error handling có sẵn, phù hợp học sâu MongoDB.',
  },
  {
    component: 'Mongoose',
    version: '9.11.4',
    reason: 'ODM; các hành vi ẩn được liệt kê trong ghi chú MongoDB.',
  },
  {
    component: 'MongoDB',
    version: '8.0',
    reason: 'Replica set đơn nút hỗ trợ transaction và Change Streams.',
  },
  {
    component: 'Next.js · React · Tailwind',
    version: '16.4.3 · 19.3.1 · 4.3.3',
    reason: 'App Router, TypeScript, Tailwind 4.3.3.',
  },
  {
    component: 'tldraw',
    version: '—',
    reason: 'Không tự viết zoom, pan, kéo thả.',
  },
  {
    component: 'zod',
    version: '4.6.7',
    reason: 'Dùng chung schema request/response ở API và web.',
  },
  {
    component: 'Socket.IO',
    version: '4.8.4',
    reason: 'Room theo board; server đẩy sự kiện từ Change Streams.',
  },
  {
    component: 'pino · pino-http',
    version: '10.4.0 · 11.0.0',
    reason: 'Log JSON có request id.',
  },
  {
    component: 'Vitest · Playwright',
    version: '5.0.5 · 1.64.1',
    reason: 'Test logic, integration với MongoDB thật, một luồng E2E.',
  },
  {
    component: 'fractional-indexing',
    version: '4.0.0',
    reason: 'Kéo thả không phải cập nhật hàng loạt.',
  },
  {
    component: 'argon2 · JWT',
    version: '0.45.1',
    reason: 'Hash argon2id; JWT trong cookie HttpOnly.',
  },
];

export const STACK_NOTE =
  'Phiên bản trên là mục tiêu tại ngày lập tài liệu (2026-10-28). `package-lock.json` là nguồn xác nhận phiên bản thực tế sau khi cài; mỗi thay đổi phiên bản lớn phải cập nhật tài liệu này.';

export const V1_BOUNDARIES: readonly string[] = [
  'Replica set một nút không có failover thật; mất container hoặc host là mất dịch vụ DB cho tới khi khôi phục volume.',
  'Change Streams là at-least-once: client bắt buộc dedupe theo `event.id` và so `version`.',
  'v1 chạy một API instance; presence, cursor và rate limit nằm trong bộ nhớ.',
  'Không có CRDT: nhiều người sửa cùng một shape có thể last-write-wins sau khi xử lý version.',
];

export interface ArchitectureDocLink {
  title: string;
  file: string;
  body: string;
  href: string;
}

export const ARCH_DOC_LINKS: readonly ArchitectureDocLink[] = [
  {
    title: 'Kiến trúc và quyết định thiết kế',
    file: 'docs/architecture.md',
    body: 'Nguồn của sơ đồ, mô hình dữ liệu, promote/demote, optimistic concurrency, Change Streams và bảng stack trên trang này.',
    href: architectureDocUrl,
  },
  {
    title: 'Ghi chú MongoDB',
    file: 'docs/mongodb-notes.md',
    body: 'Hành vi ẩn của Mongoose, $jsonSchema, index, quy tắc ESR và kết quả explain.',
    href: mongoNotesDocUrl,
  },
  {
    title: 'Tài liệu từng giai đoạn',
    file: 'docs/phases/',
    body: 'Mục tiêu, kiến thức MongoDB, danh sách file, cách chạy và câu hỏi kiểm tra của từng giai đoạn.',
    href: phasesDocUrl,
  },
  {
    title: 'Mã nguồn NexTask',
    file: 'GitHub repo',
    body: 'Toàn bộ apps/web, apps/api và packages/contracts.',
    href: githubRepoUrl,
  },
];
