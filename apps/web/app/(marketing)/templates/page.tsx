import type { Metadata } from 'next';
import { TemplateLibrary, parsePurposeFilter } from '../../../features/templates/template-library';
import { TEMPLATES } from '../../../features/templates/templates-data';
import { siteName } from '../../../lib/site';

const title = 'Thư viện mẫu retro dựng sẵn';
const description =
  'Chọn mẫu retro có sẵn khung: Start / Stop / Continue, 4Ls, Mad / Sad / Glad, Sailboat và Sprint Review. Bấm “Dùng mẫu này” để tạo board kèm khung cho cả nhóm.';

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: '/templates',
  },
  openGraph: {
    type: 'website',
    locale: 'vi_VN',
    url: '/templates',
    siteName,
    title: `${title} · ${siteName}`,
    description,
    images: [
      {
        url: '/og.png',
        width: 1200,
        height: 630,
        alt: 'NexTask — thư viện mẫu retro dựng sẵn',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${title} · ${siteName}`,
    description,
    images: ['/og.png'],
  },
  robots: {
    index: true,
    follow: true,
  },
};

interface TemplatesPageProps {
  searchParams: Promise<{ 'muc-dich'?: string | string[] }>;
}

export default async function TemplatesPage({ searchParams }: TemplatesPageProps) {
  const params = await searchParams;
  const rawPurpose = Array.isArray(params['muc-dich']) ? params['muc-dich'][0] : params['muc-dich'];
  const purpose = parsePurposeFilter(rawPurpose);

  return (
    <div className="bg-board">
      <section className="border-b border-line">
        <div className="mx-auto max-w-[1160px] px-5 pb-10 pt-12 sm:px-8 sm:pb-12 sm:pt-16">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end lg:gap-12">
            <div>
              <h1 className="max-w-[18ch] font-display text-[34px] font-semibold leading-[1.08] tracking-[-0.02em] text-ink sm:text-[46px]">
                Chọn khung có sẵn, cả nhóm chỉ việc viết note.
              </h1>
              <p className="mt-4 max-w-[56ch] text-[15.5px] leading-relaxed text-ink-2">
                {TEMPLATES.length} mẫu retro cho sprint, đồ án nhóm và workshop. Bấm “Dùng mẫu này”
                để tạo board có sẵn các khung — không cần kẻ cột hay đặt tên thủ công.
              </p>
            </div>

            <aside className="note-paper max-w-[380px] rounded-[12px] p-5 shadow-[3px_4px_0_rgba(16,28,36,0.14)] lg:justify-self-end">
              <p className="font-hand text-[22px] leading-tight text-note-ink">
                Từ mẫu tới buổi họp trong 3 bước
              </p>
              <ol className="mt-3 space-y-2 text-[13px] font-medium leading-relaxed text-note-ink">
                <li>1. Chọn mẫu hợp với mục đích buổi họp.</li>
                <li>2. Bấm “Dùng mẫu này” để tạo board kèm khung.</li>
                <li>3. Mời cả nhóm vào viết note, bỏ phiếu và chốt việc.</li>
              </ol>
            </aside>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="thu-vien-title"
        className="mx-auto max-w-[1160px] px-5 py-10 sm:px-8 sm:py-12"
      >
        <h2 id="thu-vien-title" className="sr-only">
          Danh sách mẫu retro
        </h2>
        <TemplateLibrary purpose={purpose} />
      </section>
    </div>
  );
}
