import Link from 'next/link';
import type { ReactNode } from 'react';
import { BrandMark } from './brand-mark';
import { TornNoteIllustration } from './illustrations';
import { ThemeToggle } from './theme-toggle';

interface ErrorCardProps {
  headingId?: string;
  variant?: 'torn' | 'dropped';
  label?: string;
  title: string;
  description: ReactNode;
  actions: ReactNode;
}

/** Thẻ lỗi dùng chung: giấy note bị xé/rơi kèm lời giải thích và nút quay về. */
export function ErrorCard({
  headingId = 'error-title',
  variant = 'torn',
  label,
  title,
  description,
  actions,
}: ErrorCardProps) {
  return (
    <section
      aria-labelledby={headingId}
      className="rounded-[14px] border border-line bg-surface p-6 text-center shadow-[var(--shadow-paper)] sm:p-8"
    >
      <TornNoteIllustration
        variant={variant}
        label={label}
        className="mx-auto h-auto w-[220px] max-w-full"
      />
      <h1
        id={headingId}
        className="mt-3 font-display text-[25px] font-semibold leading-[1.12] tracking-[-0.015em] text-ink sm:text-[28px]"
      >
        {title}
      </h1>
      <div className="mx-auto mt-2 max-w-[42ch] text-[13.5px] leading-relaxed text-ink-2">
        {description}
      </div>
      <div className="mt-5 flex flex-wrap justify-center gap-2">{actions}</div>
    </section>
  );
}

/** Trang lỗi toàn màn hình cho 404 và 500. */
export function ErrorScreen(props: ErrorCardProps) {
  return (
    <main className="grid min-h-dvh place-items-center bg-board px-5 py-8 text-ink">
      <div className="w-full max-w-[440px]">
        <div className="flex items-center justify-between">
          <Link href="/" aria-label="NexTask — về trang chủ" className="inline-flex rounded-[6px]">
            <BrandMark />
          </Link>
          <ThemeToggle />
        </div>
        <div className="mt-5">
          <ErrorCard {...props} />
        </div>
      </div>
    </main>
  );
}
