import Link from 'next/link';
import { IconArrowRight, IconCalendar, IconFrame, IconUsers } from '../../components/icons';
import { TemplatePreview } from './template-preview';
import {
  TEMPLATE_PURPOSES,
  TEMPLATES,
  purposeLabel,
  templateFrameNames,
  type RetroTemplate,
  type TemplatePurpose,
} from './templates-data';
import { UseTemplateButton } from './use-template-button';

export type PurposeFilter = TemplatePurpose | 'all';

export function parsePurposeFilter(value: string | undefined): PurposeFilter {
  if (value && TEMPLATE_PURPOSES.some((purpose) => purpose.id === value)) {
    return value as TemplatePurpose;
  }
  return 'all';
}

function matchesPurpose(template: RetroTemplate, purpose: PurposeFilter): boolean {
  return purpose === 'all' || template.purposes.includes(purpose);
}

function TemplateCard({ template }: { template: RetroTemplate }) {
  return (
    <article className="flex h-full flex-col rounded-[16px] border border-line bg-surface p-3 shadow-[var(--shadow-paper)] sm:p-4">
      <TemplatePreview template={template} />

      <div className="flex flex-1 flex-col px-1 pb-1 pt-4 sm:px-1.5">
        <p className="sr-only">
          Gồm {template.frames.length} khung: {templateFrameNames(template)}.
        </p>
        <h3 className="font-display text-[21px] font-semibold leading-snug tracking-[-0.01em] text-ink">
          <Link
            href={`/templates/${template.slug}`}
            className="rounded-[4px] underline-offset-4 hover:underline"
          >
            {template.name}
          </Link>
        </h3>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-2">{template.tagline}</p>
        <p className="mt-2 line-clamp-3 text-[12.5px] leading-relaxed text-ink-3">
          <span className="font-semibold text-ink-2">Dùng khi: </span>
          {template.when}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12.5px] text-ink-3">
          <span className="inline-flex items-center gap-1.5">
            <IconCalendar className="size-3.5" />
            {template.duration}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <IconUsers className="size-3.5" />
            {template.teamSize}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <IconFrame className="size-3.5" />
            {template.frames.length} khung
          </span>
        </div>

        <div className="mt-auto flex flex-col pt-5">
          <UseTemplateButton
            slug={template.slug}
            boardName={template.boardName}
            frames={template.frames.map(({ name, color, w, h, x, y }) => ({
              name,
              color,
              w,
              h,
              x,
              y,
            }))}
            className="w-full"
          />
          <Link
            href={`/templates/${template.slug}`}
            className="mt-2.5 inline-flex items-center justify-center gap-1 self-center rounded-[4px] text-[13px] font-semibold text-keep underline underline-offset-4 hover:text-ink"
          >
            Xem hướng dẫn tiến hành
            <IconArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function TemplateLibrary({ purpose }: { purpose: PurposeFilter }) {
  const visible = TEMPLATES.filter((template) => matchesPurpose(template, purpose));

  const options: ReadonlyArray<{ id: PurposeFilter; label: string; href: string }> = [
    { id: 'all', label: 'Tất cả', href: '/templates' },
    ...TEMPLATE_PURPOSES.map((item) => ({
      id: item.id,
      label: item.label,
      href: `/templates?muc-dich=${item.id}`,
    })),
  ];
  const countFor = (id: PurposeFilter) =>
    TEMPLATES.filter((template) => matchesPurpose(template, id)).length;

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <nav aria-label="Lọc mẫu theo mục đích">
          <ul className="flex flex-wrap gap-2">
            {options.map((option) => {
              const active = purpose === option.id;
              return (
                <li key={option.id}>
                  <Link
                    href={option.href}
                    scroll={false}
                    aria-current={active ? 'true' : undefined}
                    className={`inline-flex h-10 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-semibold transition-colors ${
                      active
                        ? 'border-ink bg-ink text-board'
                        : 'border-line bg-surface text-ink-2 hover:border-line-strong hover:text-ink'
                    }`}
                  >
                    {option.label}
                    <span
                      className={`text-[11.5px] tabular-nums ${active ? 'opacity-75' : 'text-ink-3'}`}
                    >
                      {countFor(option.id)}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <p className="text-[13px] text-ink-3">
          {purpose === 'all'
            ? `Có ${visible.length} mẫu`
            : `${visible.length} mẫu cho ${purposeLabel(purpose).toLowerCase()}`}
        </p>
      </div>

      {purpose !== 'all' ? (
        <p className="mt-3 max-w-[60ch] text-[13px] leading-relaxed text-ink-3">
          {TEMPLATE_PURPOSES.find((item) => item.id === purpose)?.hint}
        </p>
      ) : null}

      <ul id="mau-thu-vien" className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((template) => (
          <li key={template.slug} className="h-full">
            <TemplateCard template={template} />
          </li>
        ))}
      </ul>
    </div>
  );
}
