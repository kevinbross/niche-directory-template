import { eq, sql, and, desc } from 'drizzle-orm';
import { db } from '../index';
import { businesses, businessServices, servicesTaxonomy, cities, states } from '../schema';

// ── getTopServicesForState ──────────────────────────────────────────────────

export async function getTopServicesForState(
  stateSlug: string
): Promise<Array<{ serviceName: string; count: number }>> {
  const rows = await db
    .select({
      serviceName: servicesTaxonomy.name,
      count: sql<number>`COUNT(*)::int`.mapWith(Number),
    })
    .from(businessServices)
    .innerJoin(servicesTaxonomy, eq(businessServices.serviceId, servicesTaxonomy.id))
    .innerJoin(businesses, eq(businessServices.businessId, businesses.id))
    .innerJoin(cities, eq(businesses.cityId, cities.id))
    .innerJoin(states, eq(cities.stateId, states.id))
    .where(and(eq(states.slug, stateSlug), eq(businesses.isActive, true)))
    .groupBy(servicesTaxonomy.name)
    .orderBy(desc(sql`COUNT(*)`))
    .limit(5);

  return rows;
}

// ── getTopServicesForCity ───────────────────────────────────────────────────

export async function getTopServicesForCity(
  citySlug: string,
  stateSlug: string
): Promise<Array<{ serviceName: string; count: number }>> {
  const rows = await db
    .select({
      serviceName: servicesTaxonomy.name,
      count: sql<number>`COUNT(*)::int`.mapWith(Number),
    })
    .from(businessServices)
    .innerJoin(servicesTaxonomy, eq(businessServices.serviceId, servicesTaxonomy.id))
    .innerJoin(businesses, eq(businessServices.businessId, businesses.id))
    .innerJoin(cities, eq(businesses.cityId, cities.id))
    .innerJoin(states, eq(cities.stateId, states.id))
    .where(
      and(
        eq(cities.slug, citySlug),
        eq(states.slug, stateSlug),
        eq(businesses.isActive, true)
      )
    )
    .groupBy(servicesTaxonomy.name)
    .orderBy(desc(sql`COUNT(*)`))
    .limit(5);

  return rows;
}
