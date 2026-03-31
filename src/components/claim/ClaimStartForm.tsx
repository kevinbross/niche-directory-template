'use client';

import { useActionState } from 'react';
import { startClaim, type ClaimActionState } from '@/lib/actions/claim';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

interface ClaimStartFormProps {
  businessId: string;
  businessName: string;
  businessEmail: string | null; // null means user must provide email
}

export function ClaimStartForm({ businessId, businessName, businessEmail }: ClaimStartFormProps) {
  const [state, formAction, isPending] = useActionState<ClaimActionState | null, FormData>(startClaim, null);
  const router = useRouter();

  // On success, redirect to verify page with claimId
  useEffect(() => {
    if (state?.success && state.claimId) {
      router.push(`/dashboard/claim/${businessId}/verify?claimId=${state.claimId}`);
    }
  }, [state, businessId, router]);

  const needsEmailInput = !businessEmail;

  return (
    <div>
      <h2 className="text-xl font-bold text-text-heading">Claim {businessName}</h2>
      <p className="mt-2 text-sm text-gray-600">
        {needsEmailInput
          ? 'This business has no email on file. Please enter your business email address. Your claim will be reviewed by our team.'
          : 'We will send a 6-digit verification code to the business email on file. Enter the code to verify your claim.'}
      </p>

      {state?.error && !state.fieldErrors && (
        <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {state.error}
        </div>
      )}

      <form action={formAction} className="mt-6 space-y-4">
        <input type="hidden" name="businessId" value={businessId} />

        {needsEmailInput && (
          <div>
            <label htmlFor="contactEmail" className="block text-sm font-medium text-gray-700">
              Your Business Email
            </label>
            <input
              id="contactEmail"
              name="contactEmail"
              type="email"
              required
              placeholder="you@yourbusiness.com"
              className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-amber focus:outline-none focus:ring-1 focus:ring-amber"
            />
            {state?.fieldErrors?.contactEmail && (
              <p className="mt-1 text-xs text-red-600">{state.fieldErrors.contactEmail[0]}</p>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-lg bg-amber px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-amber/90 disabled:opacity-50 transition-colors"
        >
          {isPending ? 'Sending code...' : 'Send Verification Code'}
        </button>
      </form>
    </div>
  );
}
