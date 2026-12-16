import type { FrameColor, RetroTemplate } from './templates-data';

export const FRAME_LEGEND_COLOR: Record<FrameColor, string> = {
  yellow: 'var(--c-note)',
  red: 'var(--c-stop)',
  green: 'var(--c-start)',
  blue: 'var(--c-continue)',
  orange: 'var(--c-high)',
  violet: 'var(--c-ink-3)',
};

const PREVIEW_PALETTE: Record<FrameColor, { dot: string; border: string; wash: string }> = {
  yellow: { dot: '#c7a02c', border: '#d9bd68', wash: '#fbf3d4' },
  red: { dot: '#b93131', border: '#dba09c', wash: '#fbeeec' },
  green: { dot: '#17694a', border: '#93c1ac', wash: '#ecf6f0' },
  blue: { dot: '#1f5fbf', border: '#9bbbe5', wash: '#edf3fc' },
  orange: { dot: '#b86a16', border: '#dcb485', wash: '#fcf2e7' },
  violet: { dot: '#6b4fbf', border: '#b7a8e0', wash: '#f2eefb' },
};

const NOTE_TONES = ['#f5ce4b', '#b8d9f4', '#b7dfbf'] as const;
const NOTE_WIDTHS = ['78%', '58%', '66%'] as const;

interface TemplatePreviewProps {
  template: RetroTemplate;
  variant?: 'card' | 'detail';
}

export function TemplatePreview({ template, variant = 'card' }: TemplatePreviewProps) {
  const detail = variant === 'detail';
  const grid = template.frames.length > 3;
  const notesPerFrame = grid ? (detail ? 2 : 1) : detail ? 3 : 2;

  return (
    <div
      aria-hidden="true"
      className={`relative aspect-[16/10] w-full select-none overflow-hidden rounded-[12px] border border-[#cfd9d3] bg-[#f5f7f3] shadow-[0_10px_22px_-16px_rgba(16,28,36,0.45)] ${
        detail ? 'p-3.5 sm:p-5' : 'p-2.5'
      }`}
      style={{
        backgroundImage: 'radial-gradient(#c5d0c9 0.9px, transparent 1px)',
        backgroundSize: detail ? '14px 14px' : '10px 10px',
      }}
    >
      <div
        className={`grid h-full min-h-0 gap-2 ${grid ? 'grid-cols-2' : 'grid-cols-3'} ${
          detail ? 'sm:gap-3' : ''
        }`}
      >
        {template.frames.map((frame) => {
          const palette = PREVIEW_PALETTE[frame.color];
          return (
            <div
              key={frame.name}
              className="flex min-h-0 min-w-0 flex-col overflow-hidden rounded-[8px] border bg-white/70"
              style={{ borderColor: palette.border }}
            >
              <div
                className={`flex items-center gap-1.5 border-b px-1.5 py-1 ${
                  detail ? 'sm:px-2 sm:py-1.5' : ''
                }`}
                style={{ backgroundColor: palette.wash, borderColor: palette.border }}
              >
                <span
                  className="size-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: palette.dot }}
                />
                <span
                  className={`truncate font-semibold leading-none text-[#22323b] ${
                    detail ? 'text-[10px] sm:text-[12.5px]' : 'text-[9px] sm:text-[9.5px]'
                  }`}
                >
                  {frame.name}
                </span>
              </div>
              <div
                className={`flex min-h-0 flex-1 flex-col gap-1 ${
                  detail ? 'p-1.5 sm:gap-1.5 sm:p-2' : 'p-1'
                }`}
              >
                {Array.from({ length: notesPerFrame }, (_, noteIndex) => (
                  <span
                    key={noteIndex}
                    className={`block shrink-0 rounded-[2px] border border-black/10 shadow-[1px_1px_0_rgba(16,28,36,0.1)] ${
                      detail ? 'h-2.5 sm:h-3.5' : 'h-1.5 sm:h-2'
                    }`}
                    style={{
                      width: NOTE_WIDTHS[noteIndex % NOTE_WIDTHS.length],
                      backgroundColor: NOTE_TONES[noteIndex % NOTE_TONES.length],
                      transform: `rotate(${noteIndex % 2 === 0 ? -1.2 : 1.4}deg)`,
                    }}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
