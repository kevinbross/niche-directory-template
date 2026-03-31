'use client';

import { useActionState } from 'react';
import {
  updateProfile,
  type ProfileActionState,
} from '@/lib/actions/profile';

interface ProfileFormProps {
  initialData: {
    phone: string;
    website: string | null;
    description: string;
    serviceAreaMiles: number | null;
  };
}

const initialState: ProfileActionState = { success: false };

export default function ProfileForm({ initialData }: ProfileFormProps) {
  const [state, formAction, isPending] = useActionState<
    ProfileActionState,
    FormData
  >(updateProfile, initialState);

  function inputClassName(fieldName: string): string {
    const base =
      'w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-1';
    const error =
      state?.fieldErrors?.[fieldName]?.[0];
    if (error) {
      return `${base} border-red-400 focus:border-red-400 focus:ring-red-400`;
    }
    return `${base} border-gray-300 focus:border-brand-amber focus:ring-brand-amber`;
  }

  return (
    <div>
      {/* Success banner */}
      {state?.success && (
        <div className="mb-6 rounded-md border border-green-200 bg-green-50 p-4">
          <p className="text-sm font-medium text-green-700">
            Profile updated successfully
          </p>
        </div>
      )}

      {/* General error */}
      {state?.error && (
        <div className="mb-6 rounded-md border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-700">{state.error}</p>
        </div>
      )}

      <form action={formAction} className="space-y-5">
        {/* Phone */}
        <div>
          <label
            htmlFor="profile-phone"
            className="block text-sm font-medium text-text-heading"
          >
            Phone <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="phone"
            id="profile-phone"
            defaultValue={initialData.phone}
            className={inputClassName('phone')}
          />
          {state?.fieldErrors?.phone?.[0] && (
            <p className="mt-1 text-xs text-red-600">
              {state.fieldErrors.phone[0]}
            </p>
          )}
        </div>

        {/* Website */}
        <div>
          <label
            htmlFor="profile-website"
            className="block text-sm font-medium text-text-heading"
          >
            Website <span className="text-gray-400">(optional)</span>
          </label>
          <input
            type="url"
            name="website"
            id="profile-website"
            defaultValue={initialData.website ?? ''}
            placeholder="https://www.example.com"
            className={inputClassName('website')}
          />
          {state?.fieldErrors?.website?.[0] && (
            <p className="mt-1 text-xs text-red-600">
              {state.fieldErrors.website[0]}
            </p>
          )}
        </div>

        {/* Description */}
        <div>
          <label
            htmlFor="profile-description"
            className="block text-sm font-medium text-text-heading"
          >
            Description <span className="text-red-500">*</span>
          </label>
          <textarea
            name="description"
            id="profile-description"
            rows={4}
            defaultValue={initialData.description}
            className={inputClassName('description')}
          />
          {state?.fieldErrors?.description?.[0] && (
            <p className="mt-1 text-xs text-red-600">
              {state.fieldErrors.description[0]}
            </p>
          )}
        </div>

        {/* Service Area */}
        <div>
          <label
            htmlFor="profile-service-area"
            className="block text-sm font-medium text-text-heading"
          >
            Service Area
          </label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              name="serviceAreaMiles"
              id="profile-service-area"
              min={5}
              max={200}
              defaultValue={initialData.serviceAreaMiles ?? 25}
              className={inputClassName('serviceAreaMiles')}
            />
            <span className="text-sm text-text-muted">miles</span>
          </div>
          {state?.fieldErrors?.serviceAreaMiles?.[0] && (
            <p className="mt-1 text-xs text-red-600">
              {state.fieldErrors.serviceAreaMiles[0]}
            </p>
          )}
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isPending}
          className="rounded-md bg-[#e87722] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#d06a1e] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}
