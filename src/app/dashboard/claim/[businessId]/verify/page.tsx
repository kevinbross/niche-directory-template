import { notFound } from 'next/navigation';
import { requireAuth } from '@/lib/auth/dal';
import { getBusinessForClaim, getClaimForVerification } from '@/db/queries/claims';
import { VerifyCodeForm } from '@/components/claim/VerifyCodeForm';

interface Props {
  params: Promise<{ businessId: string }>;
  searchParams: Promise<{ claimId?: string }>;
}

export default async function ClaimVerifyPage({ params, searchParams }: Props) {
  await requireAuth();
  const { businessId } = await params;
  const { claimId } = await searchParams;

  if (!claimId) notFound();

  const business = await getBusinessForClaim(businessId);
  if (!business) notFound();

  // Verify the claim exists and is still pending_verification
  const claim = await getClaimForVerification(claimId);
  if (!claim) notFound();

  return (
    <main className="mx-auto max-w-lg px-4 py-12">
      <div className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        <VerifyCodeForm
          claimId={claimId}
          businessId={businessId}
          businessName={business.name}
        />
      </div>
    </main>
  );
}
