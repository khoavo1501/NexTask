import type { ReactNode } from 'react';

interface EmptyStateProps {
  illustration: ReactNode;
  title: string;
  description: ReactNode;
  action?: ReactNode;
  size?: 'md' | 'sm';
  className?: string;
  /** Lớp bọc minh hoạ, mặc định tự căn giữa và giới hạn bề rộng. */
  illustrationClassName?: string;
}

/** Trạng thái rỗng: minh hoạ giấy note + lời mời làm việc tiếp theo. */
export function EmptyState({
  illustration,
  title,
  description,
  action,
  size = 'md',
  className = '',
  illustrationClassName = 'mx-auto w-full max-w-[200px]',
}: EmptyStateProps) {
  const compact = size === 'sm';
  return (
    <div
      className={`rounded-[10px] border border-dashed border-line-strong bg-surface/70 text-center ${
        compact ? 'px-4 py-4' : 'px-5 py-6'
      } ${className}`}
    >
      <div className={illustrationClassName} aria-hidden="true">
        {illustration}
      </div>
      <p
        className={`font-display font-semibold leading-snug tracking-[-0.01em] text-ink ${
          compact ? 'mt-2 text-[15px]' : 'mt-2.5 text-[18px]'
        }`}
      >
        {title}
      </p>
      <div
        className={`mx-auto mt-1.5 max-w-[46ch] leading-relaxed text-ink-2 ${
          compact ? 'text-[12.5px]' : 'text-[13.5px]'
        }`}
      >
        {description}
      </div>
      {action ? <div className="mt-4 flex flex-wrap justify-center gap-2">{action}</div> : null}
    </div>
  );
}
