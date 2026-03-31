import 'dotenv/config';
import slugify from 'slugify';
import { eq, and, sql } from 'drizzle-orm';
import { db } from '../index';
import {
  businesses,
  businessServices,
  businessCertifications,
  certifications,
  cities,
  states,
  servicesTaxonomy,
} from '../schema';

// ── Deterministic pseudo-random number generator (seeded) ────────────────────

function createRng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

const rng = createRng(42);

function randInt(min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

function pickN<T>(arr: T[], n: number): T[] {
  const shuffled = [...arr].sort(() => rng() - 0.5);
  return shuffled.slice(0, n);
}

// ── Name generation data ─────────────────────────────────────────────────────
// TODO: Replace with names appropriate for your niche

const lastNames = [
  'Martinez', 'Johnson', 'Smith', 'Williams', 'Brown', 'Davis', 'Wilson',
  'Anderson', 'Taylor', 'Thompson', 'Garcia', 'Robinson', 'Clark', 'Lewis',
  'Hall', 'Young', 'King', 'Wright', 'Scott', 'Adams',
];

const adjectives = [
  'Premier', 'Top', 'Master', 'Pro', 'Elite', 'Heritage',
  'Classic', 'Trusted', 'American', 'Quality',
];

const nouns = ['Services', 'Solutions', 'Pros', 'Experts', 'Group'];

const streetNames = [
  'Main', 'Oak', 'Elm', 'Cedar', 'Pine', 'Maple', 'Washington', 'Lincoln',
  'Park', 'Lake', 'Hill', 'River', 'Church', 'Market', 'Broad',
];

const streetSuffixes = ['St', 'Ave', 'Blvd', 'Dr'];

// ── Standard certifications to seed ──────────────────────────────────────────
// TODO: Replace with your niche's industry certifications

const STANDARD_CERTIFICATIONS = [
  { name: 'Industry Certification Level 1', abbreviation: 'IC-1', slug: 'ic-level-1', organization: 'Industry Board', description: 'Basic industry certification', sortOrder: 1 },
  { name: 'Industry Certification Level 2', abbreviation: 'IC-2', slug: 'ic-level-2', organization: 'Industry Board', description: 'Advanced industry certification', sortOrder: 2 },
  { name: 'Master Professional', abbreviation: 'MP', slug: 'master-pro', organization: 'Industry Board', description: 'Master-level professional certification', sortOrder: 3 },
];

// ── Business generator ───────────────────────────────────────────────────────

interface CityRow {
  id: string;
  name: string;
  slug: string;
  latitude: number | null;
  longitude: number | null;
  stateAbbr: string;
  stateName: string;
}

interface ServiceRow {
  id: string;
  category: string;
}

let nameIndex = 0;

function generateBusinessName(cityName: string, pattern: number): string {
  switch (pattern % 3) {
    case 0: {
      const name = lastNames[nameIndex % lastNames.length];
      nameIndex++;
      return `${name} Pro Services`;
    }
    case 1: {
      return `Greater ${cityName} Repair Co`;
    }
    case 2: {
      const adj = adjectives[nameIndex % adjectives.length];
      const noun = nouns[nameIndex % nouns.length];
      nameIndex++;
      return `${adj} ${noun}`;
    }
    default:
      return `${lastNames[nameIndex++ % lastNames.length]} Services`;
  }
}

function generateAddress(cityName: string, stateAbbr: string): string {
  const num = randInt(100, 9999);
  const street = pick(streetNames);
  const suffix = pick(streetSuffixes);
  return `${num} ${street} ${suffix}, ${cityName}, ${stateAbbr}`;
}

function generatePhone(): string {
  return `555-${randInt(200, 999)}-${randInt(1000, 9999)}`;
}

function offsetCoord(coord: number): number {
  const offset = (rng() - 0.5) * 0.1; // +/- 0.05 degrees
  return parseFloat((coord + offset).toFixed(6));
}

interface BusinessRecord {
  cityId: string;
  cityName: string;
  stateName: string;
  stateAbbr: string;
  name: string;
  slug: string;
  address: string;
  phone: string;
  website: string | null;
  email: string | null;
  description: string;
  lat: number;
  lng: number;
  yearsInBusiness: number;
  insuranceVerified: boolean;
  licenseNumber: string | null;
  serviceAreaMiles: number;
  serviceIds: string[];
  certificationCount: number; // how many certs to assign
}

export async function seedBusinesses() {
  // ── Load existing cities and services from DB ──────────────────────────
  const cityRows: CityRow[] = await db
    .select({
      id: cities.id,
      name: cities.name,
      slug: cities.slug,
      latitude: cities.latitude,
      longitude: cities.longitude,
      stateAbbr: states.abbreviation,
      stateName: states.name,
    })
    .from(cities)
    .innerJoin(states, eq(cities.stateId, states.id));

  const serviceRows: ServiceRow[] = await db
    .select({ id: servicesTaxonomy.id, category: servicesTaxonomy.category })
    .from(servicesTaxonomy);

  if (cityRows.length === 0) {
    console.error('No cities found. Run seedLocations first.');
    return;
  }
  if (serviceRows.length === 0) {
    console.error('No services found. Run seedTaxonomy first.');
    return;
  }

  // ── Seed certifications taxonomy ──────────────────────────────────────
  for (const cert of STANDARD_CERTIFICATIONS) {
    await db
      .insert(certifications)
      .values(cert)
      .onConflictDoNothing();
  }

  const certRows = await db
    .select({ id: certifications.id })
    .from(certifications);

  console.log(`Seeded ${STANDARD_CERTIFICATIONS.length} certifications (${certRows.length} in DB)`);

  // Use the first category as the "primary" category for guaranteed service assignment
  const categories = [...new Set(serviceRows.map((s) => s.category))];
  const primaryCategory = categories[0] || 'category-one';
  const primaryServices = serviceRows.filter((s) => s.category === primaryCategory);

  // Reset name index for deterministic generation
  nameIndex = 0;

  // ── Phase 1: Pre-generate all business data deterministically ──────────
  const records: BusinessRecord[] = [];

  for (const city of cityRows) {
    const numBusinesses = randInt(4, 6);

    for (let i = 0; i < numBusinesses; i++) {
      const name = generateBusinessName(city.name, i);
      const bizSlug = slugify(name, { lower: true, strict: true });

      // Determine cert count: 0-3 certifications per business
      const r = rng();
      const certCount = r < 0.3 ? 0 : r < 0.6 ? 1 : r < 0.85 ? 2 : 3;

      const years = randInt(5, 45);
      const insured = certCount > 0;
      const licNum = rng() < 0.4
        ? `LIC-${city.stateAbbr}-${String(randInt(10000, 99999))}`
        : null;
      const hasWebsite = rng() < 0.6;
      const hasEmail = rng() < 0.5;

      const lat = offsetCoord(city.latitude ?? 0);
      const lng = offsetCoord(city.longitude ?? 0);

      // Pick 2-5 random services, ensuring at least one primary category service
      const numServices = randInt(2, Math.min(5, serviceRows.length));
      const guaranteedPrimary = primaryServices.length > 0 ? pick(primaryServices) : serviceRows[0];
      const otherServices = pickN(
        serviceRows.filter((s) => s.id !== guaranteedPrimary.id),
        numServices - 1
      );
      const assignedServices = [guaranteedPrimary, ...otherServices];

      const certStatement = certCount > 0
        ? ' Certified and fully insured.'
        : '';
      const description = `${name} provides professional services in ${city.name}, ${city.stateName}. With ${years} years of experience, we specialize in ${[...new Set(assignedServices.map((s) => s.category))].join(', ')} services.${certStatement}`;

      const address = generateAddress(city.name, city.stateAbbr);
      const phone = generatePhone();
      const serviceArea = randInt(15, 50);

      records.push({
        cityId: city.id,
        cityName: city.name,
        stateName: city.stateName,
        stateAbbr: city.stateAbbr,
        name,
        slug: bizSlug,
        address,
        phone,
        website: hasWebsite ? `https://www.${bizSlug}.com` : null,
        email: hasEmail ? `info@${bizSlug}.com` : null,
        description,
        lat,
        lng,
        yearsInBusiness: years,
        insuranceVerified: insured,
        licenseNumber: licNum,
        serviceAreaMiles: serviceArea,
        serviceIds: assignedServices.map((s) => s.id),
        certificationCount: certCount,
      });
    }
  }

  // ── Phase 2: Insert only records that don't already exist ──────────────
  let businessCount = 0;
  let linkCount = 0;
  let certLinkCount = 0;
  let skippedCount = 0;

  for (const rec of records) {
    // Idempotency: check if business already exists for this city+slug
    const existing = await db
      .select({ id: businesses.id })
      .from(businesses)
      .where(and(eq(businesses.cityId, rec.cityId), eq(businesses.slug, rec.slug)))
      .limit(1);

    if (existing.length > 0) {
      skippedCount++;
      continue;
    }

    // Insert business with PostGIS point
    const [inserted] = await db
      .insert(businesses)
      .values({
        cityId: rec.cityId,
        name: rec.name,
        slug: rec.slug,
        address: rec.address,
        phone: rec.phone,
        website: rec.website,
        email: rec.email,
        description: rec.description,
        location: sql`ST_SetSRID(ST_MakePoint(${rec.lng}, ${rec.lat}), 4326)`,
        yearsInBusiness: rec.yearsInBusiness,
        insuranceVerified: rec.insuranceVerified,
        licenseNumber: rec.licenseNumber,
        serviceAreaMiles: rec.serviceAreaMiles,
        isActive: true,
      })
      .returning({ id: businesses.id });

    businessCount++;

    // Insert service links (idempotent via unique index)
    for (const svcId of rec.serviceIds) {
      await db
        .insert(businessServices)
        .values({ businessId: inserted.id, serviceId: svcId })
        .onConflictDoNothing();
      linkCount++;
    }

    // Assign random certifications
    if (rec.certificationCount > 0 && certRows.length > 0) {
      const assignedCerts = pickN(certRows, Math.min(rec.certificationCount, certRows.length));
      for (const cert of assignedCerts) {
        await db
          .insert(businessCertifications)
          .values({ businessId: inserted.id, certificationId: cert.id })
          .onConflictDoNothing();
        certLinkCount++;
      }
    }
  }

  console.log(`Seeded ${businessCount} new businesses (${skippedCount} already existed)`);
  console.log(`Created ${linkCount} business-service links`);
  console.log(`Created ${certLinkCount} business-certification links`);
}
