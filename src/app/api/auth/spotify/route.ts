import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { exchangeCodeForTokens, getSpotifyProfile } from '@/lib/spotify';
import { createSession, getPKCEVerifier, clearPKCECookies } from '@/lib/auth';


/**
 * GET /api/auth/spotify
 * Spotify OAuth callback — exchanges code for tokens,
 * creates/updates user, creates session, redirects to dashboard.
 */
export async function GET(request: NextRequest) {
    // debug logs for incoming request
    console.log('Callback received on:', request.url);
    // log cookies available from NextRequest
    const allCookies = request.cookies.getAll();
    console.log('Request cookies (NextRequest):', allCookies.map(c => c.name));
    console.log('Cookie values via NextRequest.get:', {
        pkce: request.cookies.get('spotwrapped_pkce')?.value,
        state: request.cookies.get('spotwrapped_state')?.value,
    });

    const code = request.nextUrl.searchParams.get('code');
    const state = request.nextUrl.searchParams.get('state');
    const error = request.nextUrl.searchParams.get('error');

    // User denied access
    if (error) {
        return NextResponse.redirect(
            new URL('/login?error=access_denied', request.url)
        );
    }

    if (!code) {
        return NextResponse.redirect(
            new URL('/login?error=no_code', request.url)
        );
    }

    try {
        // Retrieve PKCE verifier and state from cookies
        const { verifier, state: storedState } = await getPKCEVerifier();

        if (!verifier) {
            return NextResponse.redirect(
                new URL('/login?error=no_verifier', request.url)
            );
        }

        // Validate state to prevent CSRF
        if (state !== storedState) {
            return NextResponse.redirect(
                new URL('/login?error=state_mismatch', request.url)
            );
        }

        // Exchange authorization code for tokens
        const tokens = await exchangeCodeForTokens(code, verifier);

        // Fetch Spotify profile
        const profile = await getSpotifyProfile(tokens.access_token);
        console.log('Spotify profile:', profile);

        // Upsert user in database
        const user = await prisma.user.upsert({
            where: { spotifyId: profile.id },
            update: {
                name: profile.display_name,
                email: profile.email,
                image: profile.images?.[0]?.url,
            },
            create: {
                spotifyId: profile.id,
                name: profile.display_name,
                email: profile.email,
                image: profile.images?.[0]?.url,
            },
        });

        // Upsert Spotify account (tokens)
        await prisma.spotifyAccount.upsert({
            where: { userId: user.id },
            update: {
                accessToken: tokens.access_token,
                refreshToken: tokens.refresh_token ?? null,
                expiresAt: new Date(Date.now() + tokens.expires_in * 1000),
                scope: tokens.scope,
            },
            create: {
                userId: user.id,
                accessToken: tokens.access_token,
                refreshToken: tokens.refresh_token ?? null,
                expiresAt: new Date(Date.now() + tokens.expires_in * 1000),
                scope: tokens.scope,
            },
        });

        // Create encrypted session cookie
        const sessionData = {
            id: user.id,
            name: user.name,
            image: user.image,
            isGuest: false,
        };
        console.log('Creating session with data:', sessionData);
        await createSession(sessionData);

        // Clean up PKCE cookies
        await clearPKCECookies();

        return NextResponse.redirect(new URL('/dashboard', request.url));
    } catch (err) {
        const errorMessage = err instanceof Error ? err.message : String(err);
        console.error('Spotify OAuth callback error:', errorMessage);
        console.error('Full error:', err);
        return NextResponse.redirect(
            new URL(`/login?error=auth_failed&message=${encodeURIComponent(errorMessage)}`, request.url)
        );
    }
}
