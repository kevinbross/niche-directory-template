import { ForgotPasswordForm } from '@/components/auth/ForgotPasswordForm';
import { SiteIcon } from '@/components/icons/SiteIcon';
import type { Metadata } from 'next';
import { SITE_NAME } from '@/lib/config';

export const metadata: Metadata = {
  title: `Forgot Password - ${SITE_NAME}`,
  description: 'Reset your the directory contractor account password.',
};

export default function ForgotPasswordPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <SiteIcon className="mx-auto h-10 w-10 text-amber" />
          <h1 className="mt-4 text-2xl font-bold text-text-heading">Forgot your password?</h1>
          <p className="mt-1 text-sm text-text-muted">Enter your email and we will send you a reset link</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-md">
          <ForgotPasswordForm />
        </div>
      </div>
    </main>
  );
}
