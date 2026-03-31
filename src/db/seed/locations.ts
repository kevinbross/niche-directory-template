import 'dotenv/config';
import { eq, and } from 'drizzle-orm';
import { db } from '../index';
import { states, cities } from '../schema';

// ── State data ───────────────────────────────────────────────────────────────

const statesData: Array<{ name: string; abbreviation: string; slug: string }> = [
  { name: 'Texas', abbreviation: 'TX', slug: 'texas' },
  { name: 'New York', abbreviation: 'NY', slug: 'new-york' },
  { name: 'Pennsylvania', abbreviation: 'PA', slug: 'pennsylvania' },
  { name: 'Illinois', abbreviation: 'IL', slug: 'illinois' },
  { name: 'Ohio', abbreviation: 'OH', slug: 'ohio' },
  { name: 'Colorado', abbreviation: 'CO', slug: 'colorado' },
  { name: 'Massachusetts', abbreviation: 'MA', slug: 'massachusetts' },
  { name: 'Virginia', abbreviation: 'VA', slug: 'virginia' },
];

// ── City data (keyed by state abbreviation) ──────────────────────────────────

const citiesData: Record<string, Array<{ name: string; slug: string; latitude: number; longitude: number }>> = {
  TX: [
    { name: 'Houston', slug: 'houston', latitude: 29.7604, longitude: -95.3698 },
    { name: 'Dallas', slug: 'dallas', latitude: 32.7767, longitude: -96.7970 },
    { name: 'Austin', slug: 'austin', latitude: 30.2672, longitude: -97.7431 },
  ],
  NY: [
    { name: 'New York City', slug: 'new-york-city', latitude: 40.7128, longitude: -74.0060 },
    { name: 'Buffalo', slug: 'buffalo', latitude: 42.8864, longitude: -78.8784 },
    { name: 'Albany', slug: 'albany', latitude: 42.6526, longitude: -73.7562 },
  ],
  PA: [
    { name: 'Philadelphia', slug: 'philadelphia', latitude: 39.9526, longitude: -75.1652 },
    { name: 'Pittsburgh', slug: 'pittsburgh', latitude: 40.4406, longitude: -79.9959 },
  ],
  IL: [
    { name: 'Chicago', slug: 'chicago', latitude: 41.8781, longitude: -87.6298 },
    { name: 'Springfield', slug: 'springfield', latitude: 39.7817, longitude: -89.6501 },
  ],
  OH: [
    { name: 'Columbus', slug: 'columbus', latitude: 39.9612, longitude: -82.9988 },
    { name: 'Cleveland', slug: 'cleveland', latitude: 41.4993, longitude: -81.6944 },
    { name: 'Cincinnati', slug: 'cincinnati', latitude: 39.1031, longitude: -84.5120 },
  ],
  CO: [
    { name: 'Denver', slug: 'denver', latitude: 39.7392, longitude: -104.9903 },
    { name: 'Colorado Springs', slug: 'colorado-springs', latitude: 38.8339, longitude: -104.8214 },
  ],
  MA: [
    { name: 'Boston', slug: 'boston', latitude: 42.3601, longitude: -71.0589 },
    { name: 'Worcester', slug: 'worcester', latitude: 42.2626, longitude: -71.8023 },
  ],
  VA: [
    { name: 'Richmond', slug: 'richmond', latitude: 37.5407, longitude: -77.4360 },
    { name: 'Virginia Beach', slug: 'virginia-beach', latitude: 36.8529, longitude: -75.9780 },
  ],
};

export async function seedLocations() {
  // ── Insert states (idempotent via onConflictDoNothing on slug) ───────────
  const stateResult = await db
    .insert(states)
    .values(statesData)
    .onConflictDoNothing({ target: states.slug });

  console.log(`Seeded ${stateResult.rowCount ?? 0} new states (${statesData.length} total)`);

  // ── Look up state IDs ────────────────────────────────────────────────────
  const allStates = await db.select().from(states);
  const stateMap = new Map(allStates.map((s) => [s.abbreviation, s.id]));

  // ── Insert cities (select-then-insert for idempotency on compound key) ──
  let citiesInserted = 0;
  let citiesTotal = 0;

  for (const [abbr, cityList] of Object.entries(citiesData)) {
    const stateId = stateMap.get(abbr);
    if (!stateId) {
      console.warn(`State ${abbr} not found in database, skipping cities`);
      continue;
    }

    for (const city of cityList) {
      citiesTotal++;

      // Check if city already exists for this state
      const existing = await db
        .select({ id: cities.id })
        .from(cities)
        .where(and(eq(cities.stateId, stateId), eq(cities.slug, city.slug)))
        .limit(1);

      if (existing.length === 0) {
        await db.insert(cities).values({
          stateId,
          name: city.name,
          slug: city.slug,
          latitude: city.latitude,
          longitude: city.longitude,
        });
        citiesInserted++;
      }
    }
  }

  console.log(`Seeded ${citiesInserted} new cities (${citiesTotal} total)`);
}
