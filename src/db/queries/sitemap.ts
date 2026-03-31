import { eq } from 'drizzle-orm';
import { db } from '../index';
import { states, cities, businesses } from '../schema';

/**
 * Lightweight sitemap queries — select only slug columns needed for URL generation.
 */

export async function getAllStatesForSitemap(): Promise<
  Array<{ slug: string }>
> {
  return db.select({ slug: states.slug }).from(states).orderBy(states.slug);
}

export async function getAllCitiesForSitemap(): Promise<
  Array<{ slug: string; stateSlug: string }>
> {
  return db
    .select({
      slug: cities.slug,
      stateSlug: states.slug,
    })
    .from(cities)
    .innerJoin(states, eq(cities.stateId, states.id))
    .orderBy(states.slug, cities.slug);
}

export async function getAllBusinessesForSitemap(): Promise<
  Array<{ slug: string; citySlug: string; stateSlug: string }>
> {
  return db
    .select({
      slug: businesses.slug,
      citySlug: cities.slug,
      stateSlug: states.slug,
    })
    .from(businesses)
    .innerJoin(cities, eq(businesses.cityId, cities.id))
    .innerJoin(states, eq(cities.stateId, states.id))
    .where(eq(businesses.isActive, true))
    .orderBy(states.slug, cities.slug, businesses.slug);
}
