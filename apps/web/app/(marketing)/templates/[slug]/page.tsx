import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  IconArrowLeft,
  IconArrowRight,
  IconCalendar,
  IconCheck,
  IconFrame,
  IconUsers,
} from '../../../../components/icons';
import {
  TemplatePreview,
  FRAME_LEGEND_COLOR,
} from '../../../../features/templates/template-preview';
import {
  TEMPLATES,
  getTemplate,
  purposeLabel,
  type RetroTemplate,
} from '../../../../features/templates/templates-data';
import { UseTemplateButton } from '../../../../features/templates/use-template-button';
import { siteName } from '../../../../lib/site';

interface TemplatePageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return TEMPLATES.map((template) => ({ slug: template.slug }));
}

export async function generateMetadata({ params }: TemplatePageProps): Promise<Metadata> {
  const { slug } = await params;
  const template = getTemplate(slug);
  if (!template) {
    return { title: 'Không tìm thấy mẫu' };
  }

  const title = `Mẫu ${template.name} — hướng dẫn tiến hành buổi retro`;
  const description = `${template.tagline} ${template.when}`;
  const url = `/templates/${template.slug}`;

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      type: 'article',
      locale: 'vi_VN',
      url,
      siteName,
      title: `${title} · ${siteName}`,
      description,
      images: [
        {
          url: '/og.png',
          width: 1200,
          height: 630,
          alt: `NexTask — mẫu ${template.name}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} · ${siteName}`,
      description,
      images: ['/og.png'],
    },
  };
}

function relatedTemplates(template: RetroTemplate) {
  return TEMPLATES.filter((item) => item.slug !== template.slug)
    .map((item) => ({
      template: item,
      shared: item.purposes.filter((purpose) => template.purposes.includes(purpose)).length,
    }))
    .sort((a, b) => b.shared - a.shared)
    .slice(0, 3)
    .map((item) => item.template);
}

