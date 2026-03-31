/**
 * Seed zip_codes table with synthetic zip codes for each seeded city.
 *
 * Queries the cities table for lat/lng, generates 3-5 zip codes per city
 * using the city's coordinates with tiny random offsets.
 *
 * Usage: npx tsx scripts/seed-zipcodes.ts
 */
import 'dotenv/config';
import { db } from '../src/db/index';
import { zipCodes, cities, states } from '../src/db/schema';
import { eq, isNotNull, and } from 'drizzle-orm';

// Simple seeded random number generator for reproducibility
function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

async function main() {
  console.log('Fetching cities with coordinates...');

  const cityRows = await db
    .select({
      cityName: cities.name,
      latitude: cities.latitude,
      longitude: cities.longitude,
      stateAbbreviation: states.abbreviation,
    })
    .from(cities)
    .innerJoin(states, eq(cities.stateId, states.id))
    .where(
      and(isNotNull(cities.latitude), isNotNull(cities.longitude))
    );

  console.log(`Found ${cityRows.length} cities with coordinates.`);

  if (cityRows.length === 0) {
    console.log('No cities found. Run seed script first.');
    process.exit(0);
  }

  // Generate synthetic zip codes
  const entries: Array<{
    zip: string;
    latitude: number;
    longitude: number;
    city: string;
    stateAbbreviation: string;
  }> = [];

  // Start from a base zip and increment per city
  let zipBase = 10001;
  const rand = seededRandom(42);

  for (const city of cityRows) {
    const lat = city.latitude!;
    const lng = city.longitude!;
    const count = 3 + Math.floor(rand() * 3); // 3-5 per city

    for (let i = 0; i < count; i++) {
      const latOffset = (rand() - 0.5) * 0.08; // ~0.04 degrees = ~2-3 miles
      const lngOffset = (rand() - 0.5) * 0.08;

      entries.push({
        zip: String(zipBase).padStart(5, '0'),
        latitude: lat + latOffset,
        longitude: lng + lngOffset,
        city: city.cityName,
        stateAbbreviation: city.stateAbbreviation,
      });

      zipBase++;
    }
  }

  console.log(`Generated ${entries.length} zip code entries. Inserting...`);

  // Insert in batches of 100
  const batchSize = 100;
  for (let i = 0; i < entries.length; i += batchSize) {
    const batch = entries.slice(i, i + batchSize);
    await db.insert(zipCodes).values(batch).onConflictDoNothing();
  }

  console.log('Done. Zip codes seeded successfully.');
  process.exit(0);
}

main().catch((err) => {
  console.error('Error seeding zip codes:', err);
  process.exit(1);
});
