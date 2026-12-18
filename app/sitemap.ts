import type { MetadataRoute } from 'next';
import { projects } from '@/lib/projects';
import { concepts } from '@/lib/concepts';
import { site } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    ...projects.map(project => `/work/${project.slug}`),
    ...concepts.map(item => `/concepts/${item.slug}`),
    '/projects', '/demos/orderflow',
  ];
  return [
    { url: site.url, changeFrequency: 'monthly', priority: 1 },
    ...paths.map(path => ({ url: site.url + path, changeFrequency: 'monthly' as const, priority: .8 })),
  ];
}

