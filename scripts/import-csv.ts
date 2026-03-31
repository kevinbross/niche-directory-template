import 'dotenv/config';
import { readFileSync } from 'fs';
import * as Papa from 'papaparse';
import slugify from 'slugify';
import { eq, and, sql } from 'drizzle-orm';
import { db } from '../src/db/index';
import {
  businesses,
  businessServices,
  cities,
  states,
  servicesTaxonomy,
} from '../src/db/schema';

// ── Types ───────────────────────────────────────────────────────────────────

interface CsvRow {
  name: string;
  address: string;
  city: string;
  state: string;
  phone: string;
  website?: string;
  email?: string;
  latitude: string;
  longitude: string;
  services?: string;
  years_in_business?: string;
  service_area_miles?: string;
}

// ── Helpers ─────────────────────────────────────────────────────────────────

function parseServices(raw: string | undefined): string[] {
  if (!raw || raw.trim().length === 0) return [];
  const trimmed = raw.trim();
  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) return parsed.map((s: string) => s.trim());
    } catch {
      // Fall through to comma-separated parsing
    }
  }
  return trimmed.split(',').map((s) => s.trim()).filter(Boolean);
}

// ── Main ────────────────────────────────────────────────────────────────────

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const filePath = args.find((a) => !a.startsWith('--'));

  if (!filePath) {
    console.error('Usage: npx tsx scripts/import-csv.ts <csv-file-path> [--dry-run]');
    process.exit(1);
  }

  // Read and parse CSV
  let csvContent: string;
  try {
    csvContent = readFileSync(filePath, 'utf-8');
  } catch (err) {
    console.error(`Error reading file: ${filePath}`);
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  }

  const { data, errors } = Papa.parse<CsvRow>(csvContent, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h: string) => h.trim().toLowerCase().replace(/\s+/g, '_'),
  });

  if (errors.length > 0) {
    console.warn('CSV parse warnings:');
    for (const err of errors) {
      console.warn(`  Row ${err.row}: ${err.message}`);
    }
  }

  console.log(`\nParsed ${data.length} rows from ${filePath}`);
  if (dryRun) console.log('DRY RUN MODE — no records will be inserted\n');

  // Pre-load lookup data
  const allStates = await db.select().from(states);
  const allCities = await db
    .select({ id: cities.id, name: cities.name, slug: cities.slug, stateId: cities.stateId })
    .from(cities);
  const allServices = await db
    .select({ id: servicesTaxonomy.id, name: servicesTaxonomy.name, slug: servicesTaxonomy.slug })
    .from(servicesTaxonomy);

  // Build lookup maps
  const stateByName = new Map(allStates.map((s) => [s.name.toLowerCase(), s]));
  const stateByAbbr = new Map(allStates.map((s) => [s.abbreviation.toLowerCase(), s]));
  const citiesByStateId = new Map<string, typeof allCities>();
  for (const c of allCities) {
    const list = citiesByStateId.get(c.stateId) ?? [];
    list.push(c);
    citiesByStateId.set(c.stateId, list);
  }
  const serviceByName = new Map(allServices.map((s) => [s.name.toLowerCase(), s]));
  const serviceBySlug = new Map(allServices.map((s) => [s.slug, s]));

  // Track stats
  let imported = 0;
  let skippedMissing = 0;
  let skippedUnknownState = 0;
  let skippedUnknownCity = 0;
  let skippedDuplicate = 0;
  let skippedOther = 0;

  for (let i = 0; i < data.length; i++) {
    const row = data[i];
    const rowNum = i + 2; // 1-based, +1 for header

    // Validate required fields
    if (!row.name || !row.address || !row.city || !row.state || !row.phone || !row.latitude || !row.longitude) {
      console.warn(`  Row ${rowNum}: SKIP — missing required fields (name, address, city, state, phone, latitude, longitude)`);
      skippedMissing++;
      continue;
    }

    // Look up state
    const stateKey = row.state.trim().toLowerCase();
    const matchedState = stateByName.get(stateKey) ?? stateByAbbr.get(stateKey);
    if (!matchedState) {
      console.warn(`  Row ${rowNum}: SKIP — state not found: "${row.state}"`);
      skippedUnknownState++;
      continue;
    }

    // Look up city within state
    const stateCities = citiesByStateId.get(matchedState.id) ?? [];
    const cityName = row.city.trim().toLowerCase();
    const matchedCity = stateCities.find((c) => c.name.toLowerCase() === cityName);
    if (!matchedCity) {
      console.warn(`  Row ${rowNum}: SKIP — city not found: "${row.city}" in ${matchedState.name}`);
      skippedUnknownCity++;
      continue;
    }

    // Generate slug
    const bizSlug = slugify(row.name, { lower: true, strict: true });

    // Check for duplicate (same slug in same city)
    const existing = await db
      .select({ id: businesses.id })
      .from(businesses)
      .where(and(eq(businesses.slug, bizSlug), eq(businesses.cityId, matchedCity.id)))
      .limit(1);

    if (existing.length > 0) {
      console.warn(`  Row ${rowNum}: SKIP — duplicate business: "${row.name}" in ${row.city} (slug: ${bizSlug})`);
      skippedDuplicate++;
      continue;
    }

    // Parse optional fields
    const serviceNames = parseServices(row.services);
    const yearsInBusiness = row.years_in_business ? parseInt(row.years_in_business, 10) || null : null;
    const serviceAreaMiles = row.service_area_miles ? parseInt(row.service_area_miles, 10) || null : null;
    const lat = parseFloat(row.latitude);
    const lng = parseFloat(row.longitude);

    if (isNaN(lat) || isNaN(lng)) {
      console.warn(`  Row ${rowNum}: SKIP — invalid latitude/longitude`);
      skippedOther++;
      continue;
    }

    // Resolve services
    const matchedServices: Array<{ id: string; name: string }> = [];
    for (const svcName of serviceNames) {
      const svc =
        serviceByName.get(svcName.toLowerCase()) ??
        serviceBySlug.get(slugify(svcName, { lower: true, strict: true }));
      if (svc) {
        matchedServices.push(svc);
      } else {
        console.warn(`  Row ${rowNum}: WARNING — service not found: "${svcName}"`);
      }
    }

    if (dryRun) {
      console.log(
        `  Row ${rowNum}: WOULD IMPORT "${row.name}" in ${row.city}, ${matchedState.abbreviation} ` +
          `(${matchedServices.length} services)`
      );
      imported++;
      continue;
    }

    // Insert business
    try {
      const [inserted] = await db
        .insert(businesses)
        .values({
          cityId: matchedCity.id,
          name: row.name.trim(),
          slug: bizSlug,
          address: row.address.trim(),
          phone: row.phone.trim(),
          website: row.website?.trim() || null,
          email: row.email?.trim() || null,
          description: `${row.name.trim()} provides professional services in ${row.city.trim()}, ${matchedState.name}.`,
          location: sql`ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)`,
          yearsInBusiness,
          serviceAreaMiles: serviceAreaMiles ?? 25,
        })
        .returning({ id: businesses.id });

      // Insert service links
      if (matchedServices.length > 0 && inserted) {
        await db.insert(businessServices).values(
          matchedServices.map((svc) => ({
            businessId: inserted.id,
            serviceId: svc.id,
          }))
        );
      }

      console.log(`  Row ${rowNum}: IMPORTED "${row.name}" (${matchedServices.length} services)`);
      imported++;
    } catch (err) {
      console.error(`  Row ${rowNum}: ERROR — failed to insert "${row.name}":`, err instanceof Error ? err.message : err);
      skippedOther++;
    }
  }

  // Print summary
  const totalSkipped = skippedMissing + skippedUnknownState + skippedUnknownCity + skippedDuplicate + skippedOther;
  console.log('\n── Import Summary ──────────────────────────────────────');
  console.log(`  Total rows:          ${data.length}`);
  console.log(`  ${dryRun ? 'Would import' : 'Imported'}:        ${imported}`);
  console.log(`  Skipped:             ${totalSkipped}`);
  if (skippedMissing > 0) console.log(`    Missing fields:    ${skippedMissing}`);
  if (skippedUnknownState > 0) console.log(`    Unknown state:     ${skippedUnknownState}`);
  if (skippedUnknownCity > 0) console.log(`    Unknown city:      ${skippedUnknownCity}`);
  if (skippedDuplicate > 0) console.log(`    Duplicate:         ${skippedDuplicate}`);
  if (skippedOther > 0) console.log(`    Other errors:      ${skippedOther}`);
  console.log('───────────────────────────────────────────────────────\n');
}

main().catch((err) => {
  console.error('Import failed:', err);
  process.exit(1);
});
