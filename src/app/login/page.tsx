import { LoginForm } from '@/components/auth/LoginForm';
import { SiteIcon } from '@/components/icons/SiteIcon';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sign In - SITE_NAME',
  description: 'Sign in to your SITE_NAME contractor account.',
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="flex flex-1 items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <SiteIcon className="mx-auto h-10 w-10 text-amber" />
          <h1 className="mt-4 text-2xl font-bold text-text-heading">Sign In</h1>
          <p className="mt-1 text-sm text-text-muted">
            Access your contractor dashboard and manage your listing
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-md">
          <LoginForm callbackUrl={params.callbackUrl} />
        </div>
        <div className="mt-6 rounded-lg border border-amber/20 bg-amber/5 px-4 py-4 text-center">
          <p className="text-sm font-semibold text-text-heading">Claiming your listing?</p>
          <p className="mt-1 text-sm text-text-body">
            If this is your first time, you&apos;ll need to{' '}
            <a href="/signup" className="font-semibold text-amber hover:underline">
              create an account
            </a>{' '}
            first. Use the email associated with your business website or Google
            Business Profile for fastest verification.
          </p>
        </div>
      </div>
    </main>
  );
}
