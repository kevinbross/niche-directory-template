import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';
import {
  getAllStatesForSitemap,
  getAllCitiesForSitemap,
  getAllBusinessesForSitemap,
} from '@/db/queries/sitemap';
import { getAllArticles } from '@/lib/articles';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [stateRows, cityRows, businessRows] = await Promise.all([
    getAllStatesForSitemap(),
    getAllCitiesForSitemap(),
    getAllBusinessesForSitemap(),
  ]);

  const homepage: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/about/`,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${SITE_URL}/how-we-verify/`,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${SITE_URL}/articles/`,
      changeFrequency: 'weekly',
      priority: 0.5,
    },
  ];

  const articleUrls: MetadataRoute.Sitemap = getAllArticles().map((a) => ({
    url: `${SITE_URL}/articles/${a.slug}/`,
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }));

  const stateUrls: MetadataRoute.Sitemap = stateRows.map((s) => ({
    url: `${SITE_URL}/${s.slug}/`,
    changeFrequency: 'weekly',
    priority: 0.5,
  }));

  const cityUrls: MetadataRoute.Sitemap = cityRows.map((c) => ({
    url: `${SITE_URL}/${c.stateSlug}/${c.slug}/`,
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  const businessUrls: MetadataRoute.Sitemap = businessRows.map((b) => ({
    url: `${SITE_URL}/${b.stateSlug}/${b.citySlug}/${b.slug}/`,
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  return [...homepage, ...articleUrls, ...stateUrls, ...cityUrls, ...businessUrls];
}
