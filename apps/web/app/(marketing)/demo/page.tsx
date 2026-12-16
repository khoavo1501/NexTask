import type { Metadata } from 'next';
import Link from 'next/link';
import { IconAlert, IconArrowLeft, IconArrowRight, IconCheck } from '../../../components/icons';
import { DemoShell } from '../../../features/demo/demo-shell';
import { siteName } from '../../../lib/site';

const title = 'Demo tương tác — thử bảng trắng, bỏ phiếu và Kanban';
const description =
  'Thử NexTask ngay trên trình duyệt, không cần đăng nhập: kéo giấy note Start/Stop/Continue, chấm phiếu, promote note thành thẻ Kanban rồi kéo thả và hoàn tác.';

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: '/demo',
  },
  openGraph: {
    type: 'website',
    locale: 'vi_VN',
    url: '/demo',
    siteName,
    title: `${title} · ${siteName}`,
    description,
    images: [
      {
        url: '/og.png',
        width: 1200,
        height: 630,
        alt: 'NexTask — bảng trắng, bỏ phiếu và Kanban trong một workspace',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${title} · ${siteName}`,
    description,
    images: ['/og.png'],
  },
};

const HIGHLIGHTS = [
  'Không cần tài khoản, dữ liệu chỉ nằm trong tab này',
  'Kéo thả bằng chuột hoặc cảm ứng trên điện thoại',
  'Chơi bằng bàn phím: ←/→ đổi nhóm hoặc cột, P promote, V bỏ phiếu',
];

export default function DemoPage() {
  return (
    <div className="bg-board">
      <div className="mx-auto max-w-[1160px] px-5 pb-16 pt-8 sm:px-8 sm:pb-20 sm:pt-10">
        <Link
          href="/"
          className="inline-flex min-h-9 items-center gap-1.5 rounded-[6px] text-[13px] font-semibold text-ink-2 transition-colors hover:text-ink"
        >
          <IconArrowLeft className="size-3.5" />
          Về trang chủ
        </Link>

        <div className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)] lg:items-end lg:gap-12">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-note-line/70 bg-note-paper/70 px-3 py-1 text-[12px] font-semibold text-note-ink">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-note-ink" />
              Bản demo — dữ liệu giả, không gọi API
            </p>
            <h1 className="mt-3 max-w-[680px] font-display text-[32px] font-semibold leading-[1.08] tracking-[-0.02em] text-ink sm:text-[42px]">
              Thử bảng retro ngay trên trình duyệt.
            </h1>
            <p className="mt-4 max-w-[600px] text-[15px] leading-relaxed text-ink-2 sm:text-[16px]">
              Đây là bản mô phỏng của quy trình thật trong NexTask: gom ý kiến lên bảng trắng, bỏ
              phiếu bằng chấm, chuyển note đã chọn thành thẻ Kanban rồi sắp xếp công việc. Mọi thao
              tác chỉ diễn ra trong trình duyệt của bạn và sẽ mất khi tải lại trang.
            </p>
          </div>

          <ul className="grid gap-2">
            {HIGHLIGHTS.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 rounded-[10px] border border-line bg-surface px-3 py-2.5 text-[13px] leading-snug text-ink-2"
              >
                <IconCheck className="mt-0.5 size-3.5 shrink-0 text-go" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <h2 className="sr-only">Bảng demo tương tác</h2>
        <div className="mt-8">
          <DemoShell variant="full" />
        </div>

        <div className="mt-8 flex flex-col gap-4 rounded-[16px] border border-line bg-surface p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-[8px] border border-note-line bg-note-paper text-note-ink">
              <IconAlert className="size-4" />
            </span>
            <div>
              <p className="font-display text-[16px] font-semibold text-ink">
                Đây là bản demo, đăng ký để lưu board thật.
              </p>
              <p className="mt-1 max-w-[560px] text-[13px] leading-relaxed text-ink-2">
                Board thật lưu trên máy chủ, mời cả team cùng lúc, đồng bộ realtime và ghi lại lịch
                sử hoạt động trong 90 ngày.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Link href="/login" className="btn btn-secondary">
              Đăng nhập
            </Link>
            <Link
              href="/register"
              className="btn border-note-line bg-note text-note-ink shadow-[2px_2px_0_rgba(16,28,36,0.16)] hover:bg-note-paper hover:text-note-ink"
            >
              Tạo board miễn phí
              <IconArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
