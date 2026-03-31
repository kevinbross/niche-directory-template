import Link from 'next/link';
import Image from 'next/image';
import { CertificationBadges } from '@/components/ui/CertificationBadge';
import { CategoryBadge } from '@/components/ui/CategoryBadge';
import { ClaimedIndicator } from '@/components/directory/ClaimedBadge';
import { ServiceTags } from '@/components/directory/ServiceTags';
import { GoogleRating } from '@/components/directory/GoogleRating';
import { formatPhone } from '@/lib/utils';

interface BusinessCardProps {
  business: {
    name: string;
    slug: string;
    address: string;
    phone: string;
    website: string | null;
    description: string;
    certifications: Array<{ name: string; abbreviation: string; organization: string }>;
    yearsInBusiness: number | null;
    verificationTier?: string;
    citySlug: string;
    stateSlug: string;
    services: Array<{ id: string; name: string; slug: string; category: string }>;
    googleRating: number | null;
    googleReviewCount: number | null;
  };
}

export function BusinessCard({ business }: BusinessCardProps) {
  const listingUrl = `/${business.stateSlug}/${business.citySlug}/${business.slug}`;

  return (
    <div className="group relative rounded-2xl border border-gray-200 border-l-4 border-l-amber bg-white p-6 shadow-sm hover:shadow-lg hover:border-amber/50 transition-all duration-200 cursor-pointer">
      {/* Full-card link overlay */}
      <Link href={listingUrl} className="absolute inset-0 z-0" aria-label={`View ${business.name} listing`} />
      <div className="flex flex-col sm:flex-row sm:gap-4">
        {/* Placeholder image */}
        <div className="mb-3 sm:mb-0 sm:shrink-0">
          <Image
            src="/images/business-placeholder.svg"
            alt=""
            width={80}
            height={80}
            className="h-20 w-20 rounded-xl"
          />
        </div>
        <div className="min-w-0 flex-1">
          {/* Row 1: Name + badges */}
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold text-text-heading group-hover:text-amber transition-colors">
                  {business.name}
                </span>
                {business.verificationTier && business.verificationTier !== 'unverified' && (
                  <ClaimedIndicator />
                )}
              </div>
              <div className="mt-1">
                <CategoryBadge services={business.services} />
              </div>
            </div>
            <CertificationBadges certifications={business.certifications} maxVisible={3} />
          </div>

          {/* Google Rating */}
          {business.googleRating && (
            <div className="mt-2">
              <GoogleRating rating={business.googleRating} reviewCount={business.googleReviewCount} size="sm" />
            </div>
          )}

          {/* Row 2: Description (truncated to 2 lines) */}
          <p className="mt-3 line-clamp-2 text-base leading-relaxed text-text-body">
            {business.description}
          </p>

          {/* Row 3: Service tags (top 5 + overflow) */}
          <div className="mt-3">
            <ServiceTags services={business.services} maxVisible={5} />
          </div>

          {/* Row 4: Contact info */}
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-text-muted">
            <span>{formatPhone(business.phone)}</span>
            <span>{business.address}</span>
            {business.yearsInBusiness && (
              <span>{business.yearsInBusiness}+ years</span>
            )}
          </div>
        </div>
      </div>

      {/* Row 5: CTAs stay full-width at bottom, above card overlay */}
      <div className="relative z-10 mt-4 flex flex-wrap items-center gap-3 pt-4 border-t border-gray-100">
        <Link
          href={`${listingUrl}#quote`}
          className="inline-flex items-center rounded-lg bg-gradient-to-r from-amber to-amber-dark px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-gradient-to-l hover:shadow-md focus:ring-2 focus:ring-amber/30 focus:ring-offset-2 active:scale-[0.98] transition-all duration-200"
        >
          Get a Quote
        </Link>
        <Link
          href={listingUrl}
          className="inline-flex items-center text-sm font-semibold text-navy/70 hover:text-amber transition-colors"
        >
          View Listing &rarr;
        </Link>
      </div>
    </div>
  );
}
