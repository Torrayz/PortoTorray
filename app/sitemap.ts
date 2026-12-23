import type { MetadataRoute } from 'next';
import { site } from '@/content/site';
import { projects } from '@/lib/projects';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['', '/projects', '/about', '/certificates', '/contact'].map((path) => ({ url: site.origin + path, changeFrequency: 'monthly' as const, priority: path ? 0.6 : 1 }));
  return [...pages, ...projects.map(({ slug }) => ({ url: `${site.origin}/projects/${slug}`, changeFrequency: 'monthly' as const, priority: 0.7 }))];
}
