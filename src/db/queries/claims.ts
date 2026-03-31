import 'server-only';
import { db } from '../index';
import { claimRequests, businesses, users } from '../schema';
import { eq, and, sql } from 'drizzle-orm';

// Get business data needed for claim flow (name, email, phone, website, verification tier)
export async function getBusinessForClaim(businessId: string) {
  const results = await db
    .select({
      id: businesses.id,
      name: businesses.name,
      email: businesses.email,
      phone: businesses.phone,
      website: businesses.website,
      verificationTier: businesses.verificationTier,
    })
    .from(businesses)
    .where(eq(businesses.id, businessId))
    .limit(1);
  return results[0] ?? null;
}

// Check if business already has an approved claim
export async function getApprovedClaimForBusiness(businessId: string) {
  const results = await db
    .select()
    .from(claimRequests)
    .where(and(
      eq(claimRequests.businessId, businessId),
      eq(claimRequests.status, 'approved'),
    ))
    .limit(1);
  return results[0] ?? null;
}

// Check if user has a pending claim for this business
export async function getPendingClaimForUser(businessId: string, userId: string) {
  const results = await db
    .select()
    .from(claimRequests)
    .where(and(
      eq(claimRequests.businessId, businessId),
      eq(claimRequests.userId, userId),
      sql`${claimRequests.status} IN ('pending_verification', 'pending_review')`,
    ))
    .limit(1);
  return results[0] ?? null;
}

// Create a new claim request with hashed verification code
export async function createClaimRequest(data: {
  businessId: string;
  userId: string;
  verificationCodeHash: string;
  codeExpiresAt: Date;
  contactEmail: string;
}) {
  const results = await db
    .insert(claimRequests)
    .values(data)
    .returning();
  return results[0];
}

// Verify code: find claim by id, check status is pending_verification
export async function getClaimForVerification(claimId: string) {
  const results = await db
    .select()
    .from(claimRequests)
    .where(and(
      eq(claimRequests.id, claimId),
      eq(claimRequests.status, 'pending_verification'),
    ))
    .limit(1);
  return results[0] ?? null;
}

// Update claim status (used by verify action and admin review)
export async function updateClaimStatus(
  claimId: string,
  status: 'pending_review' | 'approved' | 'rejected',
  extras?: { autoMatchReason?: string; reviewNotes?: string }
) {
  const results = await db
    .update(claimRequests)
    .set({
      status,
      ...(status === 'approved' || status === 'rejected' ? { reviewedAt: new Date() } : {}),
      ...(extras?.autoMatchReason ? { autoMatchReason: extras.autoMatchReason } : {}),
      ...(extras?.reviewNotes ? { reviewNotes: extras.reviewNotes } : {}),
      updatedAt: new Date(),
    })
    .where(eq(claimRequests.id, claimId))
    .returning();
  return results[0] ?? null;
}

// After approval: link user to business and set verification tier to 'claimed'
export async function linkUserToBusiness(userId: string, businessId: string) {
  await db
    .update(businesses)
    .set({ verificationTier: 'claimed' })
    .where(eq(businesses.id, businessId));

  await db
    .update(users)
    .set({ businessId, updatedAt: new Date() })
    .where(eq(users.id, userId));
}

// Get all pending review claims (for admin script)
export async function getPendingReviewClaims() {
  const results = await db
    .select({
      claimId: claimRequests.id,
      businessName: businesses.name,
      businessEmail: businesses.email,
      businessPhone: businesses.phone,
      businessWebsite: businesses.website,
      contactEmail: claimRequests.contactEmail,
      userName: users.name,
      userEmail: users.email,
      createdAt: claimRequests.createdAt,
    })
    .from(claimRequests)
    .innerJoin(businesses, eq(claimRequests.businessId, businesses.id))
    .innerJoin(users, eq(claimRequests.userId, users.id))
    .where(eq(claimRequests.status, 'pending_review'));
  return results;
}
