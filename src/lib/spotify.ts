import crypto from 'crypto';
import type { SpotifyTokens, SpotifyProfile, SpotifyTrack, SpotifyArtist } from '@/types';

// ─── PKCE Helpers ───────────────────────────────────────────────────────────

export function generateCodeVerifier(): string {
    return crypto.randomBytes(32).toString('base64url');
}

export function generateCodeChallenge(verifier: string): string {
    return crypto.createHash('sha256').update(verifier).digest('base64url');
}

// ─── Auth URL ───────────────────────────────────────────────────────────────

const SCOPES = [
    'user-read-private',
    'user-read-email',
    'user-top-read',
    'user-read-recently-played',
].join(' ');

export function buildAuthUrl(codeChallenge: string, state: string): string {
    const params = new URLSearchParams({
        client_id: process.env.SPOTIFY_CLIENT_ID!,
        response_type: 'code',
        redirect_uri: process.env.SPOTIFY_REDIRECT_URI!,
        scope: SCOPES,
        code_challenge_method: 'S256',
        code_challenge: codeChallenge,
        state,
    });

    return `https://accounts.spotify.com/authorize?${params.toString()}`;
}

// ─── Token Exchange ─────────────────────────────────────────────────────────

export async function exchangeCodeForTokens(
    code: string,
    verifier: string
): Promise<SpotifyTokens> {
    const body = new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: process.env.SPOTIFY_REDIRECT_URI!,
        client_id: process.env.SPOTIFY_CLIENT_ID!,
        code_verifier: verifier,
    });

    const res = await fetch('https://accounts.spotify.com/api/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
    });

    if (!res.ok) {
        const error = await res.text();
        throw new Error(`Token exchange failed: ${error}`);
    }

    return res.json();
}

export async function refreshAccessToken(refreshToken: string): Promise<SpotifyTokens> {
    const body = new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: refreshToken,
        client_id: process.env.SPOTIFY_CLIENT_ID!,
    });

    const res = await fetch('https://accounts.spotify.com/api/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
    });

    if (!res.ok) {
        throw new Error('Token refresh failed');
    }

    return res.json();
}

// ─── Spotify API Wrappers ───────────────────────────────────────────────────

async function spotifyFetch<T>(endpoint: string, accessToken: string): Promise<T> {
    const res = await fetch(`https://api.spotify.com/v1${endpoint}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!res.ok) {
        throw new Error(`Spotify API error: ${res.status} ${res.statusText}`);
    }

    return res.json();
}

export async function getSpotifyProfile(accessToken: string): Promise<SpotifyProfile> {
    return spotifyFetch<SpotifyProfile>('/me', accessToken);
}

export async function getTopTracks(
    accessToken: string,
    timeRange: 'short_term' | 'medium_term' | 'long_term' = 'medium_term',
    limit: number = 20
): Promise<{ items: SpotifyTrack[] }> {
    return spotifyFetch(`/me/top/tracks?time_range=${timeRange}&limit=${limit}`, accessToken);
}

export async function getTopArtists(
    accessToken: string,
    timeRange: 'short_term' | 'medium_term' | 'long_term' = 'medium_term',
    limit: number = 20
): Promise<{ items: SpotifyArtist[] }> {
    return spotifyFetch(`/me/top/artists?time_range=${timeRange}&limit=${limit}`, accessToken);
}
