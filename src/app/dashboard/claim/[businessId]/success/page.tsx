import Link from 'next/link';
import { requireAuth } from '@/lib/auth/dal';
import { getBusinessForClaim } from '@/db/queries/claims';
import { notFound } from 'next/navigation';

interface Props {
  params: Promise<{ businessId: string }>;
  searchParams: Promise<{ approved?: string }>;
}

export default async function ClaimSuccessPage({ params, searchParams }: Props) {
  await requireAuth();
  const { businessId } = await params;
  const { approved } = await searchParams;

  const business = await getBusinessForClaim(businessId);
  if (!business) notFound();

  const isApproved = approved === 'true';

  return (
    <main className="mx-auto max-w-lg px-4 py-12">
      <div className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm text-center">
        {isApproved ? (
          <>
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green/10">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-8 w-8 text-green">
                <path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clipRule="evenodd" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-text-heading">Claim Approved!</h2>
            <p className="mt-2 text-sm text-gray-600">
              Your claim for <strong>{business.name}</strong> has been verified and approved.
              Your listing now displays a &quot;Claimed &amp; Verified&quot; badge.
            </p>
            <p className="mt-3 text-sm text-gray-500">
              You&apos;ll be first to know when self-verification launches &mdash; upload proof of insurance, licensing, and certifications to boost your visibility in the directory.
            </p>
            <Link
              href="/dashboard"
              className="mt-6 inline-block rounded-lg bg-amber px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-amber/90 transition-colors"
            >
              Go to Dashboard
            </Link>
          </>
        ) : (
          <>
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber/10">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-8 w-8 text-amber">
                <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zM12.75 6a.75.75 0 00-1.5 0v6c0 .414.336.75.75.75h4.5a.75.75 0 000-1.5h-3.75V6z" clipRule="evenodd" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-text-heading">Claim Under Review</h2>
            <p className="mt-2 text-sm text-gray-600">
              Your claim for <strong>{business.name}</strong> has been submitted and is being reviewed by our team.
              We&apos;ll email you once a decision has been made.
            </p>
            <p className="mt-3 text-sm text-gray-500">
              Once approved, you&apos;ll be able to strengthen your profile further when self-verification launches &mdash; upload proof of insurance, licensing, and certifications.
            </p>
            <Link
              href="/dashboard"
              className="mt-6 inline-block rounded-lg border-2 border-amber px-6 py-3 text-sm font-semibold text-amber hover:bg-amber hover:text-white transition-colors"
            >
              Go to Dashboard
            </Link>
          </>
        )}
      </div>
    </main>
  );
}
