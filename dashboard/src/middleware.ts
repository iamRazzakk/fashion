import { baseURL } from '@/utils/BaseURL';
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

const AUTH_COOKIE_NAME = 'cat-admin-token';
const PUBLIC_ASSET_REGEX = /\.(.*)$/;

function parseJwt(token: string): { exp?: number; role?: string } | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

export function middleware(request: NextRequest) {
  const token =
    request.cookies.get(AUTH_COOKIE_NAME)?.value ||
    request.cookies.get('projexpro_token')?.value;
  const { pathname } = request.nextUrl;

  const payload = token ? parseJwt(token) : null;
  const isTokenExpired = Boolean(payload?.exp && payload.exp * 1000 < Date.now());
  const isValidToken = Boolean(token && !isTokenExpired);

  if (pathname.startsWith('/api/v1')) {
    const requestHeaders = new Headers(request.headers);
    if (isValidToken && !requestHeaders.has('Authorization')) {
      requestHeaders.set('Authorization', `Bearer ${token}`);
    }

    const targetUrl = `${baseURL}${pathname}${request.nextUrl.search}`;
    return NextResponse.rewrite(targetUrl, {
      request: {
        headers: requestHeaders,
      },
    });
  }

  const isAuthRoute =
    pathname.startsWith('/auth/login') ||
    pathname.startsWith('/auth/forgot-password') ||
    pathname.startsWith('/auth/verify-email') ||
    pathname.startsWith('/auth/reset-password') ||
    pathname === '/auth' ||
    pathname.startsWith('/auth/');

  const isPublicAsset =
    PUBLIC_ASSET_REGEX.test(pathname) ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/logo/') ||
    pathname.startsWith('/images/') ||
    pathname.startsWith('/font/');

  const isUnauthorizedPage = pathname.startsWith('/unauthorized');

  const isInternalApi =
    pathname.startsWith('/api/auth/logout') ||
    pathname.startsWith('/api/auth');

  if (isPublicAsset || isInternalApi) {
    return NextResponse.next();
  }

  // If token is missing or expired, redirect protected route to login & clear cookie
  if (!isValidToken && !isAuthRoute && !isUnauthorizedPage) {
    const loginUrl = new URL('/auth/login', request.url);
    if (pathname !== '/') {
      loginUrl.searchParams.set('from', pathname);
    }
    const response = NextResponse.redirect(loginUrl);
    if (token) {
      response.cookies.delete(AUTH_COOKIE_NAME);
      response.cookies.delete('projexpro_token');
    }
    return response;
  }

  // If token is valid and user visits auth route, redirect to dashboard
  if (isValidToken && isAuthRoute) {
    const dashboardUrl = new URL('/', request.url);
    return NextResponse.redirect(dashboardUrl);
  }

  // If token is expired and user is already on auth route, delete the dead cookie
  if (isTokenExpired && isAuthRoute) {
    const response = NextResponse.next();
    response.cookies.delete(AUTH_COOKIE_NAME);
    response.cookies.delete('projexpro_token');
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
