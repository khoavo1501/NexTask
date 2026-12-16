import Link from 'next/link';
import { IconArrowRight, IconExternal } from '../../components/icons';
import { InlineCode } from '../../components/inline-code';
import { githubRepoUrl } from '../../lib/site';
import { ROADMAP_COLUMNS, type RoadmapColumn, type RoadmapItem } from './roadmap-data';

const COLUMN_TONE = {
  'dang-lam': {
    dot: 'bg-keep',
    bar: 'bg-keep',
    chip: 'border-keep/30 bg-keep/10 text-keep',
  },
  'sap-toi': {
    dot: 'bg-high',
    bar: 'bg-high',
    chip: 'border-high/30 bg-high/10 text-high',
  },
  'y-tuong': {
    dot: 'bg-note-line',
    bar: 'bg-note-line',
    chip: 'border-note-line bg-note-soft text-note-ink',
  },
} as const;

const ROADMAP_SOURCE_LINKS = [
  {
    file: 'docs/architecture.md',
    title: 'Kiến trúc & phạm vi v1',
    href: `${githubRepoUrl}/blob/main/docs/architecture.md`,
  },
  {
    file: 'docs/phases/',
    title: 'Các giai đoạn phát triển',
    href: `${githubRepoUrl}/tree/main/docs/phases`,
  },
  {
    file: 'docs/session-log.md',
    title: 'Lịch sử phiên',
    href: `${githubRepoUrl}/blob/main/docs/session-log.md`,
  },
  {
    file: 'docs/design-plan.md',
    title: 'Kế hoạch thiết kế',
    href: `${githubRepoUrl}/blob/main/docs/design-plan.md`,
  },
] as const;

function RoadmapCard({ item, column }: { item: RoadmapItem; column: RoadmapColumn }) {
  const tone = COLUMN_TONE[column.id];

  if (column.id === 'y-tuong') {
    return (
      <li>
        <article className="note-paper rounded-[5px] p-3 shadow-[2px_2px_0_rgba(16,28,36,0.12)]">
          <span
            className={`inline-flex items-center rounded-[4px] border px-1.5 py-0.5 text-[10.5px] font-semibold leading-tight ${tone.chip}`}
          >
            {column.status}
          </span>
          <h4 className="mt-1.5 break-words font-display text-[15px] font-semibold leading-snug tracking-[-0.01em] text-note-ink">
            {item.title}
          </h4>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-note-ink">
            <InlineCode text={item.body} tone="note" />
          </p>
          <ul aria-label="Nhãn" className="mt-2.5 flex flex-wrap gap-1">
            {item.labels.map((label) => (
              <li
                key={label}
                className="max-w-full truncate rounded-[4px] border border-note-line/70 bg-note-soft px-1.5 py-0.5 text-[10.5px] font-medium text-note-ink"
              >
                {label}
              </li>
            ))}
          </ul>
          <p className="mt-2.5 border-t border-note-line/60 pt-2 text-[11px] leading-snug text-note-ink-soft">
            Nguồn: <InlineCode text={item.source} tone="note" />
          </p>
        </article>
      </li>
    );
  }

  return (
    <li>
      <article className="relative rounded-[6px] border border-line bg-surface py-2.5 pl-3.5 pr-2.5">
        <span
          aria-hidden="true"
          className={`absolute inset-y-0 left-0 w-[3px] rounded-l-[6px] ${tone.bar}`}
        />
        <span
          className={`inline-flex items-center rounded-[4px] border px-1.5 py-0.5 text-[10.5px] font-semibold leading-tight ${tone.chip}`}
        >
          {column.status}
        </span>
        <h4 className="mt-1.5 break-words text-[13.5px] font-semibold leading-snug text-ink">
          {item.title}
        </h4>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-2">
          <InlineCode text={item.body} />
        </p>

        {item.bullets ? (
          <ul className="mt-2 space-y-1">
            {item.bullets.map((bullet) => (
              <li key={bullet} className="flex gap-2 text-[12px] leading-relaxed text-ink-2">
                <span
                  aria-hidden="true"
                  className="mt-[7px] size-1 shrink-0 rounded-full bg-ink-3"
                />
                <span className="min-w-0 break-words">
                  <InlineCode text={bullet} />
                </span>
              </li>
            ))}
          </ul>
        ) : null}

        {item.labels.length > 0 ? (
          <ul aria-label="Nhãn" className="mt-2.5 flex flex-wrap gap-1">
            {item.labels.map((label) => (
              <li
                key={label}
                className="max-w-full truncate rounded-[4px] border border-line bg-surface-2 px-1.5 py-0.5 text-[10.5px] font-medium text-ink-2"
              >
                {label}
              </li>
            ))}
          </ul>
        ) : null}

        <p className="mt-2.5 border-t border-line pt-2 text-[11px] leading-snug text-ink-3">
          Nguồn: <InlineCode text={item.source} />
        </p>
      </article>
    </li>
  );
}

