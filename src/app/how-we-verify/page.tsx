import type { Metadata } from 'next';
import Link from 'next/link';
import { HeroPattern } from '@/components/ui/HeroPattern';
import { Breadcrumbs } from '@/components/directory/Breadcrumbs';
import { CertificationBadge } from '@/components/ui/CertificationBadge';
import { ClaimedBadge } from '@/components/directory/ClaimedBadge';
import { buildCanonicalUrl, defaultOpenGraph } from '@/lib/seo';
import { ALLOW_INDEXING, SITE_NAME, SERVICE_TYPE } from '@/lib/config';

export async function generateMetadata(): Promise<Metadata> {
  const title = `How We Verify Professionals | ${SITE_NAME}`;
  const description =
    `Learn how ${SITE_NAME} verifies ${SERVICE_TYPE} professionals through industry directory cross-referencing, public data sourcing, and email-verified business claiming.`;

  return {
    title,
    description,
    alternates: {
      canonical: buildCanonicalUrl('how-we-verify'),
    },
    openGraph: {
      ...defaultOpenGraph,
      title,
      description,
      url: buildCanonicalUrl('how-we-verify'),
    },
    ...(!ALLOW_INDEXING && { robots: { index: false, follow: false } }),
  };
}

export default function HowWeVerifyPage() {
  return (
    <main>
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-navy-dark via-navy to-navy-light py-12 sm:py-16">
        <HeroPattern />
        <div className="relative z-10 mx-auto max-w-6xl px-4">
          <Breadcrumbs
            items={[
              { label: 'Home', href: '/' },
              { label: 'How We Verify' },
            ]}
          />
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            How We Verify Professionals
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-white/70">
            Transparency is at the core of {SITE_NAME}. Here is exactly how
            we source our data, cross-reference industry credentials, and what
            each verification tier means for consumers.
          </p>
        </div>
      </section>

      {/* Content */}
      <div className="mx-auto max-w-4xl px-4 py-12 sm:py-16">
        {/* Our Verification Process */}
        <section>
          <h2 className="text-2xl font-bold text-text-heading">
            Our Verification Process
          </h2>
          <div className="mt-4 space-y-4 text-text-body leading-relaxed">
            <p>
              Every business listed on {SITE_NAME} is sourced from public data
              and cross-referenced against industry certification directories.
              Unlike general directories that accept anyone who pays for a
              listing, we independently check professional credentials against
              the organizations that issue them.
            </p>
            <p>
              {/* TODO: Replace with your niche's specific data sources */}
              We source business information &mdash; including reviews, ratings,
              and contact details &mdash; from public data sources. We then
              cross-reference every listing against industry certification
              databases to identify certified professionals.
              Business owners can also claim their listing through email
              verification to take ownership of their profile.
            </p>
          </div>
        </section>

        {/* Verification Tiers */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-text-heading">
            Verification Tiers
          </h2>
          <p className="mt-4 text-text-body leading-relaxed">
            Each listing on {SITE_NAME} has a verification tier that tells
            you how much we have confirmed about the business. Here is what
            each tier means:
          </p>
          <div className="mt-6 space-y-6">
            {/* Unverified */}
            <div className="rounded-lg border border-gray-200 p-6">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center rounded-full bg-gray-300 px-3 py-1 text-xs font-medium text-gray-600">
                  Not Verified
                </span>
                <h3 className="font-semibold text-text-heading">Unverified</h3>
              </div>
              <p className="mt-3 text-text-body leading-relaxed">
                Listed based on public data. Credentials not confirmed by the
                business owner. Unverified listings still display any
                certifications we have found through our directory
                cross-referencing, but the business owner has not yet taken
                ownership of their profile. Many newly added businesses start
                at this tier.
              </p>
            </div>

            {/* Claimed */}
            <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-6">
              <div className="flex items-center gap-3">
                <ClaimedBadge />
                <h3 className="font-semibold text-text-heading">Claimed</h3>
              </div>
              <p className="mt-3 text-text-body leading-relaxed">
                Email verified. The business owner has taken ownership of their
                listing by confirming access to a company email address. Claimed
                businesses can update their contact information, service
                descriptions, and respond to consumer inquiries directly
                through the platform.
              </p>
            </div>

            {/* Verified (Coming Soon) */}
            <div className="rounded-lg border border-dashed border-gray-300 p-6">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center rounded-full bg-green/10 px-3 py-1 text-xs font-medium text-green">
                  Verified
                </span>
                <h3 className="font-semibold text-text-heading">
                  Verified{' '}
                  <span className="text-sm font-normal text-text-muted">
                    (Coming Soon)
                  </span>
                </h3>
              </div>
              <p className="mt-3 text-text-body leading-relaxed">
                Enhanced verification with document upload. Businesses will be
                able to upload proof of insurance, copies of certifications, and
                business registration documents for review. Higher
                trust scores mean better visibility in directory listings.
                Launching soon.
              </p>
            </div>
          </div>
        </section>

        {/* What We Check */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-text-heading">
            What We Check
          </h2>
          <p className="mt-4 text-text-body leading-relaxed">
            We cross-reference every listing against industry certification
            directories and public data sources. Here is what we check today:
          </p>

          <div className="mt-8 space-y-8">
            {/* TODO: Replace with your niche's certification bodies */}
            {/* Industry Certification */}
            <div>
              <div className="flex items-center gap-3">
                <CertificationBadge
                  certification={{
                    name: 'Industry Certification',
                    abbreviation: 'IC',
                    organization: 'Industry Board',
                  }}
                />
                <h3 className="text-lg font-semibold text-text-heading">
                  Industry Certification
                </h3>
              </div>
              <p className="mt-3 text-text-body leading-relaxed">
                We cross-reference the industry professional directory to identify
                businesses with current credentials and display certifications
                on their listing.
              </p>
            </div>

            {/* Public Data */}
            <div>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center rounded-full bg-gray-300 px-3 py-1 text-xs font-medium text-gray-600">
                  Public Data
                </span>
                <h3 className="text-lg font-semibold text-text-heading">
                  Public Data Sources
                </h3>
              </div>
              <p className="mt-3 text-text-body leading-relaxed">
                We source baseline business information from public data sources,
                including business name, address, phone number, website,
                customer reviews, and ratings. This data provides the
                foundation for each listing and gives consumers an immediate
                sense of a company&apos;s reputation.
              </p>
            </div>
          </div>
        </section>

        {/* What's Next */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-text-heading">
            What&apos;s Next: Trust Score &amp; Self-Verification
          </h2>
          <p className="mt-4 text-text-body leading-relaxed">
            We are building a Trust Score system that gives professionals more
            control over how they present their credentials. Here is what is
            launching soon:
          </p>
          <ul className="mt-4 space-y-3 text-text-body leading-relaxed">
            <li className="flex gap-3">
              <span className="mt-1 text-amber">&#x2022;</span>
              <span>
                <strong>Document upload</strong> &mdash; Businesses will be able
                to upload proof of insurance, copies of state licenses, and
                certification documents directly to their profile.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="mt-1 text-amber">&#x2022;</span>
              <span>
                <strong>Automated review</strong> &mdash; Uploaded documents
                will be reviewed to extract and validate key fields like
                expiration dates, coverage amounts, and license numbers.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="mt-1 text-amber">&#x2022;</span>
              <span>
                <strong>Better visibility</strong> &mdash; Higher trust scores
                will lead to better positioning in directory listings, rewarding
                businesses that invest in transparency.
              </span>
            </li>
          </ul>
        </section>

        {/* For Contractors CTA */}
        <section className="mt-12 rounded-lg bg-navy-dark p-8 text-center">
          <h2 className="text-xl font-bold text-white">
            Are You a {SERVICE_TYPE} Professional?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-white/70">
            Claim your listing on {SITE_NAME} to display your verified
            credentials, respond to consumer inquiries, and stand out from
            unlicensed operators in your area.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-block rounded-lg bg-amber px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-amber/90"
          >
            Claim Your Listing
          </Link>
        </section>
      </div>
    </main>
  );
}
