import Link from 'next/link';
import {
  IconAlert,
  IconArrowRight,
  IconCheck,
  IconExternal,
  IconUndo,
} from '../../components/icons';
import { githubRepoUrl, siteName } from '../../lib/site';

const NOTE_BUTTON =
  'btn border-note-line bg-note text-note-ink shadow-[2px_2px_0_rgba(16,28,36,0.16)] hover:bg-note-paper hover:text-note-ink';

const PRINCIPLES = [
  {
    icon: <IconAlert className="size-4 text-high" />,
    title: 'Không ghi đè âm thầm',
    body: 'Mỗi thao tác gửi kèm phiên bản. Nếu người khác vừa sửa xong, NexTask báo xung đột để bạn xem lại thay vì ghi đè.',
  },
  {
    icon: <IconCheck className="size-4 text-go" />,
    title: 'Promote là một giao dịch',
    body: 'Note biến thành task, hoặc quay lại bảng trắng mà không để dữ liệu nửa vời: hai collection được cập nhật trong cùng một MongoDB transaction.',
  },
  {
    icon: <IconUndo className="size-4 text-keep" />,
    title: 'Luôn có đường lùi',
    body: 'Hoàn tác promote trong 10 phút nếu lỡ tay. Nhật ký hoạt động lưu tối đa 90 ngày để xem lại những thay đổi gần đây.',
  },
];

const STACK = [
  { layer: 'Giao diện', items: ['Next.js 16 App Router', 'React 19', 'Tailwind CSS 4', 'tldraw'] },
  { layer: 'Máy chủ', items: ['Express 5', 'TypeScript 6', 'Zod', 'Mongoose'] },
  {
    layer: 'Dữ liệu',
    items: [
      'MongoDB 8 replica set',
      'MongoDB transaction',
      'Change Streams',
      'fractional-indexing',
    ],
  },
  { layer: 'Realtime', items: ['Socket.IO', 'MongoDB Change Streams', 'Presence theo board'] },
  { layer: 'Xác thực', items: ['Argon2', 'JWT trong cookie HttpOnly'] },
  { layer: 'Kiểm thử', items: ['Vitest', 'Supertest', 'MongoDB thật', 'Playwright'] },
  { layer: 'Triển khai', items: ['Docker Compose', 'Caddy', 'HTTPS', 'npm workspaces'] },
];

