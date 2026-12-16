import type { ReactNode } from 'react';
import { SiteFooter } from '../../features/marketing/site-footer';
import { SiteHeader } from '../../features/marketing/site-header';

export default function MarketingLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="flex min-h-screen flex-col bg-board">
      <a
        href="#noi-dung"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[8px] focus:border focus:border-line focus:bg-surface focus:px-3.5 focus:py-2.5 focus:text-[14px] focus:font-semibold focus:text-ink"
      >
        Bỏ qua đến nội dung
      </a>
      <SiteHeader />
      <main id="noi-dung" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
