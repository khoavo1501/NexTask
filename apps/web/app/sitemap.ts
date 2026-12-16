import type { MetadataRoute } from 'next';
import { TEMPLATES } from '../features/templates/templates-data';
import { siteUrl } from '../lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  return [
    {
      url: siteUrl.toString(),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: new URL('/demo', siteUrl).toString(),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: new URL('/templates', siteUrl).toString(),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    ...TEMPLATES.map((template) => ({
      url: new URL(`/templates/${template.slug}`, siteUrl).toString(),
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
    {
      url: new URL('/docs', siteUrl).toString(),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: new URL('/about', siteUrl).toString(),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: new URL('/login', siteUrl).toString(),
      lastModified: now,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: new URL('/register', siteUrl).toString(),
      lastModified: now,
      changeFrequency: 'yearly',
      priority: 0.5,
    },
  ];
}
