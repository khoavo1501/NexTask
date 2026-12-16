'use client';

import type { UserDto } from '@nextask/contracts';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ApiClientError, getMe, logout } from '../lib/api';
import { initials } from '../lib/display';
import { IconLogOut } from './icons';

interface AuthHeaderProps {
  compact?: boolean;
}

export function AuthHeader({ compact = false }: AuthHeaderProps) {
  const router = useRouter();
  const [user, setUser] = useState<UserDto | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let active = true;

    getMe()
      .then((currentUser) => {
        if (active) setUser(currentUser);
      })
      .catch((error: unknown) => {
        if (error instanceof ApiClientError && error.status === 401 && active) {
          router.replace('/login');
        }
      });

    return () => {
      active = false;
    };
  }, [router]);

  async function handleLogout() {
    setPending(true);
    try {
      await logout();
      router.replace('/login');
    } finally {
      setPending(false);
    }
  }

  if (!user) {
    if (compact) {
      return (
        <div className="flex items-center gap-1.5">
          <span className="sr-only">Đang tải tài khoản…</span>
          <span
            aria-hidden="true"
            className="inline-block h-8 w-[37px] rounded-[7px] border border-line bg-surface-2 sm:w-[71px] md:w-[134px]"
          />
        </div>
      );
    }
    return <span className="text-[12px] text-ink-3">Đang tải tài khoản…</span>;
  }

  if (compact) {
    return (
      <div className="flex items-center gap-1.5">
        <span
          title={user.name}
          className="hidden size-7 place-items-center rounded-full border border-line bg-surface-2 text-[11px] font-semibold text-ink-2 sm:grid"
        >
          {initials(user.name)}
        </span>
        <button
          type="button"
          onClick={() => void handleLogout()}
          disabled={pending}
          className="btn btn-ghost btn-sm"
          title={`Đăng xuất khỏi ${user.name}`}
        >
          <IconLogOut className="size-3.5" />
          <span className="hidden md:inline">{pending ? 'Đang thoát…' : 'Đăng xuất'}</span>
          <span className="sr-only md:hidden">{pending ? 'Đang thoát…' : 'Đăng xuất'}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface py-1 pl-1 pr-3">
        <span className="grid size-7 place-items-center rounded-full bg-ink text-[11px] font-semibold text-board">
          {initials(user.name)}
        </span>
        <span className="max-w-[10rem] truncate text-[13px] font-medium text-ink">{user.name}</span>
      </span>
      <Link href="/health" className="btn btn-ghost btn-sm">
        Trạng thái hệ thống
      </Link>
      <button
        type="button"
        onClick={() => void handleLogout()}
        disabled={pending}
        className="btn btn-secondary btn-sm"
      >
        <IconLogOut className="size-3.5" />
        {pending ? 'Đang thoát…' : 'Đăng xuất'}
      </button>
    </div>
  );
}
