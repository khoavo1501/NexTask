'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { BrandMark } from '../../components/brand-mark';
import { IconExternal, IconMenu, IconX } from '../../components/icons';
import { ThemeToggle } from '../../components/theme-toggle';

const NAV_LINKS = [
  { href: '#tinh-nang', label: 'Tính năng', external: false },
  { href: '#cach-hoat-dong', label: 'Cách hoạt động', external: false },
  { href: '/templates', label: 'Mẫu retro', external: false },
  { href: '/docs', label: 'Hướng dẫn', external: false },
  { href: '/about', label: 'Về NexTask', external: false },
] as const;

const NOTE_BUTTON =
  'btn border-note-line bg-note text-note-ink shadow-[2px_2px_0_rgba(16,28,36,0.16)] hover:bg-note-paper hover:text-note-ink';

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
    }

    function handlePointerDown(event: PointerEvent) {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    const desktop = window.matchMedia('(min-width: 1024px)');
    function handleDesktopChange(event: MediaQueryListEvent) {
      if (event.matches) setOpen(false);
    }

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    desktop.addEventListener('change', handleDesktopChange);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
      desktop.removeEventListener('change', handleDesktopChange);
    };
  }, [open]);

  function resolveHref(href: string) {
    if (href.startsWith('#') && pathname !== '/') return `/${href}`;
    return href;
  }

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 border-b border-line/80 bg-board/90 backdrop-blur-md"
    >
      <div className="relative mx-auto flex h-16 max-w-[1160px] items-center justify-between gap-4 px-5 sm:px-8">
        <Link
          href="/"
          className="inline-flex shrink-0 rounded-[6px]"
          aria-label="NexTask — trang chủ"
        >
          <BrandMark />
        </Link>

        <nav aria-label="Điều hướng chính" className="hidden items-center gap-0.5 lg:flex">
          {NAV_LINKS.map((item) => {
            const wideOnly = 'wideOnly' in item && item.wideOnly;
            const current = !item.external && !item.href.startsWith('#') && pathname === item.href;
            return (
              <a
                key={item.href}
                href={resolveHref(item.href)}
                {...(item.external ? { target: '_blank', rel: 'noreferrer noopener' } : {})}
                aria-current={current ? 'page' : undefined}
                className={`${wideOnly ? 'hidden xl:inline-flex' : 'inline-flex'} items-center gap-1 rounded-[7px] px-2.5 py-2 text-[13px] font-medium transition-colors hover:bg-surface-2 hover:text-ink ${
                  current ? 'bg-surface text-ink' : 'text-ink-2'
                }`}
              >
                {item.label}
                {item.external ? <IconExternal className="size-3" /> : null}
              </a>
            );
          })}
        </nav>

        <div className="hidden items-center gap-1.5 lg:flex">
          <ThemeToggle />
          <Link href="/login" className="btn btn-ghost">
            Đăng nhập
          </Link>
          <Link href="/register" className={NOTE_BUTTON}>
            Tạo board miễn phí
          </Link>
        </div>

        <div className="flex items-center gap-1.5 lg:hidden">
          <ThemeToggle />
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="menu-di-dong"
            aria-label={open ? 'Đóng menu' : 'Mở menu'}
            className="grid size-10 place-items-center rounded-[8px] border border-line bg-surface text-ink transition-colors hover:bg-surface-2"
          >
            {open ? <IconX className="size-5" /> : <IconMenu className="size-5" />}
          </button>
        </div>

        {open ? (
          <div
            id="menu-di-dong"
            className="absolute inset-x-4 top-[calc(100%+8px)] rounded-[12px] border border-line bg-surface p-2 shadow-[var(--shadow-float)] lg:hidden"
          >
            <nav aria-label="Điều hướng di động" className="flex flex-col">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={resolveHref(item.href)}
                  {...(item.external ? { target: '_blank', rel: 'noreferrer noopener' } : {})}
                  onClick={() => setOpen(false)}
                  className="flex min-h-11 items-center gap-1.5 rounded-[8px] px-3 text-[15px] font-medium text-ink transition-colors hover:bg-surface-2"
                >
                  {item.label}
                  {item.external ? <IconExternal className="size-3.5 text-ink-3" /> : null}
                </a>
              ))}
            </nav>
            <div className="mt-2 grid gap-2 border-t border-line pt-3">
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="btn btn-secondary btn-lg w-full"
              >
                Đăng nhập
              </Link>
              <Link
                href="/register"
                onClick={() => setOpen(false)}
                className={`${NOTE_BUTTON} btn-lg w-full`}
              >
                Tạo board miễn phí
              </Link>
            </div>
          </div>
        ) : null}
      </div>
    </header>
  );
}
