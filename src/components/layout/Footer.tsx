import Link from 'next/link';
import { SiteIcon } from '@/components/icons/SiteIcon';
import { SITE_NAME, SITE_DESCRIPTION, SERVICE_TYPE } from '@/lib/config';

const footerLinks = [
  { label: 'About', href: '/about' },
  { label: 'How We Verify', href: '/how-we-verify' },
  { label: 'Articles', href: '/articles' },
  { label: 'Report a Scam', href: '#' },
  { label: 'For Professionals', href: '/login' },
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Terms of Service', href: '/terms' },
];

export function Footer() {
  return (
    <footer className="mt-auto relative overflow-hidden bg-navy-dark">
      {/* Topographic wave pattern overlay */}
      <div className="absolute inset-x-0 top-0 h-[200px] opacity-[0.08]" aria-hidden="true" role="presentation">
        <svg className="h-full w-full" preserveAspectRatio="none" viewBox="0 0 1200 200" fill="none">
          <path d="M0 80c200-40 400 20 600 0s400 40 600 0v200H0z" fill="#243347" />
          <path d="M0 120c200-30 400 30 600 10s400 30 600 10v200H0z" fill="#243347" />
          <path d="M0 160c200-20 400 20 600 0s400 20 600 0v200H0z" fill="#243347" />
        </svg>
      </div>
      <div className="relative z-10 mx-auto max-w-6xl px-4 py-12">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
          {/* Left column: brand */}
          <div>
            <div className="flex items-center gap-2">
              <SiteIcon className="h-6 w-6 text-white" />
              <span className="text-xl font-bold text-white">{SITE_NAME}</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-white/70">
              Your trusted directory for finding certified {SERVICE_TYPE}{' '}
              professionals. We verify credentials so you don&apos;t have to.
            </p>
          </div>
          {/* Right column: links */}
          <div className="sm:text-right">
            <h3 className="text-sm font-semibold text-white">Quick Links</h3>
            <div className="mt-3 flex flex-col gap-2 sm:items-end">
              {footerLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="text-sm text-white/60 hover:text-white transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
        <p className="mt-8 border-t border-white/10 pt-6 text-xs text-white/40">
          &copy; {new Date().getFullYear()} {SITE_NAME}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
