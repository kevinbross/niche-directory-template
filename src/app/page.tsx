import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { Heart, ShieldCheck, Search } from 'lucide-react';
import { SearchBar } from '@/components/search/SearchBar';
import { TrustBar } from '@/components/directory/TrustBar';
import { ServiceCategoryCard } from '@/components/directory/ServiceCategoryCard';
import { getServiceCategoriesWithCounts, getHomepageStats } from '@/db/queries/homepage';
import { getStates } from '@/db/queries/locations';
import { buildCanonicalUrl, defaultOpenGraph } from '@/lib/seo';
import { ALLOW_INDEXING, SITE_NAME, SITE_DESCRIPTION, SERVICE_TYPE } from '@/lib/config';

export async function generateMetadata(): Promise<Metadata> {
  const title = `${SITE_NAME} - Find Trusted ${SERVICE_TYPE} Professionals`;
  const description = SITE_DESCRIPTION;

  return {
    title,
    description,
    alternates: {
      canonical: buildCanonicalUrl(),
    },
    openGraph: {
      ...defaultOpenGraph,
      title,
      description,
      url: buildCanonicalUrl(),
    },
    ...(!ALLOW_INDEXING && { robots: { index: false, follow: false } }),
  };
}

// TODO: Map your category slugs to icon images in public/images/icons/
const categoryIcons: Record<string, string> = {
  // 'category-one': '/images/icons/category-one.png',
  // 'category-two': '/images/icons/category-two.png',
};

export default async function HomePage() {
  const [categories, states, stats] = await Promise.all([
    getServiceCategoriesWithCounts(),
    getStates(),
    getHomepageStats(),
  ]);

  return (
    <main>
      {/* Hero */}
      <section className="relative min-h-[520px] overflow-hidden lg:min-h-[560px]">
        {/* Background: navy gradient fallback */}
        {/* TODO: Add a hero background image at public/images/hero-bg.jpg */}
        <div className="absolute inset-0 bg-gradient-to-br from-navy-dark via-navy to-navy-light" />
        <div className="relative z-10 mx-auto flex max-w-6xl items-center px-4 py-20 sm:py-24 lg:py-28">
          <div className="max-w-xl">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white drop-shadow-lg">
              Find Trusted {SERVICE_TYPE} Professionals Near You
            </h1>
            <p className="mt-4 max-w-lg text-lg text-white/80">
              {SITE_DESCRIPTION}
            </p>
            {/* Search bar (functional -- navigates to /search or city page) */}
            <SearchBar />
          </div>
        </div>
      </section>

      {/* Trust Bar */}
      <TrustBar />

      {/* Stats Bar */}
      <section className="border-y border-gray-200 bg-white py-10">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-4 sm:grid-cols-4">
          {[
            { value: stats.totalBusinesses.toLocaleString() + '+', label: 'Verified Professionals' },
            { value: stats.citiesCovered.toLocaleString(), label: 'Cities Covered' },
            { value: stats.certifiedContractors.toLocaleString() + '+', label: 'Certified Contractors' },
            { value: stats.statesCovered + ' States', label: stats.statesCovered >= 50 ? '+ DC' : 'and Growing' },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="text-3xl font-semibold text-navy sm:text-4xl" style={{ fontFamily: 'var(--font-fraunces), serif' }}>{stat.value}</p>
              <p className="mt-1 text-sm text-text-muted">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Value Proposition */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-2xl font-semibold text-text-heading sm:text-3xl">
            Why {SITE_NAME}?
          </h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-3">
            {/* Card 1 */}
            <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-amber-50 to-white">
                <ShieldCheck className="h-8 w-8 text-amber" />
              </div>
              <h3 className="mt-5 text-xl font-semibold text-text-heading">We Verify What Others Don&apos;t</h3>
              <p className="mt-2 text-base leading-relaxed text-text-body">
                Every contractor&apos;s certification, license status, and business history &mdash; checked and displayed. Not just star ratings.
              </p>
            </div>
            {/* Card 2 */}
            <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-amber-50 to-white">
                <Search className="h-8 w-8 text-amber" />
              </div>
              <h3 className="mt-5 text-xl font-semibold text-text-heading">Every Pro, One Search</h3>
              <p className="mt-2 text-base leading-relaxed text-text-body">
                Search by zip code and instantly see who serves your area. Filter by service type, certification, and distance.
              </p>
            </div>
            {/* Card 3 */}
            <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-amber-50 to-white">
                <Heart className="h-8 w-8 text-amber" />
              </div>
              <h3 className="mt-5 text-xl font-semibold text-text-heading">Built for Consumers, Not Lead Factories</h3>
              <p className="mt-2 text-base leading-relaxed text-text-body">
                We{' '}
                <Link href="/about" className="text-amber hover:underline">
                  built the directory we wished existed
                </Link>
                {' '}&mdash; one where credentials are verified before you see them.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Service Category Grid */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-2xl sm:text-3xl font-semibold text-text-heading">
            Browse by Service
          </h2>
          <div className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
            {categories.map((cat) => {
              const iconSrc = categoryIcons[cat.category];
              return (
                <ServiceCategoryCard
                  key={cat.category}
                  name={cat.category}
                  slug={cat.category.toLowerCase()}
                  icon={
                    iconSrc ? (
                      <Image
                        src={iconSrc}
                        alt={cat.category}
                        width={48}
                        height={48}
                        className="h-12 w-12"
                      />
                    ) : null
                  }
                  businessCount={cat.businessCount}
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* Browse by State */}
      <section id="browse-by-state" className="bg-gray-warm py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-2xl sm:text-3xl font-semibold text-text-heading">
            Browse by State
          </h2>
          <div className="mt-8 columns-2 gap-4 sm:columns-3 lg:columns-4 xl:columns-5">
            {states.map((state) => (
              <Link
                key={state.id}
                href={`/${state.slug}`}
                className="block py-1 text-base font-semibold text-text-body hover:text-amber"
              >
                {state.name}{' '}
                <span className={`ml-1.5 inline-flex items-center rounded-full px-2 py-0.5 text-xs font-bold ${
                  state.businessCount >= 100
                    ? 'bg-amber/10 text-amber'
                    : state.businessCount >= 50
                    ? 'bg-navy/10 text-navy'
                    : 'bg-gray-100 text-gray-500'
                }`}>
                  {state.businessCount}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Founder Story */}
      {/* TODO: Replace with your own story */}
      <section className="bg-navy-dark py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h2 className="text-2xl font-bold text-white">
            Why We Built {SITE_NAME}
          </h2>
          <div className="mx-auto mt-6 max-w-2xl border-l-4 border-amber/40 pl-6 text-left">
            <p className="text-lg leading-relaxed text-white/80">
              Finding a trustworthy {SERVICE_TYPE} professional shouldn&apos;t require
              becoming a detective. We built this directory because consumers
              deserve transparent, verified information about the professionals
              they hire.
            </p>
            <p className="mt-6 font-semibold text-white">
              &mdash; The {SITE_NAME} Team
            </p>
          </div>
          <Link
            href="/about"
            className="mt-8 inline-block text-sm text-amber hover:underline"
          >
            Learn more about our mission &rarr;
          </Link>
        </div>
      </section>
    </main>
  );
}
