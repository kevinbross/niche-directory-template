// ── Articles ────────────────────────────────────────────────────────────────
// TODO: Replace with your niche's consumer protection articles
//
// Each article needs:
//   1. An entry in this array (metadata)
//   2. A content component in src/app/articles/[slug]/page.tsx
//
// Example structure below shows the pattern with a single placeholder article.

import { SITE_NAME } from './config';

export interface Article {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  excerpt: string;
  publishDate: string;
  updatedDate?: string;
  author: string;
  readingTime: string;
  category: string;
}

export const articles: Article[] = [
  {
    slug: 'how-to-avoid-scams',
    title: 'How to Avoid Common Scams in This Industry',
    metaTitle:
      `How to Avoid Common Scams: What Consumers Need to Know | ${SITE_NAME}`,
    metaDescription:
      'Learn how to identify and avoid common scams in this industry. Practical tips for finding trustworthy professionals.',
    excerpt:
      'Not every low price is a good deal, and not every professional is what they claim. Here is how to protect yourself.',
    publishDate: '2025-01-01',
    author: `${SITE_NAME} Editorial`,
    readingTime: '6 min read',
    category: 'Consumer Protection',
  },
];

export function getArticleBySlug(slug: string): Article | undefined {
  return articles.find((a) => a.slug === slug);
}

export function getAllArticles(): Article[] {
  return articles;
}

export function getAllArticleSlugs(): string[] {
  return articles.map((a) => a.slug);
}
