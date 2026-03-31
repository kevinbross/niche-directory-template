import 'dotenv/config';
import slugify from 'slugify';
import { db } from '../index';
import { servicesTaxonomy } from '../schema';

const slug = (name: string) => slugify(name, { lower: true, strict: true });

// ── Replace with your niche's service taxonomy ─────────────────────────────
// Example structure with 2 categories and 3 services each.
// Category slugs must match the keys in SERVICE_CATEGORY_ICONS (src/lib/constants.ts).

const services: Array<{
  name: string;
  slug: string;
  category: string;
  sortOrder: number;
}> = [
  // ── Category One (100-102) ────────────────────────────────────────────────
  { name: 'Service A', slug: slug('Service A'), category: 'category-one', sortOrder: 100 },
  { name: 'Service B', slug: slug('Service B'), category: 'category-one', sortOrder: 101 },
  { name: 'Service C', slug: slug('Service C'), category: 'category-one', sortOrder: 102 },

  // ── Category Two (200-202) ────────────────────────────────────────────────
  { name: 'Service D', slug: slug('Service D'), category: 'category-two', sortOrder: 200 },
  { name: 'Service E', slug: slug('Service E'), category: 'category-two', sortOrder: 201 },
  { name: 'Service F', slug: slug('Service F'), category: 'category-two', sortOrder: 202 },
];

export async function seedTaxonomy() {
  const result = await db
    .insert(servicesTaxonomy)
    .values(services)
    .onConflictDoNothing({ target: servicesTaxonomy.slug });

  console.log(`Seeded ${result.rowCount ?? 0} new services (${services.length} total in taxonomy)`);

  // Return all services from DB for use by business seeder
  const allServices = await db.select().from(servicesTaxonomy);
  return allServices;
}
