'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Menu, X, ShieldCheck } from 'lucide-react';
import { logout } from '@/lib/actions/auth';

// TODO: Replace with your logo image or brand component
// import Image from 'next/image';

// Site name is hardcoded here because this is a client component.
// Keep in sync with SITE_NAME in src/lib/config.ts.
const HEADER_SITE_NAME = 'YourDirectory';

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    // Check non-httpOnly indicator cookie for UI state
    setIsLoggedIn(document.cookie.includes('th_logged_in=1'));
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 bg-white transition-shadow duration-200 ${scrolled ? 'shadow-md' : 'border-b border-gray-200'}`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/" className="flex items-center gap-2">
          {/* TODO: Replace with your logo image */}
          <ShieldCheck className="h-8 w-8 text-amber" />
          <span className="text-xl font-bold text-navy">{HEADER_SITE_NAME}</span>
        </Link>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="sm:hidden p-2 text-navy hover:text-amber transition-colors"
          aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
        <nav className="hidden sm:flex items-center gap-6">
          <Link
            href="/articles"
            className="text-sm font-semibold text-navy/80 hover:text-amber transition-colors"
          >
            Articles
          </Link>
          {isLoggedIn ? (
            <>
              <Link
                href="/dashboard"
                className="text-sm font-semibold text-navy/80 hover:text-amber transition-colors"
              >
                Dashboard
              </Link>
              <form action={logout}>
                <button
                  type="submit"
                  className="text-sm font-semibold text-navy/50 hover:text-navy transition-colors"
                >
                  Log out
                </button>
              </form>
            </>
          ) : (
            <Link
              href="/login"
              className="text-sm font-semibold text-navy/80 hover:text-amber transition-colors"
            >
              For Professionals
            </Link>
          )}
          <div className="h-5 w-px bg-gray-300" aria-hidden="true" />
          <Link
            href="/#browse-by-state"
            className="rounded-lg bg-gradient-to-r from-amber to-amber-dark px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-gradient-to-l hover:shadow-md focus:ring-2 focus:ring-amber/30 focus:ring-offset-2 active:scale-[0.98] transition-all duration-200"
          >
            Find a Pro
          </Link>
        </nav>
      </div>
      {mobileMenuOpen && (
        <div className="border-t border-gray-200 bg-white px-4 py-4 sm:hidden">
          <nav className="flex flex-col gap-3">
            {isLoggedIn ? (
              <>
                <Link
                  href="/dashboard"
                  className="text-base font-medium text-navy hover:text-amber transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Dashboard
                </Link>
                <form action={logout}>
                  <button
                    type="submit"
                    className="text-left text-base font-medium text-text-muted hover:text-navy transition-colors"
                  >
                    Log out
                  </button>
                </form>
              </>
            ) : (
              <Link
                href="/login"
                className="text-base font-medium text-navy hover:text-amber transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                For Professionals
              </Link>
            )}
            <Link
              href="/articles"
              className="text-base font-medium text-navy hover:text-amber transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Articles
            </Link>
            <Link
              href="/search"
              className="text-base font-medium text-navy hover:text-amber transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Search
            </Link>
            <Link
              href="/#browse-by-state"
              className="text-base font-medium text-navy hover:text-amber transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              Browse by State
            </Link>
            <Link
              href="/#browse-by-state"
              className="mt-2 block rounded-lg bg-gradient-to-r from-amber to-amber-dark px-4 py-2.5 text-center text-base font-bold text-white shadow-sm"
              onClick={() => setMobileMenuOpen(false)}
            >
              Find a Pro
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
