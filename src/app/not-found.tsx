import Link from 'next/link';
import { SiteIcon } from '@/components/icons/SiteIcon';

export default function NotFound() {
  return (
    <main className="flex-1 flex items-center justify-center px-4 py-24">
      <div className="text-center max-w-md">
        {/* Cold/dark directory illustration */}
        <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-gray-100">
          <SiteIcon className="h-12 w-12 text-gray-300" />
        </div>
        <h1 className="text-2xl font-bold text-text-heading mb-3">
          This Directory Is Empty
        </h1>
        <p className="text-base text-text-muted mb-8">
          The page you&apos;re looking for doesn&apos;t exist &mdash; but we can
          help you find what you&apos;re looking for.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-amber to-amber-dark px-6 py-3 text-base font-semibold text-white shadow-md hover:shadow-lg transition-shadow"
          >
            Back to Homepage
          </Link>
          <Link
            href="/search"
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-6 py-3 text-base font-semibold text-navy hover:border-amber transition-colors"
          >
            Search for a Pro
          </Link>
        </div>
      </div>
    </main>
  );
}
