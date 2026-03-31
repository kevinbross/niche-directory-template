// ── Site Configuration ──────────────────────────────────────────────────────
// TODO: Replace these values with your niche's branding

/** Site name used in headers, footers, emails, and metadata */
export const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'YourDirectory';

/** Site tagline for metadata */
export const SITE_DESCRIPTION = process.env.NEXT_PUBLIC_SITE_DESCRIPTION || 'Find trusted professionals near you';

/** The type of service professionals listed in this directory */
export const SERVICE_TYPE = process.env.NEXT_PUBLIC_SERVICE_TYPE || 'service';

/** Contact email displayed on the site */
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'hello@yourdomain.com';

/** Email sender address for transactional emails */
export const EMAIL_FROM = process.env.EMAIL_FROM || `${SITE_NAME} <noreply@yourdomain.com>`;

// Set ALLOW_INDEXING=true in production .env when ready to launch.
// When absent or any value other than 'true', all pages emit noindex
// and robots.txt disallows all crawlers.
export const ALLOW_INDEXING = process.env.ALLOW_INDEXING === 'true';
