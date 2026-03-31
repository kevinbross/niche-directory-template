import 'dotenv/config';
import { eq, and, sql, getTableColumns, ilike } from 'drizzle-orm';
import { db } from '../index';
import {
  businesses,
  cities,
  states,
  businessServices,
  servicesTaxonomy,
  businessCertifications,
  certifications,
  zipCodes,
} from '../schema';

// ── lookupZipCode ───────────────────────────────────────────────────────────

export async function lookupZipCode(
  zip: string
): Promise<{
  latitude: number;
  longitude: number;
  city: string;
  stateAbbreviation: string;
} | null> {
  const rows = await db
    .select({
      latitude: zipCodes.latitude,
      longitude: zipCodes.longitude,
      city: zipCodes.city,
      stateAbbreviation: zipCodes.stateAbbreviation,
    })
    .from(zipCodes)
    .where(eq(zipCodes.zip, zip.trim()))
    .limit(1);

  return rows.length > 0 ? rows[0] : null;
}

// ── findCityByName ──────────────────────────────────────────────────────────

export async function findCityByName(
  query: string
): Promise<{ citySlug: string; stateSlug: string } | null> {
  const trimmed = query.trim();
  if (!trimmed) return null;

  const rows = await db
    .select({
      citySlug: cities.slug,
      stateSlug: states.slug,
    })
    .from(cities)
    .innerJoin(states, eq(cities.stateId, states.id))
    .where(ilike(cities.name, trimmed))
    .limit(1);

  return rows.length > 0 ? rows[0] : null;
}

// ── searchByProximityWithServices ───────────────────────────────────────────

export async function searchByProximityWithServices(
  lng: number,
  lat: number,
  radiusMiles: number = 25
): Promise<
  Array<{
    id: string;
    name: string;
    slug: string;
    address: string;
    phone: string;
    website: string | null;
    description: string;
    certifications: Array<{ name: string; abbreviation: string; organization: string }>;
    yearsInBusiness: number | null;
    googleRating: number | null;
    googleReviewCount: number | null;
    distanceMiles: number;
    cityName: string;
    citySlug: string;
    stateAbbreviation: string;
    stateSlug: string;
    services: Array<{ id: string; name: string; slug: string; category: string }>;
  }>
> {
  const radiusMeters = radiusMiles * 1609.34;
  const point = sql`ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography`;

  const rows = await db
    .select({
      ...getTableColumns(businesses),
      distanceMiles: sql<number>`(
        ST_Distance(${businesses.location}::geography, ${point}) / 1609.34
      )`.mapWith(Number),
      cityName: cities.name,
      citySlug: cities.slug,
      stateAbbreviation: states.abbreviation,
      stateSlug: states.slug,
    })
    .from(businesses)
    .innerJoin(cities, eq(businesses.cityId, cities.id))
    .innerJoin(states, eq(cities.stateId, states.id))
    .where(
      and(
        sql`ST_DWithin(${businesses.location}::geography, ${point}, ${radiusMeters})`,
        eq(businesses.isActive, true)
      )
    )
    .orderBy(
      sql`ST_Distance(${businesses.location}::geography, ${point})`
    )
    .limit(50);

  if (rows.length === 0) return [];

  // Batch-fetch services for all businesses
  const businessIds = rows.map((r) => r.id);
  const allServices = await db
    .select({
      businessId: businessServices.businessId,
      serviceId: servicesTaxonomy.id,
      serviceName: servicesTaxonomy.name,
      serviceSlug: servicesTaxonomy.slug,
      serviceCategory: servicesTaxonomy.category,
    })
    .from(businessServices)
    .innerJoin(
      servicesTaxonomy,
      eq(businessServices.serviceId, servicesTaxonomy.id)
    )
    .where(
      sql`${businessServices.businessId} IN (${sql.join(
        businessIds.map((id) => sql`${id}`),
        sql`, `
      )})`
    );

  // Group services by business ID
  const servicesByBusiness = new Map<
    string,
    Array<{ id: string; name: string; slug: string; category: string }>
  >();
  for (const svc of allServices) {
    const list = servicesByBusiness.get(svc.businessId) ?? [];
    list.push({
      id: svc.serviceId,
      name: svc.serviceName,
      slug: svc.serviceSlug,
      category: svc.serviceCategory,
    });
    servicesByBusiness.set(svc.businessId, list);
  }

  // Batch-fetch certifications for all businesses
  const allCerts = await db
    .select({
      businessId: businessCertifications.businessId,
      name: certifications.name,
      abbreviation: certifications.abbreviation,
      organization: certifications.organization,
    })
    .from(businessCertifications)
    .innerJoin(
      certifications,
      eq(businessCertifications.certificationId, certifications.id)
    )
    .where(
      sql`${businessCertifications.businessId} IN (${sql.join(
        businessIds.map((id) => sql`${id}`),
        sql`, `
      )})`
    )
    .orderBy(certifications.sortOrder);

  const certsByBusiness = new Map<
    string,
    Array<{ name: string; abbreviation: string; organization: string }>
  >();
  for (const cert of allCerts) {
    const list = certsByBusiness.get(cert.businessId) ?? [];
    list.push({
      name: cert.name,
      abbreviation: cert.abbreviation,
      organization: cert.organization,
    });
    certsByBusiness.set(cert.businessId, list);
  }

  return rows.map((biz) => ({
    id: biz.id,
    name: biz.name,
    slug: biz.slug,
    address: biz.address,
    phone: biz.phone,
    website: biz.website,
    description: biz.description,
    certifications: certsByBusiness.get(biz.id) ?? [],
    yearsInBusiness: biz.yearsInBusiness,
    googleRating: biz.googleRating,
    googleReviewCount: biz.googleReviewCount,
    distanceMiles: biz.distanceMiles,
    cityName: biz.cityName,
    citySlug: biz.citySlug,
    stateAbbreviation: biz.stateAbbreviation,
    stateSlug: biz.stateSlug,
    services: servicesByBusiness.get(biz.id) ?? [],
  }));
}
