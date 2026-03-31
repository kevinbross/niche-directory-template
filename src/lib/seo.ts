import { SITE_NAME, SITE_DESCRIPTION, SERVICE_TYPE } from './config';

export const SITE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://yourdomain.com';

/**
 * Build a canonical URL path with trailing slash.
 * Used in alternates.canonical for every page.
 */
export function buildCanonicalUrl(...segments: string[]): string {
  const path = segments.filter(Boolean).join('/');
  return `/${path}/`;
}

/**
 * Default OpenGraph configuration.
 * Spread into every page's openGraph to prevent shallow-merge loss of OG image.
 */
export const defaultOpenGraph = {
  siteName: SITE_NAME,
  type: 'website' as const,
  images: [
    {
      url: '/og-default.png',
      width: 1200,
      height: 630,
      alt: `${SITE_NAME} - Find Trusted ${SERVICE_TYPE} Professionals`,
    },
  ],
};

// ── JSON-LD Structured Data Builders ────────────────────────────────────────

import type {
  LocalBusiness,
  BreadcrumbList,
  Article as SchemaArticle,
  WithContext,
} from 'schema-dts';

export function buildLocalBusinessJsonLd(business: {
  name: string;
  phone: string;
  address: string;
  cityName: string;
  stateAbbreviation: string;
  stateSlug: string;
  citySlug: string;
  slug: string;
  location: { x: number; y: number }; // x=longitude, y=latitude (Drizzle xy mode)
  description: string;
  website: string | null;
  googleRating: number | null;
  googleReviewCount: number | null;
}): WithContext<LocalBusiness> {
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: business.name,
    description: business.description,
    telephone: business.phone,
    ...(business.website ? { url: business.website } : {}),
    address: {
      '@type': 'PostalAddress',
      streetAddress: business.address,
      addressLocality: business.cityName,
      addressRegion: business.stateAbbreviation,
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: business.location.y,  // y = latitude in Drizzle xy mode
      longitude: business.location.x, // x = longitude in Drizzle xy mode
    },
    ...(business.googleRating ? {
      aggregateRating: {
        '@type': 'AggregateRating' as const,
        ratingValue: business.googleRating,
        reviewCount: business.googleReviewCount ?? 0,
        bestRating: 5,
        worstRating: 1,
      },
    } : {}),
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; url: string }>
): WithContext<BreadcrumbList> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem' as const,
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.url}`,
    })),
  };
}

export function buildArticleJsonLd(article: {
  title: string;
  description: string;
  slug: string;
  publishDate: string;
  updatedDate?: string;
  author: string;
}): WithContext<SchemaArticle> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.description,
    url: `${SITE_URL}/articles/${article.slug}/`,
    datePublished: article.publishDate,
    ...(article.updatedDate ? { dateModified: article.updatedDate } : {}),
    author: {
      '@type': 'Organization',
      name: article.author,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: SITE_URL,
    },
  };
}
