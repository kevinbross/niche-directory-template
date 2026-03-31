import { db } from '../index';
import { passwordResetTokens, users } from '../schema';
import { eq, and, isNull, gt } from 'drizzle-orm';

export async function createPasswordResetToken(data: {
  userId: string;
  tokenHash: string;
  expiresAt: Date;
}) {
  const results = await db
    .insert(passwordResetTokens)
    .values({
      userId: data.userId,
      tokenHash: data.tokenHash,
      expiresAt: data.expiresAt,
    })
    .returning();

  return results[0];
}

export async function getValidResetToken(tokenHash: string) {
  const results = await db
    .select({
      token: passwordResetTokens,
      user: {
        id: users.id,
        email: users.email,
      },
    })
    .from(passwordResetTokens)
    .innerJoin(users, eq(passwordResetTokens.userId, users.id))
    .where(
      and(
        eq(passwordResetTokens.tokenHash, tokenHash),
        isNull(passwordResetTokens.usedAt),           // Not used yet (single-use)
        gt(passwordResetTokens.expiresAt, new Date()), // Not expired
      )
    )
    .limit(1);

  return results[0] ?? null;
}

export async function markTokenUsed(tokenId: string) {
  await db
    .update(passwordResetTokens)
    .set({ usedAt: new Date() })
    .where(eq(passwordResetTokens.id, tokenId));
}

export async function updateUserPassword(userId: string, passwordHash: string) {
  await db
    .update(users)
    .set({
      passwordHash,
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId));
}
