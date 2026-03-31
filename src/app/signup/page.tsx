import { SignupForm } from '@/components/auth/SignupForm';
import { SiteIcon } from '@/components/icons/SiteIcon';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sign Up - SITE_NAME',
  description: 'Create your the directory contractor account to manage your listing.',
};

export default function SignupPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <SiteIcon className="mx-auto h-10 w-10 text-amber" />
          <h1 className="mt-4 text-2xl font-bold text-text-heading">Create your account</h1>
          <p className="mt-1 text-sm text-text-muted">
            Claim and manage your business listing on the directory
          </p>
        </div>
        <div className="mb-4 rounded-lg border border-amber/20 bg-amber/5 px-4 py-3">
          <p className="text-sm text-text-body">
            <strong>Use your business email</strong> &mdash; to verify ownership of your listing,
            sign up with the email address associated with your business website or Google
            Business Profile. This helps us confirm you are the business owner and speeds up
            the verification process.
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-md">
          <SignupForm />
        </div>
      </div>
    </main>
  );
}
