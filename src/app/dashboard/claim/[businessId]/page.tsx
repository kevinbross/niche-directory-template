import { notFound, redirect } from 'next/navigation';
import { requireAuth } from '@/lib/auth/dal';
import { getBusinessForClaim, getApprovedClaimForBusiness, getPendingClaimForUser } from '@/db/queries/claims';
import { ClaimStartForm } from '@/components/claim/ClaimStartForm';

interface Props {
  params: Promise<{ businessId: string }>;
}

export default async function ClaimStartPage({ params }: Props) {
  const session = await requireAuth();
  const { businessId } = await params;

  const business = await getBusinessForClaim(businessId);
  if (!business) notFound();

  // Already claimed?
  const approved = await getApprovedClaimForBusiness(businessId);
  if (approved) {
    redirect('/dashboard'); // Business already claimed
  }

  // User already has a pending claim?
  const pending = await getPendingClaimForUser(businessId, session.userId);
  if (pending) {
    redirect(`/dashboard/claim/${businessId}/verify?claimId=${pending.id}`);
  }

  return (
    <main className="mx-auto max-w-lg px-4 py-12">
      <div className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        <ClaimStartForm
          businessId={business.id}
          businessName={business.name}
          businessEmail={business.email}
        />
      </div>
    </main>
  );
}
