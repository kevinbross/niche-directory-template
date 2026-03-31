import { z } from 'zod';

export const startClaimSchema = z.object({
  businessId: z.string().uuid('Invalid business ID'),
  contactEmail: z.string().email('Please enter a valid email').optional(),
  // contactEmail is optional — only provided when business has no email on file
});

export type StartClaimFormData = z.infer<typeof startClaimSchema>;

export const verifyClaimCodeSchema = z.object({
  claimId: z.string().uuid('Invalid claim ID'),
  code: z.string().length(6, 'Code must be 6 digits').regex(/^\d{6}$/, 'Code must be 6 digits'),
});

export type VerifyClaimCodeFormData = z.infer<typeof verifyClaimCodeSchema>;
