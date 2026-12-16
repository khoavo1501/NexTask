import { Fragment } from 'react';

interface InlineCodeProps {
  text: string;
  /** `note` dùng khi đoạn mã nằm trên giấy note vàng. */
  tone?: 'default' | 'note';
}

/** Render các đoạn trong dấu backtick thành <code> để giữ nguyên ký hiệu kỹ thuật. */
export function InlineCode({ text, tone = 'default' }: InlineCodeProps) {
  const parts = text.split('`');
  const codeClass =
    tone === 'note'
      ? 'rounded-[4px] border border-note-line/70 bg-note-soft px-1 py-0.5 font-mono text-[0.85em] text-note-ink'
      : 'rounded-[4px] border border-line bg-surface-2 px-1 py-0.5 font-mono text-[0.85em] text-ink';

  return (
    <>
      {parts.map((part, index) =>
        index % 2 === 1 ? (
          <code key={index} className={codeClass}>
            {part}
          </code>
        ) : (
          <Fragment key={index}>{part}</Fragment>
        ),
      )}
    </>
  );
}