export function AboutContent() {
  return (
    <div className="bg-board">
      <section className="border-b border-line">
        <div className="mx-auto max-w-[1160px] px-5 pb-10 pt-12 sm:px-8 sm:pb-12 sm:pt-16">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end lg:gap-12">
            <div>
              <p className="text-[13px] font-semibold text-ink-2">Về NexTask</p>
              <h1 className="mt-2.5 max-w-[17ch] font-display text-[34px] font-semibold leading-[1.08] tracking-[-0.02em] text-ink sm:text-[46px]">
                Từ giấy note đến việc cần làm.
              </h1>
              <p className="mt-4 max-w-[56ch] text-[15.5px] leading-relaxed text-ink-2">
                NexTask là dự án mã nguồn mở cho các team Agile: gom bảng trắng brainstorm, bỏ phiếu
                bằng chấm, Kanban và lịch sử hoạt động vào cùng một workspace, để ý tưởng không nằm
                lại trên bảng sau buổi họp.
              </p>
              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
                <a
                  href={githubRepoUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="btn btn-primary w-full sm:w-auto"
                >
                  Xem mã nguồn trên GitHub
                  <IconExternal className="size-3.5" />
                </a>
                <Link href="/docs" className="btn btn-secondary w-full sm:w-auto">
                  Hướng dẫn nhanh
                </Link>
              </div>
            </div>

            <aside className="note-paper max-w-[380px] rounded-[12px] p-5 shadow-[3px_4px_0_rgba(16,28,36,0.14)] lg:justify-self-end">
              <p className="font-hand text-[23px] leading-tight text-note-ink">
                Một board, cả vòng retro
              </p>
              <ol className="mt-3 space-y-2 text-[13px] font-medium leading-relaxed text-note-ink">
                <li>Ghi ý tưởng lên giấy note trên bảng trắng.</li>
                <li>Chấm phiếu để cả nhóm chọn việc muốn làm.</li>
                <li>Chuyển note thành thẻ Kanban và theo dõi tới khi xong.</li>
              </ol>
              <p className="mt-3 border-t border-note-line/50 pt-3 text-[12px] font-medium leading-relaxed text-note-ink-soft">
                {siteName} · Phiên bản 1.1.0 · Mã nguồn mở
              </p>
            </aside>
          </div>
        </div>
      </section>

      <section aria-labelledby="cau-chuyen-title" className="scroll-mt-20 border-b border-line">
        <div className="mx-auto max-w-[1160px] px-5 py-12 sm:px-8 sm:py-16">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] lg:gap-14">
            <div>
              <h2
                id="cau-chuyen-title"
                className="font-display text-[28px] font-semibold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[34px]"
              >
                Câu chuyện dự án
              </h2>
              <p className="mt-3 max-w-[34ch] text-[14.5px] leading-relaxed text-ink-2">
                Một buổi retro tốt kết thúc bằng vài việc rõ ràng, chứ không chỉ bằng một bảng đầy
                giấy note.
              </p>
            </div>

            <div className="max-w-[66ch] space-y-4 text-[15px] leading-[1.75] text-ink-2">
              <p>
                Trong một buổi retro, ý tưởng thường bắt đầu bằng giấy note. Có người viết, cả nhóm
                chấm phiếu, rồi vài việc được chọn để làm tiếp. Nhưng khi buổi họp kết thúc, những
                tờ note hay nằm lại trên bảng, còn việc đã chốt phải chép tay sang một công cụ khác.
              </p>
              <p>
                NexTask gộp cả vòng đó vào một board. Bảng trắng tldraw để brainstorm theo khung
                Start / Stop / Continue; bỏ phiếu bằng chấm để chọn ý tưởng với ngân sách phiếu rõ
                ràng; promote biến note thành thẻ Kanban trong một MongoDB transaction. Đến cuối
                buổi, tab Báo cáo và trang Tổng kết giúp nhìn lại số phiếu, ý tưởng chờ xử lý và thẻ
                đang kẹt.
              </p>
              <p>
                Cả nhóm làm trên cùng một workspace theo thời gian thực: thay đổi đồng bộ qua
                Socket.IO và MongoDB Change Streams, presence cho biết ai đang ở trên board, còn
                nhật ký hoạt động lưu lại các thao tác promote, demote và hoàn tác.
              </p>
              <p>
                NexTask là dự án mã nguồn mở ở phiên bản 1.1.0, có thể tự chạy bằng Docker Compose.
                Toàn bộ mã nguồn, tài liệu kỹ thuật và hướng dẫn triển khai nằm trên GitHub.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="nguyen-tac-title" className="border-b border-line">
        <div className="mx-auto max-w-[1160px] px-5 py-12 sm:px-8 sm:py-16">
          <h2
            id="nguyen-tac-title"
            className="font-display text-[28px] font-semibold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[34px]"
          >
            Cách dự án được xây
          </h2>
          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {PRINCIPLES.map((item) => (
              <article
                key={item.title}
                className="rounded-[14px] border border-line bg-surface p-5 shadow-[var(--shadow-paper)] sm:p-6"
              >
                <span
                  aria-hidden="true"
                  className="grid size-8 place-items-center rounded-[7px] border border-line bg-surface-2"
                >
                  {item.icon}
                </span>
                <h3 className="mt-3.5 font-display text-[18px] font-semibold leading-snug tracking-[-0.01em] text-ink">
                  {item.title}
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-ink-2">{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="cong-nghe-title" className="scroll-mt-20 border-b border-line">
        <div className="mx-auto max-w-[1160px] px-5 py-12 sm:px-8 sm:py-16">
          <div className="max-w-[60ch]">
            <h2
              id="cong-nghe-title"
              className="font-display text-[28px] font-semibold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[34px]"
            >
              Công nghệ
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
              Những công cụ đang chạy NexTask, xếp theo tầng trong một monorepo npm workspaces.
            </p>
          </div>

          <div className="mt-7 rounded-[14px] border border-line bg-surface shadow-[var(--shadow-paper)]">
            <dl className="divide-y divide-line">
              {STACK.map((row) => (
                <div
                  key={row.layer}
                  className="grid gap-2 px-5 py-4 sm:grid-cols-[152px_minmax(0,1fr)] sm:gap-6 sm:px-6"
                >
                  <dt className="font-display text-[14.5px] font-semibold leading-relaxed tracking-[-0.005em] text-ink">
                    {row.layer}
                  </dt>
                  <dd className="flex flex-wrap gap-1.5">
                    {row.items.map((item) => (
                      <span
                        key={item}
                        className="inline-flex items-center rounded-[6px] border border-line bg-surface-2 px-2 py-1 text-[12.5px] font-medium leading-snug text-ink-2"
                      >
                        {item}
                      </span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <p className="mt-4 max-w-[72ch] text-[13px] leading-relaxed text-ink-3">
            Stack và các quyết định kỹ thuật được ghi lại trong README và thư mục{' '}
            <code className="rounded-[4px] border border-line bg-surface-2 px-1 py-0.5 text-[12px] text-ink-2">
              docs
            </code>{' '}
            của repository.
          </p>
        </div>
      </section>

      <section aria-labelledby="github-title" className="scroll-mt-20">
        <div className="mx-auto max-w-[1160px] px-5 py-12 sm:px-8 sm:py-16">
          <div className="grid gap-8 rounded-[20px] border border-line bg-surface p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:p-10">
            <div>
              <h2
                id="github-title"
                className="font-display text-[26px] font-semibold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[32px]"
              >
                Mã nguồn mở trên GitHub
              </h2>
              <p className="mt-3 max-w-[58ch] text-[15px] leading-relaxed text-ink-2">
                Đọc mã, mở issue hoặc tự chạy bản của riêng bạn. README trên GitHub có hướng dẫn cài
                đặt, kiến trúc, kiểm thử và triển khai production.
              </p>
              <p className="mt-3 break-all text-[13px] text-ink-3">
                <a
                  href={githubRepoUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="rounded-[4px] underline underline-offset-4 hover:text-ink"
                >
                  github.com/khoavo1501/NexTask
                </a>
              </p>
              <p className="mt-4 text-[13.5px] leading-relaxed text-ink-3">
                Chưa muốn đọc mã?{' '}
                <Link
                  href="/demo"
                  className="rounded-[4px] font-semibold text-keep underline underline-offset-4 hover:text-ink"
                >
                  Thử bản demo
                </Link>{' '}
                hoặc{' '}
                <Link
                  href="/templates"
                  className="rounded-[4px] font-semibold text-keep underline underline-offset-4 hover:text-ink"
                >
                  chọn mẫu retro
                </Link>{' '}
                để bắt đầu.
              </p>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap lg:flex-col lg:items-stretch">
              <a
                href={githubRepoUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="btn btn-primary"
              >
                GitHub repo
                <IconExternal className="size-3.5" />
              </a>
              <a
                href={`${githubRepoUrl}/tree/main/docs`}
                target="_blank"
                rel="noreferrer noopener"
                className="btn btn-secondary"
              >
                Tài liệu trong repo
                <IconExternal className="size-3.5" />
              </a>
              <Link href="/docs" className={NOTE_BUTTON}>
                Hướng dẫn nhanh
                <IconArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
