import { NextRequest, NextResponse } from 'next/server';

const PROTECTED_PATHS = ['/dashboard', '/wrapped'];
const AUTH_PATHS = ['/login'];
const SESSION_COOKIE = 'spotwrapped_session';

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const hasSession = request.cookies.has(SESSION_COOKIE);

    // Protect dashboard and wrapped routes
    const isProtected = PROTECTED_PATHS.some((p) => pathname.startsWith(p));
    if (isProtected && !hasSession) {
        const loginUrl = new URL('/login', request.url);
        loginUrl.searchParams.set('redirect', pathname);
        return NextResponse.redirect(loginUrl);
    }

    // Redirect authenticated users away from login
    const isAuthPage = AUTH_PATHS.some((p) => pathname.startsWith(p));
    if (isAuthPage && hasSession) {
        return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/dashboard/:path*', '/wrapped/:path*', '/login'],
};
