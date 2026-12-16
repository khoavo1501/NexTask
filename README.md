# NexTask

**NexTask** là ứng dụng board cộng tác cho team Agile. Nó gộp **whiteboard brainstorm**, **dot voting**, **Kanban** và **activity log** trên cùng một workspace, cho phép chuyển ý tưởng thành task và theo dõi quá trình thực thi theo thời gian thực.

Phiên bản trong workspace: `1.1.0`

## Tính năng

- **Whiteboard tldraw**: tạo note, frame và ghi chú trực quan; bố trí theo nhóm Start / Stop / Continue.
- **Promote & Demote**: chuyển note thành task Kanban trong transaction, hoặc đưa task trở lại whiteboard.
- **Kanban linh hoạt**: cột tùy chỉnh, đánh thứ tự fractional, kéo thả, giao task, nhãn, mức ưu tiên và deadline.
- **Đồng bộ realtime**: MongoDB Change Streams và Socket.IO cập nhật board, task, presence và trạng thái promote.
- **Dot voting**: giới hạn phiếu theo user và board; xem kết quả vote, quota và task/ý tưởng bị kẹt.
- **Hoạt động & hoàn tác**: lưu lịch sử board, TTL 90 ngày và hoàn tác promote trong cửa sổ 10 phút.
- **Quản lý board**: đăng ký, đăng nhập, Owner/Member, lời mời qua link và cấu hình board/cột.
- **Tìm kiếm & phân trang**: lọc Kanban theo từ khóa, người phụ trách, ưu tiên và tải thêm theo cursor.
- **Bảo vệ dữ liệu**: optimistic concurrency, transaction MongoDB, index unique và validation ở tầng API/database.

## Công nghệ

| Thành phần | Công nghệ |
| --- | --- |
| Monorepo | npm workspaces |
| Frontend | Next.js 16, React 19, Tailwind CSS 4, tldraw |
| Backend | Express 5, TypeScript 6 |
| Database | MongoDB 8 replica set |
| Validation | Zod, Mongoose, MongoDB `$jsonSchema` |
| Realtime | Socket.IO, MongoDB Change Streams |
| Xác thực | Argon2, JWT trong cookie HttpOnly |
| Sắp xếp | fractional-indexing |
| Test | Vitest, Supertest, MongoDB thật, Playwright |
| Triển khai | Docker Compose, Caddy, HTTPS |

## Cấu trúc repository

```text
NexTask/
├── apps/
│   ├── api/                 Express API, migrations, modules, realtime
│   └── web/                 Next.js App Router và giao diện board
├── packages/
│   └── contracts/           Zod schemas, DTO và mã lỗi dùng chung
├── docker/
│   └── mongo/               Khởi tạo replica set local
├── deploy/
│   ├── Caddyfile            Reverse proxy và TLS
│   └── mongo/               Mongo bootstrap cho production
├── docs/                    Kiến trúc, runbook, MongoDB và lịch sử giai đoạn
├── docker-compose.yml       Môi trường development
├── docker-compose.prod.yml  Môi trường production
└── package.json             Scripts workspace
```

## Kiến trúc tổng quát

```mermaid
flowchart LR
    Browser[Trình duyệt] --> Web[Next.js]
    Browser -->|REST| API[Express API]
    Browser <-->|Socket.IO| API
    Web -->|API nội bộ| API
    API --> Mongo[(MongoDB 8 replica set)]
    Mongo -->|Change Streams| API
```

- Whiteboard và Kanban là hai biểu diễn của cùng một board.
- `items` lưu nội dung/shape của whiteboard; `tasks` lưu task Kanban.
- Promote/Demote cập nhật hai collection trong cùng một MongoDB transaction.
- Change Streams phát sự kiện theo board, còn Socket.IO chuyển tiếp tới room tương ứng.
- `expectedVersion`/`version` giúp ngăn ghi đè thay đổi stale.

Chi tiết mô hình dữ liệu, transaction, index và quyết định kỹ thuật nằm tại [docs/architecture.md](docs/architecture.md).

## Yêu cầu môi trường

- Docker Desktop hoặc Docker Engine
- Docker Compose
- Node.js `>=26.0.0` và npm (chỉ cần khi chạy ngoài container)

## Chạy local bằng Docker

```bash
docker compose up --build
```

Sau build đầu tiên:

```bash
docker compose up
```

