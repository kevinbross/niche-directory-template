'use client';

import Link from 'next/link';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex items-center justify-center px-4 bg-white text-[#1a2332]">
        <div className="text-center max-w-md">
          <p className="text-6xl font-bold opacity-20 mb-4">500</p>
          <h1 className="text-2xl font-bold mb-3">Something Went Wrong</h1>
          <p className="text-gray-500 mb-8">
            We encountered an unexpected error. Please try again or return to
            the homepage.
          </p>
          <div className="flex items-center justify-center gap-4">
            <button
              onClick={() => reset()}
              className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-semibold hover:bg-gray-50 transition-colors"
            >
              Try Again
            </button>
            <Link
              href="/"
              className="inline-flex rounded-lg bg-[#e87722] px-6 py-3 text-sm font-semibold text-white hover:opacity-90 transition-opacity"
            >
              Back to Homepage
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}