export function RoadmapBoard() {
  return (
    <section
      id="bang-lo-trinh"
      aria-labelledby="bang-lo-trinh-title"
      className="scroll-mt-20 bg-board"
    >
      <div className="mx-auto max-w-[1160px] px-5 py-10 sm:px-8 sm:py-14">
        <h2
          id="bang-lo-trinh-title"
          className="font-display text-[26px] font-semibold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[32px]"
        >
          Bảng lộ trình.
        </h2>
        <p className="mt-2 max-w-[66ch] text-[14.5px] leading-relaxed text-ink-2">
          Mỗi thẻ ghi trạng thái, nhãn và nguồn để bạn tự kiểm tra trong repo. Thẻ giấy vàng ở cột Ý
          tưởng là dự kiến, không phải tính năng đã có.
        </p>

        <div className="mt-7 grid items-start gap-4 md:grid-cols-3 md:gap-3 lg:gap-4">
          {ROADMAP_COLUMNS.map((column) => {
            const tone = COLUMN_TONE[column.id];
            return (
              <section
                key={column.id}
                aria-labelledby={`cot-${column.id}`}
                className="flex min-w-0 flex-col rounded-[10px] border border-line bg-surface-2"
              >
                <div className="flex items-center justify-between gap-2 px-3 pb-1 pt-3">
                  <h3
                    id={`cot-${column.id}`}
                    className="flex min-w-0 items-center gap-2 font-display text-[14.5px] font-semibold leading-tight text-ink"
                  >
                    <span
                      aria-hidden="true"
                      className={`size-2 shrink-0 rounded-full ${tone.dot}`}
                    />
                    <span className="truncate">{column.title}</span>
                  </h3>
                  <span
                    title={`${column.items.length} thẻ trong cột`}
                    className="rounded-[4px] border border-line bg-surface px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-ink-2"
                  >
                    {column.items.length}
                  </span>
                </div>
                <p className="px-3 pb-2.5 text-[12px] leading-snug text-ink-3">{column.hint}</p>
                <ol className="flex flex-1 flex-col gap-2 px-2 pb-2">
                  {column.items.map((item) => (
                    <RoadmapCard key={item.id} item={item} column={column} />
                  ))}
                </ol>
              </section>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function RoadmapSources() {
  return (
    <section aria-labelledby="nguon-roadmap-title" className="border-t border-line bg-surface/40">
      <div className="mx-auto max-w-[1160px] px-5 py-14 sm:px-8 sm:py-16">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.75fr)] lg:items-end lg:gap-12">
          <h2
            id="nguon-roadmap-title"
            className="max-w-[20ch] font-display text-[26px] font-semibold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[32px]"
          >
            Nguồn của lộ trình.
          </h2>
          <p className="max-w-[52ch] text-[14.5px] leading-relaxed text-ink-2 lg:justify-self-end">
            Trang này không hứa ngày phát hành. Một mục chỉ chuyển sang Sắp tới hoặc Đang làm khi có
            tài liệu hoặc thay đổi thật trong repo.
          </p>
        </div>

        <ul className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ROADMAP_SOURCE_LINKS.map((link) => (
            <li key={link.href} className="min-w-0">
              <a
                href={link.href}
                target="_blank"
                rel="noreferrer noopener"
                className="group flex h-full flex-col rounded-[12px] border border-line bg-surface p-4 transition-colors hover:border-line-strong"
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="break-all font-mono text-[11px] text-ink-3">{link.file}</span>
                  <IconExternal className="size-3.5 shrink-0 text-ink-3 transition-colors group-hover:text-ink" />
                </span>
                <span className="mt-2 font-display text-[16px] font-semibold leading-snug tracking-[-0.01em] text-ink">
                  {link.title}
                </span>
              </a>
            </li>
          ))}
        </ul>

        <p className="mt-7 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-[14px] text-ink-2">
          <span>Muốn xem những gì đã phát hành?</span>
          <Link
            href="/changelog"
            className="inline-flex items-center gap-1 rounded-[4px] font-semibold text-keep underline underline-offset-4 hover:text-ink"
          >
            Đọc nhật ký phát hành
            <IconArrowRight className="size-3.5" />
          </Link>
        </p>
      </div>
    </section>
  );
}
