'use server';

import { requireAuth } from '@/lib/auth/dal';
import { startClaimSchema, verifyClaimCodeSchema } from '@/lib/schemas/claim';
import {
  getBusinessForClaim,
  getApprovedClaimForBusiness,
  getPendingClaimForUser,
  createClaimRequest,
  getClaimForVerification,
  updateClaimStatus,
  linkUserToBusiness,
} from '@/db/queries/claims';
import { getUserByEmail } from '@/db/queries/auth';
import {
  sendClaimVerificationEmail,
  sendClaimAdminNotification,
  sendClaimStatusEmail,
} from '@/lib/email/claimNotification';
import crypto from 'crypto';

export type ClaimActionState = {
  success: boolean;
  error?: string;
  claimId?: string;
  approved?: boolean;
  fieldErrors?: Record<string, string[]>;
};

// Generate a 6-digit numeric code using crypto.randomInt for uniform distribution
function generateVerificationCode(): string {
  return String(crypto.randomInt(100000, 999999));
}

// SHA-256 hash for storing verification code (same pattern as password reset tokens)
function hashCode(code: string): string {
  return crypto.createHash('sha256').update(code).digest('hex');
}

// Extract domain from URL (e.g., "https://www.acmeservices.com/about" -> "acmeservices.com")
function extractDomain(url: string): string | null {
  try {
    const hostname = new URL(url.startsWith('http') ? url : `https://${url}`).hostname;
    return hostname.replace(/^www\./, '');
  } catch {
    return null;
  }
}

// Auto-approve check (CLAM-03, CLAM-04):
// Auto-approve if email domain matches business website URL domain
// OR if contact email matches business email on file exactly
// TODO: Add phone match when phone verification is implemented in a future release
function checkAutoApprove(
  contactEmail: string,
  _userEmail: string,
  business: { email: string | null; phone: string; website: string | null }
): { autoApproved: boolean; reason: string | null } {
  // Check 1: Does the contact email domain match the business website domain?
  if (business.website) {
    const websiteDomain = extractDomain(business.website);
    const emailDomain = contactEmail.split('@')[1]?.toLowerCase();
    if (websiteDomain && emailDomain && websiteDomain === emailDomain) {
      return { autoApproved: true, reason: 'email_domain' };
    }
  }

  // Check 2: Does the contact email match the business email on file exactly?
  if (business.email && contactEmail.toLowerCase() === business.email.toLowerCase()) {
    return { autoApproved: true, reason: 'email_match' };
  }

  return { autoApproved: false, reason: null };
}

