import type { Metadata } from 'next';
import { AboutContent } from '../../../features/about/about-content';
import { siteName } from '../../../lib/site';

const title = 'Câu chuyện, công nghệ và mã nguồn mở';
const description =
  'Câu chuyện của NexTask: board retro cho team Agile gộp bảng trắng, bỏ phiếu bằng chấm và Kanban vào một workspace. Xem công nghệ và mã nguồn trên GitHub.';

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: '/about',
  },
  openGraph: {
    type: 'website',
    locale: 'vi_VN',
    url: '/about',
    siteName,
    title: `${title} · ${siteName}`,
    description,
    images: [
      {
        url: '/og.png',
        width: 1200,
        height: 630,
        alt: 'NexTask — từ giấy note đến việc cần làm',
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

export default function AboutPage() {
  return <AboutContent />;
}
