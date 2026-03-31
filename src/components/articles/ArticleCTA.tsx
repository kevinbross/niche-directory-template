import Link from 'next/link';

export function ArticleCTA() {
  return (
    <section className="mt-12 rounded-lg border border-amber/20 bg-warm-cream p-6 sm:p-8">
      <h2 className="font-display text-xl font-semibold text-navy sm:text-2xl">
        Find a Trusted Service Professional Near You
      </h2>
      <p className="mt-2 text-text-body">
        Don&apos;t take chances with your service. Search our directory of
        verified professionals &mdash; every listing includes credential details
        so you can make an informed decision.
      </p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-lg bg-amber px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-amber-dark"
        >
          Search Professionals
        </Link>
        <Link
          href="/how-we-verify"
          className="inline-flex items-center justify-center rounded-lg border border-navy/20 px-6 py-3 text-sm font-semibold text-navy transition-colors hover:bg-navy/5"
        >
          How We Verify
        </Link>
      </div>
    </section>
  );
}
