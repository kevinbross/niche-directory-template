import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import type { NeonQueryFunction } from '@neondatabase/serverless';
import * as schema from './schema';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL environment variable is required');
}

const MAX_RETRIES = 2;

const baseSql = neon(process.env.DATABASE_URL);

// Wrap with retry for Windows DNS timeout resilience
const sqlWithRetry = new Proxy(baseSql, {
  apply: async (target, thisArg, args) => {
    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        return await Reflect.apply(target, thisArg, args);
      } catch (err: unknown) {
        const isTimeout = err instanceof Error &&
          (err.message.includes('fetch failed') || err.message.includes('Connect Timeout'));
        if (!isTimeout || attempt === MAX_RETRIES) throw err;
      }
    }
  },
}) as NeonQueryFunction<false, false>;

export const db = drizzle({ client: sqlWithRetry, schema });
