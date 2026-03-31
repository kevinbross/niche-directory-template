'use server';

import { requireAuth } from '@/lib/auth/dal';
import { profileSchema } from '@/lib/schemas/profile';
import {
  getBusinessForDashboard,
  updateBusinessProfile,
} from '@/db/queries/dashboard';
import { revalidatePath } from 'next/cache';

export type ProfileActionState = {
  success: boolean;
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

export async function updateProfile(
  _prevState: ProfileActionState,
  formData: FormData
): Promise<ProfileActionState> {
  const session = await requireAuth();
  const business = await getBusinessForDashboard(session.userId);
  if (!business) return { success: false, error: 'No business found' };

  const raw = {
    phone: formData.get('phone'),
    website: formData.get('website'),
    description: formData.get('description'),
    serviceAreaMiles: formData.get('serviceAreaMiles'),
  };

  const parsed = profileSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  await updateBusinessProfile(business.id, {
    phone: parsed.data.phone,
    website: parsed.data.website || null,
    description: parsed.data.description,
    serviceAreaMiles: parsed.data.serviceAreaMiles,
  });

  // Revalidate the public listing page so changes appear immediately
  revalidatePath(`/${business.stateSlug}/${business.citySlug}/${business.slug}`);

  return { success: true };
}
