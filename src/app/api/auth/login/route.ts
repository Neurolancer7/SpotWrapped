import { NextResponse } from 'next/server';
import crypto from 'crypto';
import {
    generateCodeVerifier,
    generateCodeChallenge,
    buildAuthUrl,
} from '@/lib/spotify';
import { storePKCEVerifier } from '@/lib/auth';

/**
 * GET /api/auth/login
 * Generates PKCE verifier/challenge, stores verifier in cookie,
 * and returns the Spotify authorization URL.
 */
export async function GET() {
    try {
        const verifier = generateCodeVerifier();
        const challenge = generateCodeChallenge(verifier);
        const state = crypto.randomBytes(16).toString('hex');

        // Log the redirect URI we're using (helps debug PKCE cookie mismatch)
        const redirectUri = process.env.SPOTIFY_REDIRECT_URI;
        console.log('Generating login url with redirect URI:', redirectUri);

        // Store verifier + state in httpOnly cookies for the callback
        await storePKCEVerifier(verifier, state);

        const url = buildAuthUrl(challenge, state);

        return NextResponse.json({ url });
    } catch (error) {
        console.error('Login URL generation failed:', error);
        return NextResponse.json(
            { error: 'Failed to generate login URL' },
            { status: 500 }
        );
    }
}
