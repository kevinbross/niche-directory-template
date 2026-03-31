'use client';

import Link from 'next/link';

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex-1 flex items-center justify-center px-4 py-24">
      <div className="text-center max-w-md">
        <p className="text-6xl font-bold text-navy/20 mb-4">500</p>
        <h1 className="text-2xl font-bold text-text-heading mb-3">
          Something Went Wrong
        </h1>
        <p className="text-text-muted mb-8">
          We encountered an unexpected error. Please try again or return to the
          homepage.
        </p>
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={() => reset()}
            className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-semibold text-text-heading hover:bg-gray-50 transition-colors"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-amber to-[#d06a1e] px-6 py-3 text-sm font-semibold text-white shadow-md hover:shadow-lg transition-shadow"
          >
            Back to Homepage
          </Link>
        </div>
      </div>
    </main>
  );
}
