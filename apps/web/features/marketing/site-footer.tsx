import Link from 'next/link';
import { BrandMark } from '../../components/brand-mark';
import { IconExternal } from '../../components/icons';
import { githubRepoUrl } from '../../lib/site';

const LINK_GROUP = 'flex flex-col items-start gap-2.5 text-[13.5px] leading-snug text-ink-2';
const LINK = 'rounded-[4px] underline-offset-4 transition-colors hover:text-ink hover:underline';

export function SiteFooter() {
  return (
    <footer id="tai-lieu" className="scroll-mt-20 border-t border-line bg-board">
      <div className="mx-auto max-w-[1160px] px-5 py-12 sm:px-8 sm:py-14">
        <div className="grid gap-10 md:grid-cols-[minmax(0,1.3fr)_repeat(3,minmax(0,0.7fr))] md:gap-8">
          <div>
            <Link href="/" className="inline-flex rounded-[6px]" aria-label="NexTask — trang chủ">
              <BrandMark />
            </Link>
            <p className="mt-3 max-w-[42ch] text-[13.5px] leading-relaxed text-ink-3">
              Board retro cho team Agile: bảng trắng, bỏ phiếu bằng chấm và Kanban trên cùng một
              workspace. Từ giấy note đến việc cần làm, đồng bộ theo thời gian thực.
            </p>
            <p className="mt-3 text-[12.5px] text-ink-3">Phiên bản 1.1.0</p>
          </div>

          <nav aria-label="Sản phẩm" className={LINK_GROUP}>
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-3">
              Sản phẩm
            </p>
            <a href="/#tinh-nang" className={LINK}>
              Tính năng
            </a>
            <a href="/#cach-hoat-dong" className={LINK}>
              Cách hoạt động
            </a>
            <Link href="/templates" className={LINK}>
              Mẫu retro
            </Link>
            <a href="/#cau-hoi" className={LINK}>
              Câu hỏi thường gặp
            </a>
            <Link href="/demo" className={LINK}>
              Xem demo
            </Link>
          </nav>

          <nav aria-label="Tài nguyên" className={LINK_GROUP}>
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-3">
              Tài nguyên
            </p>
            <Link href="/docs" className={LINK}>
              Hướng dẫn nhanh
            </Link>
            <Link href="/about" className={LINK}>
              Về NexTask
            </Link>
            <a
              href={githubRepoUrl}
              target="_blank"
              rel="noreferrer noopener"
              className={`${LINK} inline-flex items-center gap-1`}
            >
              GitHub repo
              <IconExternal className="size-3" />
            </a>
            <a
              href={`${githubRepoUrl}/tree/main/docs`}
              target="_blank"
              rel="noreferrer noopener"
              className={`${LINK} inline-flex items-center gap-1`}
            >
              Tài liệu kỹ thuật
              <IconExternal className="size-3" />
            </a>
            <Link href="/health" className={LINK}>
              Trạng thái hệ thống
            </Link>
          </nav>

          <nav aria-label="Tài khoản" className={LINK_GROUP}>
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-3">
              Tài khoản
            </p>
            <Link href="/login" className={LINK}>
              Đăng nhập
            </Link>
            <Link href="/register" className={LINK}>
              Tạo board miễn phí
            </Link>
            <a href="/#final-cta" className={LINK}>
              Bắt đầu
            </a>
          </nav>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-line pt-5 text-[12.5px] leading-relaxed text-ink-3 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} NexTask. Dự án mã nguồn mở.</p>
          <p>Next.js · Express · MongoDB · Docker Compose · Caddy</p>
        </div>
      </div>
    </footer>
  );
}
