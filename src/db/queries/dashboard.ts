import { eq, sql } from 'drizzle-orm';
import { db } from '../index';
import { businesses, users, cities, states, businessServices, servicesTaxonomy } from '../schema';

// DASH-01: Get business data for dashboard home
// Looks up user by userId, gets their businessId, fetches business with city/state info
export async function getBusinessForDashboard(userId: string) {
  // Step 1: Get user's businessId
  const [user] = await db
    .select({ businessId: users.businessId })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!user?.businessId) return null;

  // Step 2: Get business with city/state for "View my listing" link (DASH-04)
  const [business] = await db
    .select({
      id: businesses.id,
      name: businesses.name,
      slug: businesses.slug,
      phone: businesses.phone,
      website: businesses.website,
      email: businesses.email,
      description: businesses.description,
      address: businesses.address,
      serviceAreaMiles: businesses.serviceAreaMiles,
      verificationTier: businesses.verificationTier,
      viewCount: businesses.viewCount,
      citySlug: cities.slug,
      cityName: cities.name,
      stateSlug: states.slug,
      stateAbbreviation: states.abbreviation,
    })
    .from(businesses)
    .innerJoin(cities, eq(businesses.cityId, cities.id))
    .innerJoin(states, eq(cities.stateId, states.id))
    .where(eq(businesses.id, user.businessId))
    .limit(1);

  if (!business) return null;

  // Step 3: Get services for this business (for profile editor, DASH-03)
  const services = await db
    .select({
      serviceId: servicesTaxonomy.id,
      serviceName: servicesTaxonomy.name,
      serviceSlug: servicesTaxonomy.slug,
    })
    .from(businessServices)
    .innerJoin(servicesTaxonomy, eq(businessServices.serviceId, servicesTaxonomy.id))
    .where(eq(businessServices.businessId, business.id));

  return { ...business, services };
}

// DASH-03: Update business profile fields
export async function updateBusinessProfile(
  businessId: string,
  data: {
    phone?: string;
    website?: string | null;
    description?: string;
    serviceAreaMiles?: number;
  }
) {
  const [updated] = await db
    .update(businesses)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(businesses.id, businessId))
    .returning({ id: businesses.id });
  return updated;
}

// DASH-05: Increment view count on public listing page visit
export async function incrementViewCount(businessId: string) {
  await db
    .update(businesses)
    .set({ viewCount: sql`${businesses.viewCount} + 1` })
    .where(eq(businesses.id, businessId));
}
