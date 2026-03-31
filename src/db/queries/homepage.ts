import { eq, sql, count, asc, countDistinct } from 'drizzle-orm';
import { db } from '../index';
import { businesses, businessServices, servicesTaxonomy, businessCertifications, cities, states } from '../schema';

/**
 * Returns total count of active businesses.
 */
export async function getTotalBusinessCount(): Promise<number> {
  const [row] = await db
    .select({ total: count() })
    .from(businesses)
    .where(eq(businesses.isActive, true));

  return row?.total ?? 0;
}

/**
 * Returns service categories with the count of distinct active businesses
 * offering services in each category.
 */
export async function getServiceCategoriesWithCounts(): Promise<
  Array<{ category: string; businessCount: number }>
> {
  const rows = await db
    .select({
      category: servicesTaxonomy.category,
      businessCount:
        sql<number>`COUNT(DISTINCT ${businessServices.businessId})`.mapWith(
          Number
        ),
    })
    .from(businessServices)
    .innerJoin(
      servicesTaxonomy,
      eq(businessServices.serviceId, servicesTaxonomy.id)
    )
    .innerJoin(
      businesses,
      eq(businessServices.businessId, businesses.id)
    )
    .where(eq(businesses.isActive, true))
    .groupBy(servicesTaxonomy.category)
    .orderBy(asc(servicesTaxonomy.category));

  return rows;
}

/**
 * Returns homepage stats: total businesses, cities covered, certified contractors, states.
 */
export async function getHomepageStats() {
  const [bizCount, cityCount, certCount, stateCount] = await Promise.all([
    db.select({ total: count() }).from(businesses).where(eq(businesses.isActive, true)),
    db.select({ total: countDistinct(cities.id) }).from(cities)
      .innerJoin(businesses, eq(businesses.cityId, cities.id))
      .where(eq(businesses.isActive, true)),
    db.select({ total: countDistinct(businessCertifications.businessId) }).from(businessCertifications)
      .innerJoin(businesses, eq(businessCertifications.businessId, businesses.id))
      .where(eq(businesses.isActive, true)),
    db.select({ total: countDistinct(states.id) }).from(states)
      .innerJoin(cities, eq(cities.stateId, states.id))
      .innerJoin(businesses, eq(businesses.cityId, cities.id))
      .where(eq(businesses.isActive, true)),
  ]);

  return {
    totalBusinesses: bizCount[0]?.total ?? 0,
    citiesCovered: cityCount[0]?.total ?? 0,
    certifiedContractors: certCount[0]?.total ?? 0,
    statesCovered: stateCount[0]?.total ?? 0,
  };
}
