// ─── Spotify API Types ──────────────────────────────────────────────────────

export interface SpotifyTokens {
    access_token: string;
    refresh_token?: string;
    token_type: string;
    expires_in: number;
    scope: string;
}

export interface SpotifyProfile {
    id: string;
    display_name: string;
    email: string;
    images: Array<{ url: string; height: number; width: number }>;
    product: string;
    country: string;
    followers: { total: number };
}

export interface SpotifyTrack {
    id: string;
    name: string;
    artists: Array<{ id: string; name: string }>;
    album: {
        id: string;
        name: string;
        images: Array<{ url: string; height: number; width: number }>;
    };
    duration_ms: number;
    preview_url: string | null;
    external_urls: { spotify: string };
    popularity: number;
}

export interface SpotifyArtist {
    id: string;
    name: string;
    genres: string[];
    images: Array<{ url: string; height: number; width: number }>;
    popularity: number;
    followers: { total: number };
    external_urls: { spotify: string };
}

export interface SpotifyAlbum {
    id: string;
    name: string;
    artists: Array<{ id: string; name: string }>;
    images: Array<{ url: string; height: number; width: number }>;
    release_date: string;
    total_tracks: number;
}

// ─── Wrapped Data Types ─────────────────────────────────────────────────────

export interface WrappedData {
    year: number;
    totalMinutes: number;
    topTracks: SpotifyTrack[];
    topArtists: SpotifyArtist[];
    topAlbums: SpotifyAlbum[];
    topGenres: Array<{ name: string; count: number }>;
    listeningAge: string;
    wrappedClub: WrappedClub;
}

export interface WrappedClub {
    name: string;
    role: 'Recruiter' | 'Leader' | 'Curator' | 'Explorer' | 'Devotee';
    description: string;
    color: string;
}

// ─── Story Types ────────────────────────────────────────────────────────────

export interface StorySlideData {
    id: string;
    title: string;
    type:
    | 'minutes'
    | 'top-songs'
    | 'top-artists'
    | 'top-albums'
    | 'top-genres'
    | 'listening-age'
    | 'wrapped-club'
    | 'expanded-stats'
    | 'share';
    gradient: string;
}

// ─── Session Types ──────────────────────────────────────────────────────────

export interface SessionData {
    user: {
        id: string;
        name?: string;
        image?: string;
        isGuest?: boolean;
    };
    expires: string;
}

// ─── Streaming History (JSON Upload) ────────────────────────────────────────

export interface StreamingHistoryEntry {
    ts: string; // ISO timestamp
    master_metadata_track_name?: string;
    master_metadata_album_artist_name?: string;
    master_metadata_album_album_name?: string;
    ms_played: number;
    spotify_track_uri?: string;
    reason_start?: string;
    reason_end?: string;
    episode_name?: string; // Skip if present (podcast)
}

export interface WrappedStats {
    year: number;
    totalMinutes: number;
    totalSongsPlayed: number;
    topArtists: Array<{
        name: string;
        minutes: number;
        playCount: number;
    }>;
    topTracks: Array<{
        name: string;
        artist: string;
        minutes: number;
        playCount: number;
    }>;
    mostListenedMonth?: string;
}

