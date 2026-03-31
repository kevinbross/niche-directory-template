import 'dotenv/config';
import { eq, and, sql, getTableColumns, count } from 'drizzle-orm';
import { db } from '../index';
import {
  businesses,
  cities,
  states,
  businessServices,
  servicesTaxonomy,
  businessCertifications,
  certifications,
} from '../schema';

// Certification slugs that can be used as filter values
const VALID_CERT_SLUGS = [
  'csia',
  'nfi',
  'nfpa',
  'wett',
] as const;

// ── Types ───────────────────────────────────────────────────────────────────

export type BusinessWithServices = Awaited<
  ReturnType<typeof getBusinessBySlug>
> &
  Record<string, never>;

// ── getBusinessBySlug ───────────────────────────────────────────────────────

export async function getBusinessBySlug(
  citySlug: string,
  stateSlug: string,
  businessSlug: string
) {
  const rows = await db
    .select({
      ...getTableColumns(businesses),
      cityName: cities.name,
      citySlug: cities.slug,
      stateName: states.name,
      stateAbbreviation: states.abbreviation,
      stateSlug: states.slug,
    })
    .from(businesses)
    .innerJoin(cities, eq(businesses.cityId, cities.id))
    .innerJoin(states, eq(cities.stateId, states.id))
    .where(
      and(
        eq(states.slug, stateSlug),
        eq(cities.slug, citySlug),
        eq(businesses.slug, businessSlug),
        eq(businesses.isActive, true)
      )
    )
    .limit(1);

  if (rows.length === 0) return null;

  const business = rows[0];

  // Fetch linked services
  const services = await db
    .select({
      id: servicesTaxonomy.id,
      name: servicesTaxonomy.name,
      slug: servicesTaxonomy.slug,
      category: servicesTaxonomy.category,
    })
    .from(businessServices)
    .innerJoin(
      servicesTaxonomy,
      eq(businessServices.serviceId, servicesTaxonomy.id)
    )
    .where(eq(businessServices.businessId, business.id));

  // Fetch linked certifications
  const certs = await db
    .select({
      name: certifications.name,
      abbreviation: certifications.abbreviation,
      organization: certifications.organization,
    })
    .from(businessCertifications)
    .innerJoin(
      certifications,
      eq(businessCertifications.certificationId, certifications.id)
    )
    .where(eq(businessCertifications.businessId, business.id))
    .orderBy(certifications.sortOrder);

  return { ...business, services, certifications: certs };
}

// ── getBusinessesByCity ─────────────────────────────────────────────────────

export async function getBusinessesByCity(
  citySlug: string,
  stateSlug: string,
  options?: {
    page?: number;
    limit?: number;
    services?: string[];
    certifications?: string[];
  }
) {
  const page = options?.page ?? 1;
  const limit = options?.limit ?? 20;
  const offset = (page - 1) * limit;

  // Build dynamic filter conditions
  const conditions = [
    eq(states.slug, stateSlug),
    eq(cities.slug, citySlug),
    eq(businesses.isActive, true),
  ];

  // Service filter (SRCH-06): EXISTS subquery for matching services
  if (options?.services && options.services.length > 0) {
    const serviceSlugs = options.services;
    conditions.push(
      sql`EXISTS (
        SELECT 1 FROM business_services bs
        INNER JOIN services_taxonomy st ON bs.service_id = st.id
        WHERE bs.business_id = ${businesses.id}
        AND st.slug IN (${sql.join(
          serviceSlugs.map((s) => sql`${s}`),
          sql`, `
        )})
      )`
    );
  }

  // Certification filter (SRCH-07): EXISTS subquery against junction table
  if (options?.certifications && options.certifications.length > 0) {
    const certSlugs = options.certifications.filter((c) =>
      (VALID_CERT_SLUGS as readonly string[]).some((valid) => c.startsWith(valid))
    );
    if (certSlugs.length > 0) {
      conditions.push(
        sql`EXISTS (
          SELECT 1 FROM business_certifications bc
          INNER JOIN certifications c ON bc.certification_id = c.id
          WHERE bc.business_id = ${businesses.id}
          AND c.slug IN (${sql.join(
            certSlugs.map((s) => sql`${s}`),
            sql`, `
          )})
        )`
      );
    }
  }

  // Get total count
  const [countRow] = await db
    .select({ total: count() })
    .from(businesses)
    .innerJoin(cities, eq(businesses.cityId, cities.id))
    .innerJoin(states, eq(cities.stateId, states.id))
    .where(and(...conditions));

  const total = countRow?.total ?? 0;

  // Get businesses
  const rows = await db
    .select({
      ...getTableColumns(businesses),
      cityName: cities.name,
      citySlug: cities.slug,
      stateName: states.name,
      stateAbbreviation: states.abbreviation,
      stateSlug: states.slug,
    })
    .from(businesses)
    .innerJoin(cities, eq(businesses.cityId, cities.id))
    .innerJoin(states, eq(cities.stateId, states.id))
    .where(and(...conditions))
    .orderBy(businesses.name)
    .limit(limit)
    .offset(offset);

  // Fetch services for all businesses in one query
  if (rows.length > 0) {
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
      Array<{
        id: string;
        name: string;
        slug: string;
        category: string;
      }>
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

    const businessesWithServices = rows.map((biz) => ({
      ...biz,
      services: servicesByBusiness.get(biz.id) ?? [],
      certifications: certsByBusiness.get(biz.id) ?? [],
    }));

    return {
      businesses: businessesWithServices,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  return {
    businesses: [] as Array<(typeof rows)[0] & { services: Array<{ id: string; name: string; slug: string; category: string }>; certifications: Array<{ name: string; abbreviation: string; organization: string }> }>,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  };
}

// ── searchByProximity ───────────────────────────────────────────────────────

export async function searchByProximity(
  lng: number,
  lat: number,
  radiusMiles: number = 25
) {
  const radiusMeters = radiusMiles * 1609.34;
  const point = sql`ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography`;

  return db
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
    );
}

// ── getBusinessCountByCity ──────────────────────────────────────────────────

export async function getBusinessCountByCity(
  cityId: string
): Promise<number> {
  const [row] = await db
    .select({ total: count() })
    .from(businesses)
    .where(and(eq(businesses.cityId, cityId), eq(businesses.isActive, true)));

  return row?.total ?? 0;
}
