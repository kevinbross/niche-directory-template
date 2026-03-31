import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { SearchBar } from '@/components/search/SearchBar';
import { RadiusSelect } from '@/components/search/RadiusSelect';
import { BusinessCard } from '@/components/directory/BusinessCard';
import { Breadcrumbs } from '@/components/directory/Breadcrumbs';
import { HeroPattern } from '@/components/ui/HeroPattern';
import {
  lookupZipCode,
  findCityByName,
  searchByProximityWithServices,
} from '@/db/queries/search';
import { SITE_NAME } from '@/lib/config';

export const metadata: Metadata = {
  title: `Search Results | ${SITE_NAME}`,
  robots: { index: false, follow: false },
};

interface Props {
  searchParams: Promise<{ zip?: string; q?: string; radius?: string; service?: string }>;
}

function formatServiceName(slug: string): string {
  return slug.charAt(0).toUpperCase() + slug.slice(1);
}

export default async function SearchPage({ searchParams }: Props) {
  const params = await searchParams;
  const { zip, q, service } = params;
  const radius = [25, 50, 100].includes(Number(params.radius)) ? Number(params.radius) : 25;

  // Service category browse -- prompt for zip code
  if (service && !zip && !q) {
    const serviceName = formatServiceName(service);
    return (
      <main>
        <HeroBanner title={`Find ${serviceName} Professionals`} />
        <div className="mx-auto max-w-6xl px-4 py-12">
          <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: serviceName }]} />
          <div className="rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
            <h2 className="text-xl font-bold text-text-heading">
              Enter your zip code to find {serviceName.toLowerCase()} pros near you
            </h2>
            <p className="mt-2 text-text-muted">
              We&apos;ll show you verified {serviceName.toLowerCase()} professionals sorted by distance.
            </p>
            <SearchBar serviceSlug={service} placeholder="Enter your zip code..." />
          </div>
        </div>
      </main>
    );
  }

  // City name search -- redirect to city page if found
  if (q && !zip) {
    const city = await findCityByName(q);
    if (city) {
      redirect('/' + city.stateSlug + '/' + city.citySlug);
    }

    return (
      <main>
        <HeroBanner title="Search Results" />
        <div className="mx-auto max-w-6xl px-4 py-12">
          <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Search Results' }]} />
          <div className="rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
            <h2 className="text-xl font-bold text-text-heading">No city found</h2>
            <p className="mt-2 text-text-muted">
              No city found matching &ldquo;{q}&rdquo;. Try a zip code or different city name.
            </p>
            <SearchBar />
          </div>
        </div>
      </main>
    );
  }

  // Zip code search
  if (zip) {
    const zipData = await lookupZipCode(zip);

    if (!zipData) {
      return (
        <main>
          <HeroBanner title="Search Results" />
          <div className="mx-auto max-w-6xl px-4 py-12">
            <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Search Results' }]} />
            <div className="rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
              <h2 className="text-xl font-bold text-text-heading">Zip code not found</h2>
              <p className="mt-2 text-text-muted">
                We couldn&apos;t find zip code {zip}. Try a different zip code or enter a city name.
              </p>
              <SearchBar />
            </div>
          </div>
        </main>
      );
    }

    let results = await searchByProximityWithServices(
      zipData.longitude,
      zipData.latitude,
      radius
    );

    // Filter by service category if specified
    if (service) {
      results = results.filter((biz) =>
        biz.services.some((s) => s.category.toLowerCase() === service.toLowerCase())
      );
    }

    // Auto-expand to 50 miles when no results within chosen radius
    let expanded = false;
    let effectiveRadius = radius;
    if (results.length === 0 && radius < 50) {
      results = await searchByProximityWithServices(
        zipData.longitude,
        zipData.latitude,
        50
      );
      if (service) {
        results = results.filter((biz) =>
          biz.services.some((s) => s.category.toLowerCase() === service.toLowerCase())
        );
      }
      expanded = true;
      effectiveRadius = 50;
    }

    const serviceName = service ? formatServiceName(service) : null;
    const heroTitle = serviceName
      ? `${serviceName} Professionals near ${zip}`
      : `Service & Service Professionals near ${zip}`;

    return (
      <main>
        <HeroBanner
          title={heroTitle}
          subtitle={`${zipData.city}, ${zipData.stateAbbreviation}`}
        />
        <div className="mx-auto max-w-6xl px-4 py-12">
          <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Search Results' }]} />

          {results.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
              <h2 className="text-xl font-bold text-text-heading">No professionals found</h2>
              <p className="mt-2 text-text-muted">
                No service professionals found within 50 miles of {zip}. Try a different zip code or city.
              </p>
              <SearchBar />
            </div>
          ) : (
            <>
              {expanded && (
                <div className="mb-4 rounded-lg bg-amber/10 border border-amber/20 px-4 py-3 text-sm text-text-body">
                  No results within {radius} miles. Showing results within 50 miles.
                </div>
              )}
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <p className="text-sm text-text-muted">
                  {results.length} professional{results.length !== 1 ? 's' : ''} within {effectiveRadius} miles of {zip}
                </p>
                <RadiusSelect currentRadius={radius} />
              </div>
              <div className="space-y-6">
                {results.map((biz) => (
                  <div key={biz.id}>
                    <div className="mb-1 text-xs font-medium text-text-muted">
                      {biz.distanceMiles.toFixed(1)} miles away
                    </div>
                    <BusinessCard business={biz} />
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </main>
    );
  }

  // No params -- show search prompt
  return (
    <main>
      <HeroBanner title="Find a Professional Near You" />
      <div className="mx-auto max-w-6xl px-4 py-12">
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Search' }]} />
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <h2 className="text-xl font-bold text-text-heading">
            Search for service professionals
          </h2>
          <p className="mt-2 text-text-muted">
            Enter your zip code for proximity-sorted results, or a city name to browse local listings.
          </p>
          <SearchBar />
        </div>
      </div>
    </main>
  );
}

// ── Hero Banner ─────────────────────────────────────────────────────────────

function HeroBanner({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <section className="relative bg-gradient-to-br from-navy-dark via-navy to-navy-light py-12 sm:py-16">
      <HeroPattern />
      <div className="relative z-10 mx-auto max-w-6xl px-4 text-center">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-2 text-lg text-white/70">{subtitle}</p>
        )}
      </div>
    </section>
  );
}
