import type { Metadata } from 'next';
import Link from 'next/link';
import { HeroPattern } from '@/components/ui/HeroPattern';
import { Breadcrumbs } from '@/components/directory/Breadcrumbs';
import { buildCanonicalUrl, defaultOpenGraph } from '@/lib/seo';
import { ALLOW_INDEXING ,SITE_NAME } from '@/lib/config';

export async function generateMetadata(): Promise<Metadata> {
  const title = `Privacy Policy | ${SITE_NAME}`;
  const description =
    'How the directory collects, uses, and protects your personal information. We never sell your data to third parties.';

  return {
    title,
    description,
    alternates: {
      canonical: buildCanonicalUrl('privacy'),
    },
    openGraph: {
      ...defaultOpenGraph,
      title,
      description,
      url: buildCanonicalUrl('privacy'),
    },
    ...(!ALLOW_INDEXING && { robots: { index: false, follow: false } }),
  };
}

export default function PrivacyPolicyPage() {
  return (
    <main>
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-navy-dark via-navy to-navy-light py-12 sm:py-16">
        <HeroPattern />
        <div className="relative z-10 mx-auto max-w-6xl px-4">
          <Breadcrumbs
            items={[
              { label: 'Home', href: '/' },
              { label: 'Privacy Policy' },
            ]}
          />
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-white/70">
            How we collect, use, and protect your information.
          </p>
        </div>
      </section>

      {/* Content */}
      <div className="mx-auto max-w-4xl px-4 py-12 sm:py-16">
        <p className="text-sm text-text-light">
          Effective date: March 1, 2026
        </p>

        {/* Introduction */}
        <section className="mt-8">
          <h2 className="text-2xl font-bold text-text-heading">Introduction</h2>
          <div className="mt-4 space-y-4 text-text-body leading-relaxed">
            <p>
              the directory (&ldquo;we,&rdquo; &ldquo;us,&rdquo; or
              &ldquo;our&rdquo;) operates the website at yourdomain.com. This
              Privacy Policy explains what information we collect, how we use it,
              and your rights regarding that information.
            </p>
            <p>
              We built the directory with a simple principle: your personal
              information belongs to you. We collect only what we need to connect
              homeowners with service professionals, and we never
              sell your data to third parties.
            </p>
          </div>
        </section>

        {/* Information We Collect */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-text-heading">
            Information We Collect
          </h2>
          <div className="mt-4 space-y-4 text-text-body leading-relaxed">
            <h3 className="text-lg font-semibold text-text-heading">
              Lead Form Submissions (Homeowners)
            </h3>
            <p>
              When you submit a contact form to reach a listed professional, we
              collect:
            </p>
            <ul className="list-disc space-y-1 pl-6">
              <li>Your name</li>
              <li>Your email address</li>
              <li>Your phone number (optional)</li>
              <li>Your zip code</li>
              <li>A description of the service you need</li>
            </ul>

            <h3 className="mt-6 text-lg font-semibold text-text-heading">
              Contractor Accounts (Professionals)
            </h3>
            <p>
              When a service professional claims their listing, we
              collect:
            </p>
            <ul className="list-disc space-y-1 pl-6">
              <li>Email address and password (securely hashed)</li>
              <li>Business contact information</li>
              <li>Credential and certification details for verification</li>
            </ul>

            <h3 className="mt-6 text-lg font-semibold text-text-heading">
              Automatically Collected Information
            </h3>
            <p>
              We use Plausible Analytics, a privacy-focused analytics service
              that does not use cookies and does not collect personal
              information. Plausible collects only aggregate data such as page
              views, referral sources, and general geographic region. No
              individual visitor profiles are created.
            </p>
          </div>
        </section>

        {/* How We Use Your Information */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-text-heading">
            How We Use Your Information
          </h2>
          <div className="mt-4 space-y-4 text-text-body leading-relaxed">
            <p>We use the information we collect to:</p>
            <ul className="list-disc space-y-1 pl-6">
              <li>
                <strong>Transmit lead inquiries</strong> &mdash; When you submit
                a contact form, your information is sent directly to the
                professional you selected. Your inquiry goes to one business, not
                multiple.
              </li>
              <li>
                <strong>Send email notifications</strong> &mdash; We notify
                professionals when they receive a new lead and send you a
                confirmation of your inquiry.
              </li>
              <li>
                <strong>Manage contractor accounts</strong> &mdash; We use
                account information to authenticate professionals and let them
                manage their listings.
              </li>
              <li>
                <strong>Improve the directory</strong> &mdash; Aggregate,
                non-personal analytics help us understand which pages are useful
                and where to expand coverage.
              </li>
            </ul>
          </div>
        </section>

        {/* What We Do NOT Do */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-text-heading">
            What We Do NOT Do
          </h2>
          <div className="mt-4 space-y-4 text-text-body leading-relaxed">
            <ul className="list-disc space-y-1 pl-6">
              <li>
                We <strong>do not sell</strong> your personal information to
                anyone, ever.
              </li>
              <li>
                We <strong>do not share</strong> your contact information with
                multiple contractors. When you reach out to a professional, only
                that business receives your information.
              </li>
              <li>
                We <strong>do not build advertising profiles</strong> or track
                you across websites.
              </li>
            </ul>
          </div>
        </section>

        {/* Cookies */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-text-heading">Cookies</h2>
          <div className="mt-4 space-y-4 text-text-body leading-relaxed">
            <p>
              the directory uses minimal cookies. Plausible Analytics is
              entirely cookieless. The only cookie we set is a session cookie for
              logged-in contractor accounts, which is necessary for
              authentication and expires when you close your browser or log out.
            </p>
            <p>
              We do not use advertising cookies, tracking pixels, or third-party
              analytics cookies.
            </p>
          </div>
        </section>

        {/* Third-Party Services */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-text-heading">
            Third-Party Services
          </h2>
          <div className="mt-4 space-y-4 text-text-body leading-relaxed">
            <p>
              We use the following third-party services to operate
              SITE_NAME:
            </p>
            <ul className="list-disc space-y-1 pl-6">
              <li>
                <strong>Neon</strong> &mdash; Database hosting (stores directory
                data and lead submissions)
              </li>
              <li>
                <strong>Resend</strong> &mdash; Transactional email delivery
                (sends lead notifications)
              </li>
              <li>
                <strong>Render</strong> &mdash; Application hosting
              </li>
              <li>
                <strong>Plausible Analytics</strong> &mdash; Privacy-focused,
                cookieless website analytics
              </li>
            </ul>
            <p>
              Each of these providers processes data only as necessary to
              provide their services and in accordance with their own privacy
              policies.
            </p>
          </div>
        </section>

        {/* Data Retention */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-text-heading">
            Data Retention
          </h2>
          <div className="mt-4 space-y-4 text-text-body leading-relaxed">
            <p>
              Lead submissions are stored indefinitely to provide a record of
              inquiries for both homeowners and professionals. Contractor
              accounts and associated data are retained for as long as the
              account is active.
            </p>
            <p>
              <strong>Homeowner data:</strong> If you submitted a lead form and
              would like your personal information deleted, contact us at{' '}
              <Link
                href="mailto:privacy@yourdomain.com"
                className="text-amber hover:underline"
              >
                privacy@yourdomain.com
              </Link>{' '}
              and we will process your request within 30 days.
            </p>
            <p>
              <strong>Business listing data:</strong> Business listings on
              the directory are compiled from publicly available sources
              including state licensing databases, industry certification
              registries, and public business records. Because this information
              is already public, business listing data is not subject to
              deletion requests. If your listing contains a factual error,
              contact us to request a correction.
            </p>
          </div>
        </section>

        {/* Children's Privacy */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-text-heading">
            Children&apos;s Privacy
          </h2>
          <div className="mt-4 space-y-4 text-text-body leading-relaxed">
            <p>
              the directory is not directed at children under the age of 13. We
              do not knowingly collect personal information from children. If we
              learn that we have collected information from a child under 13, we
              will delete it promptly.
            </p>
          </div>
        </section>

        {/* California Residents */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-text-heading">
            Your Rights (California Residents)
          </h2>
          <div className="mt-4 space-y-4 text-text-body leading-relaxed">
            <p>
              If you are a California resident, the California Consumer Privacy
              Act (CCPA) provides you with specific rights:
            </p>
            <ul className="list-disc space-y-1 pl-6">
              <li>
                <strong>Right to know</strong> &mdash; You can request a copy of
                the personal information we have collected about you.
              </li>
              <li>
                <strong>Right to delete</strong> &mdash; You can request that we
                delete personal information you provided to us (such as lead
                form submissions or account data). Business listing data
                compiled from public sources is not subject to deletion
                requests.
              </li>
              <li>
                <strong>Right to opt out of sale</strong> &mdash; We do not sell
                personal information, so there is nothing to opt out of.
              </li>
              <li>
                <strong>Right to non-discrimination</strong> &mdash; We will not
                treat you differently for exercising your privacy rights.
              </li>
            </ul>
            <p>
              To exercise any of these rights, email{' '}
              <Link
                href="mailto:privacy@yourdomain.com"
                className="text-amber hover:underline"
              >
                privacy@yourdomain.com
              </Link>
              .
            </p>
          </div>
        </section>

        {/* Changes to This Policy */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-text-heading">
            Changes to This Policy
          </h2>
          <div className="mt-4 space-y-4 text-text-body leading-relaxed">
            <p>
              We may update this Privacy Policy from time to time. When we do,
              we will revise the effective date at the top of this page. We
              encourage you to review this page periodically.
            </p>
          </div>
        </section>

        {/* Contact */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-text-heading">Contact Us</h2>
          <div className="mt-4 space-y-4 text-text-body leading-relaxed">
            <p>
              If you have questions about this Privacy Policy or how we handle
              your data, contact us at{' '}
              <Link
                href="mailto:privacy@yourdomain.com"
                className="text-amber hover:underline"
              >
                privacy@yourdomain.com
              </Link>
              .
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
