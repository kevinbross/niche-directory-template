import 'dotenv/config';
import { eq, sql, count, and } from 'drizzle-orm';
import { db } from '../index';
import { states, cities, businesses } from '../schema';

// ── getStates ───────────────────────────────────────────────────────────────

export async function getStates() {
  const rows = await db
    .select({
      id: states.id,
      name: states.name,
      abbreviation: states.abbreviation,
      slug: states.slug,
      businessCount: sql<number>`(
        SELECT COUNT(*)::int FROM businesses b
        INNER JOIN cities c ON b.city_id = c.id
        WHERE c.state_id = "states"."id" AND b.is_active = true
      )`.mapWith(Number),
    })
    .from(states)
    .orderBy(states.name);

  return rows;
}

// ── getCitiesByState ────────────────────────────────────────────────────────

export async function getCitiesByState(stateSlug: string) {
  const rows = await db
    .select({
      id: cities.id,
      name: cities.name,
      slug: cities.slug,
      latitude: cities.latitude,
      longitude: cities.longitude,
      businessCount: sql<number>`(
        SELECT COUNT(*)::int FROM businesses b
        WHERE b.city_id = "cities"."id" AND b.is_active = true
      )`.mapWith(Number),
      state: {
        name: states.name,
        abbreviation: states.abbreviation,
        slug: states.slug,
      },
    })
    .from(cities)
    .innerJoin(states, eq(cities.stateId, states.id))
    .where(eq(states.slug, stateSlug))
    .orderBy(cities.name);

  return rows;
}

// ── getCityBySlug ───────────────────────────────────────────────────────────

export async function getCityBySlug(stateSlug: string, citySlug: string) {
  const rows = await db
    .select({
      id: cities.id,
      name: cities.name,
      slug: cities.slug,
      latitude: cities.latitude,
      longitude: cities.longitude,
      stateId: cities.stateId,
      state: {
        id: states.id,
        name: states.name,
        abbreviation: states.abbreviation,
        slug: states.slug,
      },
    })
    .from(cities)
    .innerJoin(states, eq(cities.stateId, states.id))
    .where(and(eq(states.slug, stateSlug), eq(cities.slug, citySlug)))
    .limit(1);

  return rows.length > 0 ? rows[0] : null;
}

// ── getStateBySlug ──────────────────────────────────────────────────────────

// ── getNearbyCities ─────────────────────────────────────────────────────────

export async function getNearbyCities(
  cityId: string,
  latitude: number,
  longitude: number,
  limit: number = 8
) {
  const point = sql`ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)::geography`;

  const rows = await db
    .select({
      id: cities.id,
      name: cities.name,
      slug: cities.slug,
      stateSlug: states.slug,
      stateAbbreviation: states.abbreviation,
      distanceMiles: sql<number>`(
        ST_Distance(
          ST_SetSRID(ST_MakePoint("cities"."longitude", "cities"."latitude"), 4326)::geography,
          ${point}
        ) / 1609.34
      )`.mapWith(Number),
      businessCount: sql<number>`(
        SELECT COUNT(*)::int FROM businesses b
        WHERE b.city_id = "cities"."id" AND b.is_active = true
      )`.mapWith(Number),
    })
    .from(cities)
    .innerJoin(states, eq(cities.stateId, states.id))
    .where(
      and(
        sql`"cities"."id" != ${cityId}`,
        sql`"cities"."latitude" IS NOT NULL`,
        sql`"cities"."longitude" IS NOT NULL`
      )
    )
    .orderBy(
      sql`ST_Distance(
        ST_SetSRID(ST_MakePoint("cities"."longitude", "cities"."latitude"), 4326)::geography,
        ${point}
      )`
    )
    .limit(limit);

  return rows;
}

// ── getStateBySlug ──────────────────────────────────────────────────────────

export async function getStateBySlug(stateSlug: string) {
  const rows = await db
    .select()
    .from(states)
    .where(eq(states.slug, stateSlug))
    .limit(1);

  return rows.length > 0 ? rows[0] : null;
}
