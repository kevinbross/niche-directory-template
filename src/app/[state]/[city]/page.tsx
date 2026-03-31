import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCityBySlug, getNearbyCities } from '@/db/queries/locations';
import { getBusinessesByCity } from '@/db/queries/businesses';
import { getServices } from '@/db/queries/services';
import { getTopServicesForCity } from '@/db/queries/content';
import { generateCityDescription } from '@/lib/content';
import { BusinessCard } from '@/components/directory/BusinessCard';
import { Pagination } from '@/components/directory/Pagination';
import { Breadcrumbs } from '@/components/directory/Breadcrumbs';
import { NearbyCities } from '@/components/directory/NearbyCities';
import { FilterSidebar } from '@/components/directory/FilterSidebar';
import { HeroPattern } from '@/components/ui/HeroPattern';
import { EmptyState } from '@/components/ui/EmptyState';
import { buildCanonicalUrl, defaultOpenGraph } from '@/lib/seo';
import { ALLOW_INDEXING, SITE_NAME, SERVICE_TYPE } from '@/lib/config';

interface Props {
  params: Promise<{ state: string; city: string }>;
  searchParams: Promise<{
    page?: string;
    service?: string;
    cert?: string;
  }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { state, city } = await params;
  const [cityData, topServices] = await Promise.all([
    getCityBySlug(state, city),
    getTopServicesForCity(city, state),
  ]);
  if (!cityData) return {};

  const topServiceNames = topServices.map((s) => s.serviceName);
  const title = `Verified ${SERVICE_TYPE} Pros in ${cityData.name}, ${cityData.state.abbreviation} | ${SITE_NAME}`;
  const description = `Find verified ${SERVICE_TYPE} professionals in ${cityData.name}, ${cityData.state.abbreviation}.${topServiceNames.length > 0 ? ` Services: ${topServiceNames.join(', ')}.` : ''} Credentials verified. Free quotes.`;

  return {
    title,
    description,
    alternates: {
      canonical: buildCanonicalUrl(state, city),
    },
    openGraph: {
      ...defaultOpenGraph,
      title,
      description,
      url: buildCanonicalUrl(state, city),
    },
    ...(!ALLOW_INDEXING && { robots: { index: false, follow: false } }),
  };
}

export default async function CityPage({ params, searchParams }: Props) {
  const { state, city } = await params;
  const { page: pageParam, service: serviceParam, cert: certParam } =
    await searchParams;

  const page = pageParam ? Math.max(1, parseInt(pageParam, 10) || 1) : 1;
  const selectedServices =
    serviceParam?.split(',').filter(Boolean) ?? [];
  const selectedCertifications =
    certParam?.split(',').filter(Boolean) ?? [];

  // Fetch city data, service taxonomy, and top services in parallel
  const [cityData, services, topServicesForCity] = await Promise.all([
    getCityBySlug(state, city),
    getServices(),
    getTopServicesForCity(city, state),
  ]);

  if (!cityData) notFound();

  // Fetch businesses (with filters) and nearby cities
  const [{ businesses, total, totalPages }, nearbyCities] = await Promise.all([
    getBusinessesByCity(city, state, {
      page,
      limit: 20,
      services: selectedServices,
      certifications: selectedCertifications,
    }),
    cityData.latitude && cityData.longitude
      ? getNearbyCities(cityData.id, cityData.latitude, cityData.longitude, 8)
      : Promise.resolve([]),
  ]);

  // Build extra params for pagination to preserve filters
  const extraParams: Record<string, string> = {};
  if (serviceParam) extraParams.service = serviceParam;
  if (certParam) extraParams.cert = certParam;

  const cityDescription = generateCityDescription({
    cityName: cityData.name,
    stateAbbreviation: cityData.state.abbreviation,
    stateName: cityData.state.name,
    totalPros: total,
    topServices: topServicesForCity.map((s) => s.serviceName),
  });

  const hasActiveFilters =
    selectedServices.length > 0 || selectedCertifications.length > 0;

  return (
    <main>
      <div className="mx-auto max-w-6xl px-4 pt-6">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: cityData.state.name, href: `/${state}` },
            { label: cityData.name },
          ]}
        />
      </div>

      <section className="relative bg-gradient-to-br from-navy-dark via-navy to-navy-light py-12">
        <HeroPattern />
        <div className="relative z-10 mx-auto max-w-6xl px-4">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white">
            Service Professionals in {cityData.name},{' '}
            {cityData.state.abbreviation}
          </h1>
          <p className="mt-2 text-lg font-medium text-white/90">
            {total} verified {total === 1 ? 'professional' : 'professionals'}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-8">
        <p className="text-text-body leading-relaxed">{cityDescription}</p>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="lg:grid lg:grid-cols-[260px_1fr] lg:gap-8">
          {/* Sidebar */}
          <aside className="mb-6 lg:mb-0">
            <FilterSidebar
              services={services}
              selectedServices={selectedServices}
              selectedCertifications={selectedCertifications}
              basePath={`/${state}/${city}`}
            />
          </aside>

          {/* Results */}
          <div>
            {hasActiveFilters && (
              <p className="mb-4 text-sm text-text-muted">
                Showing filtered results ({total}{' '}
                {total === 1 ? 'professional' : 'professionals'})
              </p>
            )}

            {businesses.length === 0 ? (
              <EmptyState
                heading="No Matching Professionals"
                body={
                  hasActiveFilters
                    ? 'Try removing some filters to see more results.'
                    : `We're expanding our directory in ${cityData.name}. Check back soon or browse nearby cities below.`
                }
              />
            ) : (
              <>
                <div className="space-y-6">
                  {businesses.map((biz) => (
                    <BusinessCard key={biz.id} business={biz} />
                  ))}
                </div>
                <div className="mt-10">
                  <Pagination
                    currentPage={page}
                    totalPages={totalPages}
                    basePath={`/${state}/${city}`}
                    extraParams={
                      Object.keys(extraParams).length > 0
                        ? extraParams
                        : undefined
                    }
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {nearbyCities.length > 0 && (
        <section className="bg-gray-warm py-12">
          <div className="mx-auto max-w-6xl px-4">
            <NearbyCities cities={nearbyCities} />
          </div>
        </section>
      )}
    </main>
  );
}
