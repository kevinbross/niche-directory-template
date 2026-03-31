import 'dotenv/config';
import { eq, sql, asc } from 'drizzle-orm';
import { db } from '../index';
import { servicesTaxonomy, businessServices } from '../schema';

// ── getServices ─────────────────────────────────────────────────────────────

export async function getServices() {
  return db
    .select({
      id: servicesTaxonomy.id,
      name: servicesTaxonomy.name,
      slug: servicesTaxonomy.slug,
      category: servicesTaxonomy.category,
      sortOrder: servicesTaxonomy.sortOrder,
    })
    .from(servicesTaxonomy)
    .orderBy(asc(servicesTaxonomy.sortOrder));
}

// ── getServicesByCategory ───────────────────────────────────────────────────

export async function getServicesByCategory(category: string) {
  return db
    .select({
      id: servicesTaxonomy.id,
      name: servicesTaxonomy.name,
      slug: servicesTaxonomy.slug,
      category: servicesTaxonomy.category,
      sortOrder: servicesTaxonomy.sortOrder,
    })
    .from(servicesTaxonomy)
    .where(eq(servicesTaxonomy.category, category))
    .orderBy(asc(servicesTaxonomy.sortOrder));
}

// ── getServicesByBusinessId ─────────────────────────────────────────────────

export async function getServicesByBusinessId(businessId: string) {
  return db
    .select({
      id: servicesTaxonomy.id,
      name: servicesTaxonomy.name,
      slug: servicesTaxonomy.slug,
      category: servicesTaxonomy.category,
      sortOrder: servicesTaxonomy.sortOrder,
    })
    .from(businessServices)
    .innerJoin(
      servicesTaxonomy,
      eq(businessServices.serviceId, servicesTaxonomy.id)
    )
    .where(eq(businessServices.businessId, businessId))
    .orderBy(asc(servicesTaxonomy.sortOrder));
}

// ── getCategories ───────────────────────────────────────────────────────────

export async function getCategories(): Promise<string[]> {
  const rows = await db
    .selectDistinct({ category: servicesTaxonomy.category })
    .from(servicesTaxonomy)
    .orderBy(asc(servicesTaxonomy.category));

  return rows.map((r) => r.category);
}
