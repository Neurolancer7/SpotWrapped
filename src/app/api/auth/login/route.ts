import { NextResponse } from 'next/server';
import crypto from 'crypto';
import {
    generateCodeVerifier,
    generateCodeChallenge,
    buildAuthUrl,
} from '@/lib/spotify';
import { pkceStore } from '@/lib/pkce-store';

/**
 * GET /api/auth/login
 * Generates PKCE verifier/challenge, stores verifier server-side
 * (keyed by the random `state`), and redirects to Spotify.
 *
 * Cookies are NOT used for the PKCE verifier because `sameSite: lax`
 * cookies are often not sent by browsers on the redirect back from
 * the cross-site Spotify authorization page (especially on Chrome).
 * The `state` parameter survives the round-trip in the URL query string.
 */
export async function GET() {
    try {
        const verifier = generateCodeVerifier();
        const challenge = generateCodeChallenge(verifier);
        const state = crypto.randomBytes(16).toString('hex');

        // Store verifier server-side, keyed by state
        pkceStore.set(state, verifier);

        const redirectUri = process.env.SPOTIFY_REDIRECT_URI;
        console.log('Generating login url with redirect URI:', redirectUri);
        console.log('Stored PKCE verifier for state:', state);

        const authUrl = buildAuthUrl(challenge, state);
        return NextResponse.redirect(authUrl);
    } catch (error) {
        console.error('Login URL generation failed:', error);
        return NextResponse.redirect(
            new URL('/login?error=login_init_failed', process.env.NEXT_PUBLIC_APP_URL || 'http://127.0.0.1:3000')
        );
    }
}
