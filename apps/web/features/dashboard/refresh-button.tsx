'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { IconRefresh } from '../../components/icons';

interface RefreshButtonProps {
  label?: string;
  className?: string;
  withIcon?: boolean;
}

/** Nút tải lại dữ liệu server của trang hiện tại (router.refresh). */
export function RefreshButton({
  label = 'Thử lại',
  className = 'btn btn-secondary btn-sm',
  withIcon = true,
}: RefreshButtonProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      onClick={() => startTransition(() => router.refresh())}
      disabled={pending}
      aria-busy={pending}
      className={className}
    >
      {withIcon ? (
        <IconRefresh className={`size-3.5 ${pending ? 'motion-safe:animate-spin' : ''}`} />
      ) : null}
      {pending ? 'Đang tải lại…' : label}
    </button>
  );
}
