import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCitiesByState, getStateBySlug } from '@/db/queries/locations';
import { getTopServicesForState } from '@/db/queries/content';
import { generateStateDescription } from '@/lib/content';
import Link from 'next/link';
import { CityFilter } from '@/components/directory/CityFilter';
import { Breadcrumbs } from '@/components/directory/Breadcrumbs';
import { HeroPattern } from '@/components/ui/HeroPattern';
import { EmptyState } from '@/components/ui/EmptyState';
import { buildCanonicalUrl, defaultOpenGraph } from '@/lib/seo';
import { ALLOW_INDEXING, SITE_NAME, SERVICE_TYPE } from '@/lib/config';

interface Props {
  params: Promise<{ state: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { state } = await params;
  const [stateData, cities, topServices] = await Promise.all([
    getStateBySlug(state),
    getCitiesByState(state),
    getTopServicesForState(state),
  ]);
  if (!stateData) return {};

  const totalPros = cities.reduce((sum, c) => sum + c.businessCount, 0);
  const topServiceNames = topServices.map((s) => s.serviceName);

  const title = `${SERVICE_TYPE} Professionals in ${stateData.name} | ${SITE_NAME}`;
  const description = `Find ${totalPros} verified ${SERVICE_TYPE} professionals in ${stateData.name}.${topServiceNames.length > 0 ? ` Top services: ${topServiceNames.join(', ')}.` : ''} Credentials verified.`;

  return {
    title,
    description,
    alternates: {
      canonical: buildCanonicalUrl(state),
    },
    openGraph: {
      ...defaultOpenGraph,
      title,
      description,
      url: buildCanonicalUrl(state),
    },
    ...(!ALLOW_INDEXING && { robots: { index: false, follow: false } }),
  };
}

export default async function StatePage({ params }: Props) {
  const { state } = await params;
  const [stateData, cities, topServices] = await Promise.all([
    getStateBySlug(state),
    getCitiesByState(state),
    getTopServicesForState(state),
  ]);
  if (!stateData) notFound();

  const totalPros = cities.reduce((sum, c) => sum + c.businessCount, 0);
  const description = generateStateDescription({
    stateName: stateData.name,
    totalPros,
    cityCount: cities.length,
    topServices: topServices.map((s) => s.serviceName),
  });

  return (
    <main>
      <div className="mx-auto max-w-6xl px-4 pt-6">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: stateData.name },
          ]}
        />
      </div>

      <section className="relative bg-gradient-to-r from-navy-dark via-navy to-navy-light py-14 sm:py-16">
        <HeroPattern />
        <div className="relative z-10 mx-auto max-w-6xl px-4">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white">
            Service Professionals in {stateData.name}
          </h1>
          <p className="mt-2 text-white/70">
            {cities.length} {cities.length === 1 ? 'city' : 'cities'} with verified professionals
          </p>
          <div className="mt-4 mx-auto h-1 w-16 rounded-full bg-amber" />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-8">
        <p className="text-text-body leading-relaxed">{description}</p>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-2xl sm:text-3xl font-semibold text-text-heading">Cities</h2>
        {cities.length === 0 ? (
          <EmptyState
            heading="No Listings in This State Yet"
            body={`We're actively adding professionals in ${stateData.name}. Browse other states to find help now.`}
            cta={
              <Link
                href="/#browse-by-state"
                className="inline-flex items-center rounded-lg bg-gradient-to-r from-amber to-amber-dark px-4 py-2 text-sm font-bold text-white shadow-sm hover:bg-gradient-to-l hover:shadow-md transition-all duration-200"
              >
                Browse All States
              </Link>
            }
          />
        ) : (
          <div className="mt-6">
            <CityFilter cities={cities} stateSlug={state} />
          </div>
        )}
      </section>
    </main>
  );
}
