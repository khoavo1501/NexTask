import type { Metadata, Viewport } from 'next';
import { Be_Vietnam_Pro, Bricolage_Grotesque, Patrick_Hand } from 'next/font/google';
import type { ReactNode } from 'react';
import { siteDescription, siteUrl } from '../lib/site';
import './globals.css';

const display = Bricolage_Grotesque({
  subsets: ['latin', 'vietnamese'],
  display: 'swap',
  variable: '--font-bricolage',
});

const body = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '600'],
  display: 'swap',
  variable: '--font-be-vietnam',
});

const hand = Patrick_Hand({
  subsets: ['latin', 'vietnamese'],
  weight: '400',
  display: 'swap',
  preload: false,
  variable: '--font-patrick-hand',
});

export const metadata: Metadata = {
  metadataBase: siteUrl,
  applicationName: 'NexTask',
  title: {
    default: 'NexTask — Từ ghi chú đến task',
    template: '%s · NexTask',
  },
  description: siteDescription,
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#edf0eb' },
    { media: '(prefers-color-scheme: dark)', color: '#0d151b' },
  ],
};

const themeInitScript = `(function(){try{var saved=localStorage.getItem('nextask-theme');var dark=saved?saved==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.classList.toggle('dark',dark);}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="vi"
      suppressHydrationWarning
      className={`${display.variable} ${body.variable} ${hand.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
