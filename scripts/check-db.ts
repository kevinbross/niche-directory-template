import 'dotenv/config';
import { drizzle } from 'drizzle-orm/neon-http';
import { sql } from 'drizzle-orm';

const db = drizzle(process.env.DATABASE_URL!);

async function main() {
  const counts = await db.execute(sql`
    SELECT
      (SELECT count(*) FROM businesses) as businesses,
      (SELECT count(*) FROM cities) as cities,
      (SELECT count(*) FROM states) as states,
      (SELECT count(*) FROM services_taxonomy) as services,
      (SELECT count(*) FROM leads) as leads
  `);
  console.log('Current DB contents:', counts.rows[0]);

  const sample = await db.execute(
    sql`SELECT name, phone, website FROM businesses LIMIT 5`
  );
  console.log('\nSample businesses:');
  sample.rows.forEach((row) => console.log(' ', row));
}

main().catch((err) => {
  console.error('Error:', err.message);
  process.exit(1);
});