Compose chạy migration trước khi khởi động API. Các địa chỉ mặc định:

| Dịch vụ | URL |
| --- | --- |
| Web | http://localhost:3000 |
| API health | http://localhost:4000/api/v1/health |
| MongoDB | `127.0.0.1:27017` |

Tài khoản owner development được seed từ `.env.example`:

```text
Email: owner@nextask.local
Mật khẩu: nextask-local-owner-2026
```

Đây chỉ là credential development và không được dùng cho production.

## Chạy cho phát triển

```bash
cp .env.example .env
docker compose up -d mongo mongo-init
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

`npm run dev` chạy đồng thời API và Web, đồng thời build workspace contracts trước.

## Luồng demo

1. Đăng nhập bằng tài khoản owner development hoặc đăng ký tài khoản mới.
2. Tạo board hoặc mở board demo.
3. Tạo note hoặc frame trên whiteboard.
4. Chọn note và promote thành task.
5. Chỉnh task, gán người phụ trách, đổi cột hoặc kéo thả trên Kanban.
6. Bật thêm tab để kiểm tra realtime, presence và đồng bộ activity.
7. Owner mời thành viên bằng invitation link.
8. Dùng tab **Báo cáo** để xem task kẹt và ý tưởng cần xử lý.

Board demo có thể seed lại bằng:

```bash
npm run db:seed
```

Seed demo là idempotent; không dùng seed hoặc credential demo khi triển khai production.

## Cấu hình

### Local

Các giá trị local mẫu nằm trong `.env.example`. Các cấu hình quan trọng:

- `MONGODB_URI`: connection string tới replica set.
- `JWT_SECRET`: khóa ký session.
- `COOKIE_SECURE=false`: bắt buộc cho HTTP local.
- `CORS_ORIGIN`: origin được phép truy cập API.
- `SEED_OWNER_*`: tài khoản owner development.

Luôn dùng replica set URI có `directConnection=true` hoặc cấu hình host phù hợp khi kết nối MongoDB bên ngoài Docker.

### Production

Sao chép `.env.production.example` thành `.env.production`, tạo secret riêng và cấu hình domain/TLS:

```bash
cp .env.production.example .env.production
chmod 600 .env.production
```

Triển khai:

```bash
docker compose --env-file .env.production -f docker-compose.prod.yml build
docker compose --env-file .env.production -f docker-compose.prod.yml up -d
```

Production sử dụng MongoDB auth/keyfile, Caddy TLS, cookie secure và network nội bộ cho API/Mongo/Web. Xem chi tiết tại [docs/production-runbook.md](docs/production-runbook.md).

## Migration và backup

Migration nằm trong `apps/api/src/db/migrations` và trạng thái được lưu trong `schema_migrations`.

```bash
npm run db:migrate
```

Trước khi migration dữ liệu thật, luôn tạo backup:

```bash
mkdir -p backups
docker compose exec -T mongo mongodump \
  --archive --gzip --db=nextask > backups/nextask-before-migration.gz
```

Không chạy migration hoặc restore trên dữ liệu chưa được backup.

## Kiểm tra

```bash
npm run typecheck
npm run lint
npm run format:check
npm run test
npm run test:e2e
```

Hoặc chạy nhóm kiểm tra chính:

```bash
npm run verify
```

- Test API chạy integration với MongoDB replica set thật.
- Test realtime dùng Change Streams và Socket.IO client thật.
- Playwright smoke cần stack Docker, Web/API và dữ liệu demo đang chạy.
- Cài Chromium cho Playwright một lần:

```bash
npx playwright install chromium
```

Biến `E2E_BASE_URL` có thể thay đổi URL web mặc định `http://localhost:3000`.

## Tài liệu

- [Kiến trúc và quyết định thiết kế](docs/architecture.md)
- [Runbook production](docs/production-runbook.md)
- [Ghi chú MongoDB](docs/mongodb-notes.md)
- [Quy trình Git](docs/git-workflow.md)
- [Lịch sử phiên và giai đoạn](docs/session-log.md)
- [Các giai đoạn phát triển](docs/phases/)

## Ghi chú license

Bản Web production của tldraw có thể yêu cầu license key để bỏ watermark. Cấu hình `NEXT_PUBLIC_TLDRAW_LICENSE_KEY` trước khi phát hành thương mại hoặc production.
