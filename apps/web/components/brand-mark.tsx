interface BrandMarkProps {
  tone?: 'default' | 'inverse';
  compact?: boolean;
}

export function BrandMark({ tone = 'default', compact = false }: BrandMarkProps) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg viewBox="0 0 28 28" aria-hidden="true" className="size-6 shrink-0" fill="none">
        <rect
          x="3.5"
          y="4"
          width="12.5"
          height="12.5"
          rx="1.6"
          transform="rotate(-5 3.5 4)"
          fill="#f5ce4b"
          stroke="#35290a"
          strokeWidth="1.3"
        />
        <rect
          x="12.5"
          y="11.5"
          width="12.5"
          height="12.5"
          rx="1.8"
          fill={tone === 'inverse' ? '#eaf0f2' : '#16242d'}
        />
        <path
          d="M15.8 17.9l2 2 3.7-4.1"
          stroke={tone === 'inverse' ? '#16242d' : '#f7f8f5'}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {compact ? null : (
        <span className="font-display text-[17px] font-bold tracking-[-0.01em]">NexTask</span>
      )}
    </span>
  );
}
