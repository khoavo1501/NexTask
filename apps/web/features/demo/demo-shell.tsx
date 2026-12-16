'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import type { DemoVariant } from './demo-state';

function DemoSkeleton({ compact }: { compact: boolean }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={`flex flex-col justify-center gap-3 rounded-[18px] border border-line bg-surface ${
        compact ? 'min-h-[540px] p-4' : 'min-h-[760px] p-5'
      }`}
    >
      <span className="rounded-[12px] border border-line bg-surface-2 px-4 py-3 text-[13px] text-ink-2">
        Đang chuẩn bị bảng demo…
      </span>
      <div className="grid gap-3 md:grid-cols-3" aria-hidden="true">
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="min-h-[140px] rounded-[10px] border-2 border-dashed border-line bg-surface-2/60"
          />
        ))}
      </div>
      <div className="flex gap-3 overflow-hidden" aria-hidden="true">
        {Array.from({ length: compact ? 3 : 4 }, (_, index) => (
          <div
            key={index}
            className="h-[180px] w-[176px] shrink-0 rounded-[10px] border border-line bg-surface-2/60"
          />
        ))}
      </div>
    </div>
  );
}

const loadDemoBoard = () => import('./demo-board').then((module) => module.DemoBoard);

const FullDemoBoard = dynamic(loadDemoBoard, {
  ssr: false,
  loading: () => <DemoSkeleton compact={false} />,
});

const CompactDemoBoard = dynamic(loadDemoBoard, {
  ssr: false,
  loading: () => <DemoSkeleton compact />,
});

export function DemoShell({ variant = 'full' }: { variant?: DemoVariant }) {
  return variant === 'compact' ? (
    <CompactDemoBoard variant="compact" />
  ) : (
    <FullDemoBoard variant="full" />
  );
}

/**
 * Bản nhúng ở trang chủ: chỉ tải mã tương tác khi người xem cuộn gần tới #demo,
 * để JavaScript của bảng demo không cạnh tranh với nội dung hero lúc tải trang.
 * Skeleton (được render sẵn từ máy chủ) giữ chỗ nên không nhảy bố cục.
 */
export function LazyCompactDemo() {
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const node = anchorRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setReady(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setReady(true);
          observer.disconnect();
        }
      },
      { rootMargin: '1200px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={anchorRef}>
      {ready ? <CompactDemoBoard variant="compact" /> : <DemoSkeleton compact />}
    </div>
  );
}
