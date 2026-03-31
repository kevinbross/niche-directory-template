/**
 * Import real ZCTA zip codes from Simplemaps CSV into zip_codes table.
 * Replaces synthetic seed data with ~33,000 real US zip codes.
 *
 * Prerequisites: Download uszips.csv from https://simplemaps.com/data/us-zips
 * Place at: data/zcta/uszips.csv
 *
 * Usage: npx tsx scripts/import-zcta.ts
 */
import 'dotenv/config';
import * as fs from 'fs';
import * as path from 'path';
import Papa from 'papaparse';
import { db } from '../src/db/index';
import { zipCodes } from '../src/db/schema';
import { sql } from 'drizzle-orm';

interface ZctaRow {
  zip: string;
  lat: string;
  lng: string;
  city: string;
  state_id: string;
  [key: string]: string;
}

async function main() {
  const csvPath = path.resolve(__dirname, '../data/zcta/uszips.csv');

  if (!fs.existsSync(csvPath)) {
    console.error('ERROR: CSV file not found at data/zcta/uszips.csv');
    console.error('Download from: https://simplemaps.com/data/us-zips');
    process.exit(1);
  }

  console.log('Reading CSV...');
  const csvContent = fs.readFileSync(csvPath, 'utf-8');

  const { data, errors } = Papa.parse<ZctaRow>(csvContent, {
    header: true,
    skipEmptyLines: true,
  });

  if (errors.length > 0) {
    console.warn(`CSV parse warnings: ${errors.length}`);
    errors.slice(0, 5).forEach((e) => console.warn(e.message));
  }

  // Filter to valid rows with required fields
  const valid = data.filter(
    (row) =>
      row.zip?.length === 5 &&
      row.lat && !isNaN(Number(row.lat)) &&
      row.lng && !isNaN(Number(row.lng)) &&
      row.city &&
      row.state_id?.length === 2
  );

  console.log(`Parsed ${data.length} rows, ${valid.length} valid.`);

  // Truncate existing zip_codes
  console.log('Clearing existing zip_codes...');
  await db.execute(sql`TRUNCATE TABLE zip_codes`);

  // Insert in batches of 500
  const batchSize = 500;
  let inserted = 0;

  for (let i = 0; i < valid.length; i += batchSize) {
    const batch = valid.slice(i, i + batchSize).map((row) => ({
      zip: row.zip,
      latitude: Number(row.lat),
      longitude: Number(row.lng),
      city: row.city,
      stateAbbreviation: row.state_id,
    }));

    await db.insert(zipCodes).values(batch).onConflictDoNothing();
    inserted += batch.length;

    if (inserted % 5000 === 0 || i + batchSize >= valid.length) {
      console.log(`Inserted ${inserted}/${valid.length}...`);
    }
  }

  console.log(`Done. ${inserted} zip codes imported.`);
  process.exit(0);
}

main().catch((err) => {
  console.error('Error importing ZCTA data:', err);
  process.exit(1);
});
