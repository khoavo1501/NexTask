# NexTask Landing Brief
## Sản phẩm (từ README)
NexTask là app board cộng tác cho team Agile, gộp trên một workspace: whiteboard tldraw (Start/Stop/Continue), Promote/Demote note <-> task Kanban (MongoDB transaction), Kanban (cột tùy chỉnh, kéo thả, giao task, nhãn, ưu tiên, deadline, tìm kiếm/lọc), realtime (Socket.IO + Change Streams, presence), dot voting (quota, tab Báo cáo hiện task/ý tưởng bị kẹt), activity log TTL 90 ngày + hoàn tác promote trong 10 phút, Owner/Member + mời qua link.
Stack: Next.js 16 App Router, React 19, Tailwind 4, Express 5, MongoDB 8, Docker Compose + Caddy. Phiên bản 1.0.1.
Thông điệp cốt lõi: "Từ giấy note đến việc cần làm."

## Giao diện hiện có (phải nhất quán)
- Đã có /login và / (danh sách "Board của bạn").
- Nền navy rất tối, card navy nhạt, accent vàng #F6D86B (giấy note), chữ trắng, font heading hình học + font viết tay cho note, có dark/light toggle, UI tiếng Việt.
- Trước khi code luôn đọc apps/web (layout, globals.css, component) và tái sử dụng token/component, không tạo hệ màu mới.

## Quy tắc chung
- Skill chính: frontend-design (bắt buộc). Nếu có thêm: accessibility/web-design-guidelines, Next.js App Router best practices, React performance, Tailwind v4, motion (Framer Motion hoặc CSS), SEO metadata, Playwright.
- Code trong apps/web, route group riêng cho trang public, ví dụ (marketing). Không sửa apps/api hay packages/contracts.
- Trang public không import tldraw/Socket.IO; ảnh dùng SVG/WebP; dynamic import cho phần nặng.
- Lighthouse Performance >= 90, Accessibility >= 95; WCAG AA ở cả dark/light; focus ring; điều hướng bàn phím; tôn trọng prefers-reduced-motion; responsive từ 360px.
- Không bịa số liệu người dùng, logo khách hàng, đánh giá. Không hiển thị credential seed.
- Không phá test hiện có; sau mỗi nhiệm vụ chạy npm run typecheck, lint, test:e2e.
- Copy tiếng Việt, giọng gần gũi, ngắn gọn.
- Cuối mỗi nhiệm vụ báo: file đã tạo/sửa, ảnh chụp 1440/768/390, việc còn lại.
