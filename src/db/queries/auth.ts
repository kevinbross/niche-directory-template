import { db } from '../index';
import { users } from '../schema';
import { eq } from 'drizzle-orm';

export async function getUserByEmail(email: string) {
  const results = await db
    .select()
    .from(users)
    .where(eq(users.email, email.toLowerCase().trim()))
    .limit(1);

  return results[0] ?? null;
}

export async function createUser(data: {
  email: string;
  passwordHash: string;
  name?: string;
}) {
  const results = await db
    .insert(users)
    .values({
      email: data.email.toLowerCase().trim(),
      passwordHash: data.passwordHash,
      name: data.name ?? null,
    })
    .returning();

  return results[0];
}
