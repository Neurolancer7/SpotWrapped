import { NextRequest, NextResponse } from 'next/server';
import { exchangeCodeForTokens, getSpotifyProfile } from '@/lib/spotify';
import { encryptSession } from '@/lib/auth';
import { pkceStore } from '@/lib/pkce-store';
import crypto from 'crypto';


/**
 * GET /api/auth/spotify
 * Spotify OAuth callback — exchanges code for tokens,
 * creates session from Spotify profile, redirects to dashboard.
 * No database — user info lives in the encrypted session cookie.
 */
export async function GET(request: NextRequest) {
    const code = request.nextUrl.searchParams.get('code');
    const state = request.nextUrl.searchParams.get('state');
    const error = request.nextUrl.searchParams.get('error');

    console.log('Spotify callback received. state:', state);

    // User denied access
    if (error) {
        return NextResponse.redirect(
            new URL('/login?error=access_denied', request.url)
        );
    }

    if (!code || !state) {
        return NextResponse.redirect(
            new URL('/login?error=no_code', request.url)
        );
    }

    try {
        // Retrieve PKCE verifier from server-side store using the state param
        const verifier = pkceStore.consume(state);
        console.log('PKCE verifier from store:', verifier ? 'found' : 'NOT FOUND');

        if (!verifier) {
            return NextResponse.redirect(
                new URL('/login?error=no_verifier', request.url)
            );
        }

        // Exchange authorization code for tokens
        const tokens = await exchangeCodeForTokens(code, verifier);

        // Fetch Spotify profile
        const profile = await getSpotifyProfile(tokens.access_token);
        console.log('Spotify profile:', profile.display_name);

        // Build the redirect response and set session cookie on it
        const response = NextResponse.redirect(new URL('/dashboard', request.url));

        const userId = profile.id || crypto.randomUUID();

        const token = encryptSession({
            id: userId,
            name: profile.display_name,
            image: profile.images?.[0]?.url,
            isGuest: false,
        });

        response.cookies.set('spotwrapped_session', token, {
            httpOnly: true,
            secure: false,
            sameSite: 'lax',
            path: '/',
            maxAge: 60 * 60 * 24 * 7, // 7 days
        });

        return response;
    } catch (err) {
        const errorMessage = err instanceof Error ? err.message : String(err);
        console.error('Spotify OAuth callback error:', errorMessage);
        console.error('Full error:', err);
        return NextResponse.redirect(
            new URL(`/login?error=auth_failed&message=${encodeURIComponent(errorMessage)}`, request.url)
        );
    }
}
