import { notFound } from 'next/navigation';
import { requireAuth } from '@/lib/auth/dal';
import { getBusinessForDashboard } from '@/db/queries/dashboard';
import { getLeadCountByBusiness } from '@/db/queries/leads';

export default async function DashboardPage() {
  const session = await requireAuth();
  const business = await getBusinessForDashboard(session.userId);

  if (!business) {
    notFound();
  }

  const leadCount = await getLeadCountByBusiness(business.id);

  const isClaimed =
    business.verificationTier === 'claimed' ||
    business.verificationTier === 'verified' ||
    business.verificationTier === 'featured';

  const listingUrl = `/${business.stateSlug}/${business.citySlug}/${business.slug}`;

  return (
    <div>
      {/* Heading + badge */}
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold text-text-heading">{business.name}</h1>
        {isClaimed && (
          <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
            <svg
              className="h-3.5 w-3.5"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2.5}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            Claimed &amp; Verified
          </span>
        )}
      </div>

      {/* Stats row */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Listing Views card */}
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-text-muted">Listing Views</p>
          <p className="mt-1 text-3xl font-bold text-text-heading">
            {business.viewCount.toLocaleString()}
          </p>
          <p className="mt-1 text-sm text-text-muted">all time</p>
        </div>

        {/* Lead Requests card */}
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-text-muted">Lead Requests</p>
          <p className="mt-1 text-3xl font-bold text-text-heading">
            {leadCount.toLocaleString()}
          </p>
          <p className="mt-1 text-sm text-text-muted">total</p>
        </div>
      </div>

      {/* View my listing link */}
      <div className="mt-6">
        <a
          href={listingUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-text-heading transition-colors hover:bg-gray-50"
        >
          View my public listing
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"
            />
          </svg>
        </a>
      </div>
    </div>
  );
}
