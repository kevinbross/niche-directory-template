import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Phone, Globe, MapPin } from 'lucide-react';
import { getBusinessBySlug } from '@/db/queries/businesses';
import { CertificationBadges } from '@/components/ui/CertificationBadge';
import { CategoryBadge } from '@/components/ui/CategoryBadge';
import { BusinessProfile } from '@/components/directory/BusinessProfile';
import { LeadForm } from '@/components/directory/LeadForm';
import { ClaimButton } from '@/components/directory/ClaimButton';
import { ClaimedBadge } from '@/components/directory/ClaimedBadge';
import { GoogleRating } from '@/components/directory/GoogleRating';
import { getServices } from '@/db/queries/services';
import { incrementViewCount } from '@/db/queries/dashboard';
import { Breadcrumbs } from '@/components/directory/Breadcrumbs';
import { formatPhone } from '@/lib/utils';
import {
  buildCanonicalUrl,
  defaultOpenGraph,
  buildLocalBusinessJsonLd,
  buildBreadcrumbJsonLd,
} from '@/lib/seo';
import { ALLOW_INDEXING, SITE_NAME } from '@/lib/config';

interface Props {
  params: Promise<{ state: string; city: string; slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { state, city, slug } = await params;
  const business = await getBusinessBySlug(city, state, slug);
  if (!business) return {};

  const top3Services =
    business.services.length > 0
      ? business.services
          .slice(0, 3)
          .map((s) => s.name)
          .join(', ')
      : 'professional services';

  const certText =
    business.certifications.length > 0
      ? 'Certified Professional'
      : 'Professional Service';

  const title = `${business.name} \u2014 Professional Services in ${business.cityName}, ${business.stateAbbreviation} | ${SITE_NAME}`;
  const description = `${business.name} offers ${top3Services} in ${business.cityName}, ${business.stateAbbreviation}. ${certText}. Get a free quote.`;

  return {
    title,
    description,
    alternates: {
      canonical: buildCanonicalUrl(state, city, slug),
    },
    openGraph: {
      ...defaultOpenGraph,
      title,
      description,
      url: buildCanonicalUrl(state, city, slug),
    },
    ...(!ALLOW_INDEXING && { robots: { index: false, follow: false } }),
  };
}

export default async function BusinessListingPage({ params }: Props) {
  const { state, city, slug } = await params;
  const [business, services] = await Promise.all([
    getBusinessBySlug(city, state, slug),
    getServices(),
  ]);

  if (!business) {
    notFound();
  }

  // DASH-05: Fire-and-forget view count increment -- don't block rendering
  incrementViewCount(business.id).catch(() => {});

  return (
    <main>
      {/* Breadcrumbs on body bg */}
      <div className="mx-auto max-w-6xl px-4 py-4">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: business.stateName, href: `/${state}` },
            { label: business.cityName, href: `/${state}/${city}` },
            { label: business.name },
          ]}
        />
      </div>

      {/* JSON-LD structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildLocalBusinessJsonLd(business)).replace(/</g, '\\u003c'),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            buildBreadcrumbJsonLd([
              { name: 'Home', url: '/' },
              { name: business.stateName, url: `/${state}/` },
              { name: business.cityName, url: `/${state}/${city}/` },
              { name: business.name, url: `/${state}/${city}/${slug}/` },
            ])
          ).replace(/</g, '\\u003c'),
        }}
      />

      {/* Hero banner */}
      <section className="relative overflow-hidden bg-gradient-to-r from-navy-dark via-navy to-navy-light py-8 sm:py-10">
        <div className="absolute inset-0 bg-navy/60" />
        <div className="relative z-10 mx-auto max-w-6xl px-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white">
                {business.name}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <CategoryBadge services={business.services} />
              </div>
              {/* Contact info elevated into hero */}
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-base text-white/80">
                <a href={`tel:${business.phone}`} className="flex items-center gap-2 hover:text-white transition-colors">
                  <Phone className="h-4 w-4" />
                  {formatPhone(business.phone)}
                </a>
                {business.website && (
                  <a href={business.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-white transition-colors">
                    <Globe className="h-4 w-4" />
                    {new URL(business.website).hostname}
                  </a>
                )}
                <span className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  {business.cityName}, {business.stateAbbreviation}
                </span>
              </div>
              {business.googleRating && (
                <div className="mt-3">
                  <GoogleRating rating={business.googleRating} reviewCount={business.googleReviewCount ?? 0} size="md" variant="dark" />
                </div>
              )}
            </div>
            <div className="flex flex-col items-end gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <CertificationBadges certifications={business.certifications} />
                {business.verificationTier !== 'unverified' && <ClaimedBadge />}
              </div>
              {business.verificationTier === 'unverified' && (
                <div className="flex items-center gap-2 text-sm text-white/70">
                  <span>Is this your business?</span>
                  <ClaimButton businessId={business.id} />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Two-column content on gray-light bg */}
      <div className="bg-gray-light py-8">
        <div className="mx-auto max-w-6xl px-4">
          <div className="lg:grid lg:grid-cols-3 lg:gap-10">
            {/* Main content: 2/3 */}
            <div className="lg:col-span-2">
              <BusinessProfile business={business} />
            </div>

            {/* Sidebar: 1/3, sticky */}
            <aside className="mt-8 lg:mt-0">
              <div className="sticky top-24">
                <LeadForm
                  businessId={business.id}
                  businessName={business.name}
                  services={services.map(s => ({ id: s.id, name: s.name, category: s.category }))}
                />
              </div>
            </aside>
          </div>
        </div>
      </div>
    </main>
  );
}
