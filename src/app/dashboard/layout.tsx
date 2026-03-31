import Link from 'next/link';
import { requireAuth } from '@/lib/auth/dal';
import { getBusinessForDashboard } from '@/db/queries/dashboard';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // AUTH-04: DAL pattern -- security enforced server-side, not middleware-only
  const session = await requireAuth();
  const business = await getBusinessForDashboard(session.userId);

  // User hasn't claimed a business yet
  if (!business) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
        <div className="max-w-md text-center">
          <h1 className="text-2xl font-bold text-[#1a2332]">No Listing Found</h1>
          <p className="mt-2 text-gray-600">
            Your account is not linked to a business listing yet. Find your
            business on the directory and claim it to access your dashboard.
          </p>
          <Link
            href="/"
            className="mt-6 inline-block rounded-md bg-[#e87722] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#d06a1e]"
          >
            Find Your Listing
          </Link>
        </div>
      </main>
    );
  }

  const listingUrl = `/${business.stateSlug}/${business.citySlug}/${business.slug}`;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        <DashboardSidebar
          listingUrl={listingUrl}
          businessName={business.name}
        />
        <main className="flex-1 pb-20 md:ml-60 md:pb-0">
          <div className="mx-auto max-w-4xl px-4 py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
