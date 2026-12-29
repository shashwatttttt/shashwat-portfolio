import { ARTICLES } from '../data/articles';
const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://shashwat-dev.vercel.app';
export default function sitemap() {
  const now = new Date();
  return [
    { url: SITE, lastModified: now, priority: 1 },
    { url: `${SITE}/writeups`, lastModified: now, priority: 0.8 },
    { url: `${SITE}/shelf`, lastModified: now, priority: 0.4 },
    ...ARTICLES.map((a) => ({ url: `${SITE}/writeups/${a.slug}`, lastModified: new Date(a.date), priority: 0.7 })),
  ];
}
