import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Only check dashboard routes -- all other routes (public directory, search, etc.) are UNTOUCHED
  if (pathname.startsWith('/dashboard')) {
    // Check cookie existence only -- no JWT verification here (that's the DAL's job)
    const session = request.cookies.get('th_session');
    if (!session?.value) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Redirect logged-in users away from auth pages
  if (pathname === '/login' || pathname === '/signup') {
    const session = request.cookies.get('th_session');
    if (session?.value) {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  // ONLY match these specific paths. Everything else is public and untouched.
  // This protects against middleware accidentally blocking public directory pages.
  matcher: ['/dashboard/:path*', '/login', '/signup'],
};
