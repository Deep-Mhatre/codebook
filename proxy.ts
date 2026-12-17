import { NextResponse, type NextRequest } from 'next/server';
import { auth } from '@/lib/auth/server';

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  let user = null;
  try {
    const { data: session } = await auth.getSession();
    user = session?.user ?? null;
  } catch {
    user = null;
  }

  // Allow static assets, API, auth callbacks, landing page, login, and signup
  if (
    pathname === '/' ||
    pathname.startsWith('/landing') ||
    pathname.startsWith('/about') ||
    pathname.startsWith('/docs') ||
    pathname.startsWith('/login') ||
    pathname.startsWith('/signup') ||
    pathname.startsWith('/auth') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.includes('.')
  ) {
    // If authenticated user visits /login or /signup, redirect to notebook workspace
    if (user && (pathname.startsWith('/login') || pathname.startsWith('/signup'))) {
      const url = request.nextUrl.clone();
      url.pathname = '/notebook';
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  // Redirect unauthenticated users attempting to access protected notebook routes (except in dev demo mode)
  if (!user && process.env.NODE_ENV === 'production') {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
