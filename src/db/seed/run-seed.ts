import 'dotenv/config';
import { seedTaxonomy } from './taxonomy';
import { seedLocations } from './locations';
import { seedBusinesses } from './businesses';

async function main() {
  console.log('Starting seed...');
  console.log('');

  console.log('--- Seeding taxonomy ---');
  await seedTaxonomy();
  console.log('');

  console.log('--- Seeding locations ---');
  await seedLocations();
  console.log('');

  console.log('--- Seeding businesses ---');
  await seedBusinesses();
  console.log('');

  console.log('Seed complete!');
  process.exit(0);
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
