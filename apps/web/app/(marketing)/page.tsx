import type { Metadata } from 'next';
import { Audience } from '../../features/marketing/landing-audience';
import { LandingDemo } from '../../features/marketing/landing-demo';
import { Faq } from '../../features/marketing/landing-faq';
import { FeaturesBento } from '../../features/marketing/landing-features';
import { FinalCta } from '../../features/marketing/landing-final-cta';
import { LandingHero } from '../../features/marketing/landing-hero';
import { HowItWorks } from '../../features/marketing/landing-how-it-works';
import { TrustSection } from '../../features/marketing/landing-trust';
import { siteName, siteUrl } from '../../lib/site';

const title = 'Từ giấy note đến việc cần làm';
const description =
  'NexTask gộp bảng trắng, bỏ phiếu bằng chấm và Kanban vào một board cho team Agile: brainstorm, chọn việc rồi chuyển note thành task ngay.';

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    'NexTask',
    'retrospective',
    'sprint retro',
    'bảng trắng cộng tác',
    'dot voting',
    'Kanban',
    'team Agile',
    'whiteboard',
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'vi_VN',
    url: '/',
    siteName,
    title: `${title} · ${siteName}`,
    description,
    images: [
      {
        url: '/og.png',
        width: 1200,
        height: 630,
        alt: 'NexTask — Từ giấy note đến việc cần làm',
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

export default function LandingPage() {
  return (
    <>
      <LandingHero />
      <HowItWorks />
      <FeaturesBento />
      <LandingDemo />
      <Audience />
      <TrustSection />
      <Faq />
      <FinalCta />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: siteName,
            applicationCategory: 'BusinessApplication',
            operatingSystem: 'Web',
            description,
            url: siteUrl.toString(),
            softwareVersion: '1.1.0',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          }).replace(/</g, '\\u003c'),
        }}
      />
    </>
  );
}
