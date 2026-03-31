'use client';

import { useActionState } from 'react';
import { verifyClaimCode, type ClaimActionState } from '@/lib/actions/claim';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

interface VerifyCodeFormProps {
  claimId: string;
  businessId: string;
  businessName: string;
}

export function VerifyCodeForm({ claimId, businessId, businessName }: VerifyCodeFormProps) {
  const [state, formAction, isPending] = useActionState<ClaimActionState | null, FormData>(verifyClaimCode, null);
  const router = useRouter();

  useEffect(() => {
    if (state?.success) {
      router.push(`/dashboard/claim/${businessId}/success?approved=${state.approved ? 'true' : 'false'}`);
    }
  }, [state, businessId, router]);

  return (
    <div>
      <h2 className="text-xl font-bold text-text-heading">Enter Verification Code</h2>
      <p className="mt-2 text-sm text-gray-600">
        We sent a 6-digit code to verify your claim for <strong>{businessName}</strong>.
        Check your email and enter the code below.
      </p>

      {state?.error && (
        <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {state.error}
        </div>
      )}

      <form action={formAction} className="mt-6 space-y-4">
        <input type="hidden" name="claimId" value={claimId} />

        <div>
          <label htmlFor="code" className="block text-sm font-medium text-gray-700">
            Verification Code
          </label>
          <input
            id="code"
            name="code"
            type="text"
            inputMode="numeric"
            pattern="[0-9]{6}"
            maxLength={6}
            required
            placeholder="000000"
            autoComplete="one-time-code"
            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-center text-2xl font-bold tracking-widest shadow-sm focus:border-amber focus:outline-none focus:ring-1 focus:ring-amber"
          />
          {state?.fieldErrors?.code && (
            <p className="mt-1 text-xs text-red-600">{state.fieldErrors.code[0]}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-lg bg-amber px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-amber/90 disabled:opacity-50 transition-colors"
        >
          {isPending ? 'Verifying...' : 'Verify Code'}
        </button>

        <p className="text-center text-xs text-gray-500">
          Code expires in 1 hour. Did not receive a code? Check your spam folder.
        </p>
      </form>
    </div>
  );
}