// -- startClaim --
// Step 1 of claim flow: Validates business, checks constraints, sends verification code
export async function startClaim(
  _prevState: ClaimActionState | null,
  formData: FormData
): Promise<ClaimActionState> {
  const session = await requireAuth();

  const raw = {
    businessId: formData.get('businessId') as string,
    contactEmail: (formData.get('contactEmail') as string) || undefined,
  };

  const result = startClaimSchema.safeParse(raw);
  if (!result.success) {
    return {
      success: false,
      error: 'Please fix the errors below.',
      fieldErrors: result.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  try {
    const business = await getBusinessForClaim(result.data.businessId);
    if (!business) {
      return { success: false, error: 'Business not found.' };
    }

    // CLAM-08: Check if business already has an approved claim
    const existingClaim = await getApprovedClaimForBusiness(business.id);
    if (existingClaim) {
      return { success: false, error: 'This business has already been claimed.' };
    }

    // Check if user already has a pending claim for this business
    const pendingClaim = await getPendingClaimForUser(business.id, session.userId);
    if (pendingClaim) {
      return {
        success: false,
        error: 'You already have a pending claim for this business. Check your email for the verification code.',
        claimId: pendingClaim.id,
      };
    }

    // Determine which email to send the code to
    const contactEmail = business.email || result.data.contactEmail;
    if (!contactEmail) {
      return {
        success: false,
        error: 'This business has no email on file. Please provide your business email address.',
        fieldErrors: { contactEmail: ['Business email is required when no email is on file'] },
      };
    }

    // Generate 6-digit code, hash it, store with 1-hour expiry
    const code = generateVerificationCode();
    const codeHash = hashCode(code);
    const codeExpiresAt = new Date(Date.now() + 60 * 60 * 1000);

    const claim = await createClaimRequest({
      businessId: business.id,
      userId: session.userId,
      verificationCodeHash: codeHash,
      codeExpiresAt,
      contactEmail,
    });

    // Send verification code email
    await sendClaimVerificationEmail({
      to: contactEmail,
      businessName: business.name,
      code,
    });

    return { success: true, claimId: claim.id };
  } catch (error) {
    console.error('startClaim error:', error);
    return { success: false, error: 'Something went wrong. Please try again.' };
  }
}

// -- verifyClaimCode --
// Step 2: Verify the 6-digit code and either auto-approve or route to manual review
export async function verifyClaimCode(
  _prevState: ClaimActionState | null,
  formData: FormData
): Promise<ClaimActionState> {
  const session = await requireAuth();

  const raw = {
    claimId: formData.get('claimId') as string,
    code: formData.get('code') as string,
  };

  const result = verifyClaimCodeSchema.safeParse(raw);
  if (!result.success) {
    return {
      success: false,
      error: 'Please enter a valid 6-digit code.',
      fieldErrors: result.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  try {
    const claim = await getClaimForVerification(result.data.claimId);
    if (!claim) {
      return { success: false, error: 'Claim not found or already processed.' };
    }

    // Verify the user owns this claim
    if (claim.userId !== session.userId) {
      return { success: false, error: 'Unauthorized.' };
    }

    // Check code expiry
    if (new Date() > claim.codeExpiresAt) {
      return { success: false, error: 'Verification code has expired. Please start a new claim.' };
    }

    // Verify code hash
    const codeHash = hashCode(result.data.code);
    if (codeHash !== claim.verificationCodeHash) {
      return { success: false, error: 'Invalid verification code. Please try again.' };
    }

    // Code is valid! Now check auto-approve criteria (CLAM-03, CLAM-04)
    const business = await getBusinessForClaim(claim.businessId);
    if (!business) {
      return { success: false, error: 'Business not found.' };
    }

    const { autoApproved, reason } = checkAutoApprove(
      claim.contactEmail,
      session.email,
      business
    );

    // Get user data for admin notification
    const user = await getUserByEmail(session.email);

    if (autoApproved) {
      // Auto-approve: update claim status and link user to business
      await updateClaimStatus(claim.id, 'approved', { autoMatchReason: reason! });
      await linkUserToBusiness(session.userId, claim.businessId);

      // Send admin notification (informational)
      await sendClaimAdminNotification({
        businessName: business.name,
        businessEmail: business.email,
        businessPhone: business.phone,
        contactEmail: claim.contactEmail,
        claimantEmail: session.email,
        claimantName: user?.name ?? null,
        autoApproved: true,
        autoMatchReason: reason,
      });

      // Send approval email to contractor
      await sendClaimStatusEmail({
        to: session.email,
        businessName: business.name,
        status: 'approved',
      });

      return { success: true, approved: true };
    } else {
      // No auto-match: route to manual review (CLAM-04)
      await updateClaimStatus(claim.id, 'pending_review');

      // Send admin notification (action needed)
      await sendClaimAdminNotification({
        businessName: business.name,
        businessEmail: business.email,
        businessPhone: business.phone,
        contactEmail: claim.contactEmail,
        claimantEmail: session.email,
        claimantName: user?.name ?? null,
        autoApproved: false,
        autoMatchReason: null,
      });

      return { success: true, approved: false };
    }
  } catch (error) {
    console.error('verifyClaimCode error:', error);
    return { success: false, error: 'Something went wrong. Please try again.' };
  }
}