export default async function TemplateDetailPage({ params }: TemplatePageProps) {
  const { slug } = await params;
  const template = getTemplate(slug);
  if (!template) notFound();

  const related = relatedTemplates(template);

  return (
    <div className="bg-board">
      <div className="mx-auto max-w-[1160px] px-5 py-10 sm:px-8 sm:py-14">
        <Link
          href="/templates"
          className="inline-flex items-center gap-1.5 rounded-[4px] text-[13.5px] font-medium text-ink-2 underline-offset-4 hover:text-ink hover:underline"
        >
          <IconArrowLeft className="size-3.5" />
          Thư viện mẫu
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-center lg:gap-12">
          <div>
            <p className="text-[12.5px] font-semibold text-ink-3">
              {template.purposes.map((purpose) => purposeLabel(purpose)).join(' · ')}
            </p>
            <h1 className="mt-2 font-display text-[34px] font-semibold leading-[1.08] tracking-[-0.02em] text-ink sm:text-[44px]">
              {template.name}
            </h1>
            <p className="mt-3 max-w-[48ch] text-[16px] leading-relaxed text-ink-2">
              {template.tagline}
            </p>

            <dl className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-[13.5px]">
              <div className="flex items-center gap-2">
                <dt className="text-ink-3">
                  <IconCalendar className="size-4" />
                  <span className="sr-only">Thời lượng</span>
                </dt>
                <dd className="font-semibold text-ink">{template.duration}</dd>
              </div>
              <div className="flex items-center gap-2">
                <dt className="text-ink-3">
                  <IconUsers className="size-4" />
                  <span className="sr-only">Số người phù hợp</span>
                </dt>
                <dd className="font-semibold text-ink">{template.teamSize}</dd>
              </div>
              <div className="flex items-center gap-2">
                <dt className="text-ink-3">
                  <IconFrame className="size-4" />
                  <span className="sr-only">Số khung</span>
                </dt>
                <dd className="font-semibold text-ink">{template.frames.length} khung</dd>
              </div>
            </dl>

            <div className="mt-7 max-w-[360px]">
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
                autoStart
                className="btn-lg w-full"
              />
              <p className="mt-2 text-[12.5px] leading-relaxed text-ink-3">
                Board mới sẽ có sẵn {template.frames.length} khung để cả nhóm viết note ngay. Chưa
                có tài khoản? Bạn sẽ được đưa qua đăng ký rồi quay lại đây.
              </p>
            </div>
          </div>

          <TemplatePreview template={template} variant="detail" />
        </div>

        <section className="mt-14 grid gap-10 border-t border-line pt-10 lg:grid-cols-2 lg:gap-14">
          <div>
            <h2 className="font-display text-[26px] font-semibold leading-tight tracking-[-0.015em] text-ink sm:text-[30px]">
              Dùng khi nào
            </h2>
            <p className="mt-3 max-w-[52ch] text-[15px] leading-relaxed text-ink-2">
              {template.when}
            </p>
            <div className="mt-6 rounded-[12px] border border-line bg-surface p-5">
              <p className="flex items-center gap-2 text-[13px] font-semibold text-ink">
                <span className="grid size-6 place-items-center rounded-full border border-go/30 bg-go/10 text-go">
                  <IconCheck className="size-3.5" />
                </span>
                Sau buổi họp, nhóm có
              </p>
              <p className="mt-2 text-[14px] leading-relaxed text-ink-2">{template.outcome}</p>
            </div>
          </div>

          <div>
            <h2 className="font-display text-[26px] font-semibold leading-tight tracking-[-0.015em] text-ink sm:text-[30px]">
              Các khung trên bảng
            </h2>
            <ul className="mt-4 grid gap-3">
              {template.frames.map((frame) => (
                <li
                  key={frame.name}
                  className="flex items-start gap-3 rounded-[12px] border border-line bg-surface p-4"
                >
                  <span
                    aria-hidden="true"
                    className="mt-1.5 size-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: FRAME_LEGEND_COLOR[frame.color] }}
                  />
                  <div>
                    <p className="font-display text-[18px] font-semibold leading-snug text-ink">
                      {frame.name}
                    </p>
                    <p className="mt-0.5 text-[13.5px] leading-relaxed text-ink-2">{frame.hint}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="huong-dan-title" className="mt-14 border-t border-line pt-10">
          <h2
            id="huong-dan-title"
            className="font-display text-[26px] font-semibold leading-tight tracking-[-0.015em] text-ink sm:text-[30px]"
          >
            Hướng dẫn tiến hành
          </h2>
          <p className="mt-2 max-w-[60ch] text-[15px] leading-relaxed text-ink-2">
            Làm theo thứ tự dưới đây; tổng thời gian khoảng {template.duration} cho{' '}
            {template.teamSize}.
          </p>

          <ol className="mt-7 grid gap-4">
            {template.steps.map((step, index) => (
              <li
                key={step.title}
                className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 rounded-[14px] border border-line bg-surface p-5 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-start sm:gap-x-5"
              >
                <span
                  aria-hidden="true"
                  className="grid size-8 place-items-center rounded-full border border-note-line bg-note font-display text-[15px] font-bold leading-none text-note-ink"
                >
                  {index + 1}
                </span>
                <div>
                  <h3 className="font-display text-[19px] font-semibold leading-snug tracking-[-0.01em] text-ink">
                    <span className="sr-only">Bước {index + 1}: </span>
                    {step.title}
                  </h3>
                  <p className="mt-1 max-w-[62ch] text-[14px] leading-relaxed text-ink-2">
                    {step.body}
                  </p>
                </div>
                <span className="col-start-2 justify-self-start rounded-full border border-line bg-surface-2 px-2.5 py-1 text-[12px] font-semibold text-ink-2 sm:col-start-auto sm:justify-self-end">
                  {step.time}
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-10 rounded-[16px] border border-line bg-surface p-6 sm:p-7">
          <h2 className="font-display text-[21px] font-semibold leading-snug tracking-[-0.01em] text-ink">
            Mẹo giữ buổi retro đi đúng nhịp
          </h2>
          <ul className="mt-3 grid gap-2.5">
            {template.tips.map((tip) => (
              <li
                key={tip}
                className="flex items-start gap-2.5 text-[14px] leading-relaxed text-ink-2"
              >
                <span
                  aria-hidden="true"
                  className="mt-2 size-1.5 shrink-0 rounded-full bg-note-line"
                />
                {tip}
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-14 border-t border-line pt-10">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="font-display text-[26px] font-semibold leading-tight tracking-[-0.015em] text-ink sm:text-[30px]">
              Mẫu khác nên thử
            </h2>
            <Link
              href="/templates"
              className="inline-flex items-center gap-1 rounded-[4px] text-[13.5px] font-semibold text-keep underline underline-offset-4 hover:text-ink"
            >
              Xem tất cả mẫu
              <IconArrowRight className="size-3.5" />
            </Link>
          </div>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <li key={item.slug} className="h-full">
                <Link
                  href={`/templates/${item.slug}`}
                  className="flex h-full flex-col rounded-[14px] border border-line bg-surface p-5 transition-colors hover:border-line-strong"
                >
                  <span className="text-[12.5px] text-ink-3">
                    {item.duration} · {item.teamSize}
                  </span>
                  <span className="mt-1.5 font-display text-[19px] font-semibold leading-snug tracking-[-0.01em] text-ink">
                    {item.name}
                  </span>
                  <span className="mt-1.5 text-[13.5px] leading-relaxed text-ink-2">
                    {item.tagline}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
