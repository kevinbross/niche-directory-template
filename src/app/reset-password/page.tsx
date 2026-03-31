import { ResetPasswordForm } from '@/components/auth/ResetPasswordForm';
import { SiteIcon } from '@/components/icons/SiteIcon';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Reset Password - SITE_NAME',
  description: 'Set a new password for your SITE_NAME account.',
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const params = await searchParams;

  // If no token in URL, show error
  if (!params.token) {
    return (
      <main className="flex flex-1 items-center justify-center bg-gray-50 px-4 py-12">
        <div className="w-full max-w-md text-center">
          <SiteIcon className="mx-auto h-10 w-10 text-amber" />
          <h1 className="mt-4 text-2xl font-bold text-text-heading">Invalid reset link</h1>
          <p className="mt-2 text-sm text-text-muted">
            This password reset link is invalid. Please request a new one.
          </p>
          <Link href="/forgot-password" className="mt-4 inline-block text-sm text-brand-amber hover:underline">
            Request new reset link
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="flex flex-1 items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <SiteIcon className="mx-auto h-10 w-10 text-amber" />
          <h1 className="mt-4 text-2xl font-bold text-text-heading">Set new password</h1>
          <p className="mt-1 text-sm text-text-muted">Enter your new password below</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-md">
          <ResetPasswordForm token={params.token} />
        </div>
      </div>
    </main>
  );
}
