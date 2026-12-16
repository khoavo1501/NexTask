import type { Metadata } from 'next';
import { DocsContent } from '../../../features/docs/docs-content';
import { siteName } from '../../../lib/site';

const title = 'Hướng dẫn nhanh trong 5 phút';
const description =
  'Làm theo luồng demo của NexTask trong 5 phút: viết note, bỏ phiếu, promote thành task, mời thành viên. Kèm bảng phím tắt và lệnh chạy bằng Docker.';

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: '/docs',
  },
  openGraph: {
    type: 'website',
    locale: 'vi_VN',
    url: '/docs',
    siteName,
    title: `${title} · ${siteName}`,
    description,
    images: [
      {
        url: '/og.png',
        width: 1200,
        height: 630,
        alt: 'NexTask — hướng dẫn nhanh trong 5 phút',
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

export default function DocsPage() {
  return <DocsContent />;
}
