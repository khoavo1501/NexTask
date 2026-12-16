'use client';

import type { UserDto } from '@nextask/contracts';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import {
  IconActivity,
  IconChevronDown,
  IconLogOut,
  IconMoon,
  IconSun,
} from '../../components/icons';
import { logout } from '../../lib/api';
import { initials } from '../../lib/display';

type Theme = 'light' | 'dark';

const MENU_ITEM_SELECTOR = '[role="menuitem"]:not([disabled])';

interface UserMenuProps {
  user: UserDto | null;
}

export function UserMenu({ user }: UserMenuProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [focusFirst, setFocusFirst] = useState(false);
  const [theme, setTheme] = useState<Theme | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setTheme(document.documentElement.classList.contains('dark') ? 'dark' : 'light');
  }, []);

  useEffect(() => {
    if (!open) return;
    function handlePointerDown(event: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [open]);

  useEffect(() => {
    if (!open || !focusFirst) return;
    const first = menuRef.current?.querySelector<HTMLElement>(MENU_ITEM_SELECTOR);
    first?.focus();
    setFocusFirst(false);
  }, [open, focusFirst]);

  function closeAndFocusTrigger() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  function toggleTheme() {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.classList.toggle('dark', next === 'dark');
    try {
      localStorage.setItem('nextask-theme', next);
    } catch {
      // Trình duyệt chặn localStorage: chỉ đổi trong phiên này.
    }
    setTheme(next);
    setOpen(false);
    triggerRef.current?.focus();
  }

  async function handleLogout() {
    setPending(true);
    setError(null);
    try {
      await logout();
      router.replace('/login');
    } catch {
      setError('Không đăng xuất được. Kiểm tra kết nối rồi thử lại.');
      setPending(false);
    }
  }

  function handleMenuKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      closeAndFocusTrigger();
      return;
    }
    if (event.key === 'Tab') {
      setOpen(false);
      return;
    }
    if (
      event.key !== 'ArrowDown' &&
      event.key !== 'ArrowUp' &&
      event.key !== 'Home' &&
      event.key !== 'End'
    ) {
      return;
    }
    const items = [...(menuRef.current?.querySelectorAll<HTMLElement>(MENU_ITEM_SELECTOR) ?? [])];
    if (items.length === 0) return;
    event.preventDefault();
    const currentIndex = items.findIndex((item) => item === document.activeElement);
    let nextIndex = 0;
    if (event.key === 'ArrowDown')
      nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % items.length;
    else if (event.key === 'ArrowUp') {
      nextIndex = currentIndex <= 0 ? items.length - 1 : currentIndex - 1;
    } else if (event.key === 'End') nextIndex = items.length - 1;
    items[nextIndex]?.focus();
  }

  if (!user) {
    return (
      <span
        className="inline-grid h-8 place-items-center rounded-full border border-line bg-surface-2 px-3 text-[11.5px] font-medium text-ink-3"
        role="status"
      >
        Tài khoản
      </span>
    );
  }

  const themeLabel =
    theme === 'dark'
      ? 'Chuyển sang giao diện sáng'
      : theme === 'light'
        ? 'Chuyển sang giao diện tối'
        : 'Đổi giao diện sáng/tối';

  const itemClass =
    'flex w-full items-center gap-2 rounded-[6px] px-2.5 py-2 text-left text-[13px] font-medium text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink disabled:cursor-not-allowed disabled:opacity-60';

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? 'user-menu' : undefined}
        aria-label={`Menu tài khoản của ${user.name}`}
        title={`Tài khoản: ${user.name}`}
        onClick={() => {
          setError(null);
          if (!open) setFocusFirst(true);
          setOpen((value) => !value);
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            setOpen(true);
            setFocusFirst(true);
          }
        }}
        className="inline-flex h-8 items-center gap-1 rounded-full border border-line bg-surface py-0.5 pl-0.5 pr-1.5 text-ink-2 transition-colors hover:border-line-strong hover:text-ink"
      >
        <span className="grid size-7 place-items-center rounded-full bg-ink text-[11px] font-semibold text-board">
          {initials(user.name)}
        </span>
        <IconChevronDown className={`size-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open ? (
        <div
          ref={menuRef}
          id="user-menu"
          role="menu"
          aria-label="Tài khoản"
          onKeyDown={handleMenuKeyDown}
          className="absolute right-0 top-[calc(100%+6px)] z-50 w-[248px] rounded-[10px] border border-line bg-surface p-1 shadow-[var(--shadow-float)]"
        >
          <div className="border-b border-line px-2.5 pb-2.5 pt-2">
            <p className="text-[11px] font-semibold text-ink-3">Hồ sơ</p>
            <p className="mt-0.5 truncate text-[13.5px] font-semibold text-ink">{user.name}</p>
            <p className="truncate text-[12px] text-ink-3">{user.email}</p>
          </div>
          <div className="mt-1 flex flex-col">
            <button type="button" role="menuitem" onClick={toggleTheme} className={itemClass}>
              {theme === 'dark' ? (
                <IconSun className="size-4 shrink-0" />
              ) : (
                <IconMoon className="size-4 shrink-0" />
              )}
              <span className="min-w-0 flex-1">{themeLabel}</span>
            </button>
            <Link
              href="/health"
              role="menuitem"
              onClick={() => setOpen(false)}
              className={itemClass}
            >
              <IconActivity className="size-4 shrink-0" />
              <span className="min-w-0 flex-1">Trạng thái hệ thống</span>
            </Link>
            <button
              type="button"
              role="menuitem"
              onClick={() => void handleLogout()}
              disabled={pending}
              className={`${itemClass} text-halt hover:bg-halt/10 hover:text-halt`}
            >
              <IconLogOut className="size-4 shrink-0" />
              <span className="min-w-0 flex-1">{pending ? 'Đang thoát…' : 'Đăng xuất'}</span>
            </button>
          </div>
          {error ? (
            <p
              role="alert"
              className="mx-1 mb-1 mt-1 rounded-[6px] border border-halt/30 bg-halt/10 px-2 py-1.5 text-[11.5px] leading-snug text-halt"
            >
              {error}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
