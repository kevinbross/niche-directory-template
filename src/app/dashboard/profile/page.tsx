import { notFound } from 'next/navigation';
import { requireAuth } from '@/lib/auth/dal';
import { getBusinessForDashboard } from '@/db/queries/dashboard';
import ProfileForm from '@/components/dashboard/ProfileForm';

export default async function ProfilePage() {
  const session = await requireAuth();
  const business = await getBusinessForDashboard(session.userId);

  if (!business) {
    notFound();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-text-heading">Edit Profile</h1>

      {/* Read-only business info */}
      <div className="mt-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
        <p className="text-sm font-medium text-text-heading">{business.name}</p>
        <p className="text-sm text-text-muted">{business.address}</p>
      </div>

      {/* Editable form */}
      <div className="mt-6 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <ProfileForm
          initialData={{
            phone: business.phone,
            website: business.website,
            description: business.description,
            serviceAreaMiles: business.serviceAreaMiles,
          }}
        />
      </div>

      {/* Contact note */}
      <p className="mt-4 text-sm text-text-muted">
        Need to update your business name or address? Contact us.
      </p>
    </div>
  );
}
