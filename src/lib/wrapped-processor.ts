import type { StreamingHistoryEntry, WrappedStats } from '@/types';

const MIN_PLAY_TIME_MS = 30000; // 30 seconds

/**
 * Parse a single Spotify Streaming History JSON file
 */
export function parseStreamingHistory(jsonText: string): StreamingHistoryEntry[] {
    try {
        const data = JSON.parse(jsonText);
        // Handle both array format and single object
        return Array.isArray(data) ? data : [data];
    } catch (error) {
        throw new Error(`Failed to parse JSON: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

/**
 * Extract the most common year from streaming history entries
 * Returns the year with the most entries, or current year as fallback
 */
export function extractYearFromEntries(entries: StreamingHistoryEntry[]): number {
    if (entries.length === 0) {
        return new Date().getFullYear();
    }

    const yearCounts = new Map<number, number>();
    
    for (const entry of entries) {
        try {
            const date = new Date(entry.ts);
            const year = date.getFullYear();
            yearCounts.set(year, (yearCounts.get(year) || 0) + 1);
        } catch {
            // Skip invalid dates
        }
    }

    if (yearCounts.size === 0) {
        return new Date().getFullYear();
    }

    // Return the year with the most entries
    let maxYear = Array.from(yearCounts.entries())[0][0];
    let maxCount = yearCounts.get(maxYear) || 0;

    for (const [year, count] of yearCounts.entries()) {
        if (count > maxCount) {
            maxCount = count;
            maxYear = year;
        }
    }

    return maxYear;
}

/**
 * Filter valid listening entries:
 * - Skip podcasts (episode_name present)
 * - Skip very short plays (< 30 seconds)
 * - Skip entries with no track name
 */
function isValidEntry(entry: StreamingHistoryEntry): boolean {
    // Skip if podcast
    if (entry.episode_name) return false;
    // Skip if too short
    if (entry.ms_played < MIN_PLAY_TIME_MS) return false;
    // Skip if no track info
    if (!entry.master_metadata_track_name) return false;
    return true;
}

/**
 * Compute wrapped stats from combined streaming history
 */
export function computeWrappedStats(allEntries: StreamingHistoryEntry[]): WrappedStats {
    // Extract the year first
    const year = extractYearFromEntries(allEntries);

    // Filter valid entries
    const validEntries = allEntries.filter(isValidEntry);

    if (validEntries.length === 0) {
        return {
            year,
            totalMinutes: 0,
            totalSongsPlayed: 0,
            topArtists: [],
            topTracks: [],
        };
    }

    // Compute total minutes and song count
    const totalMinutes = Math.floor(validEntries.reduce((sum, e) => sum + e.ms_played, 0) / 60000);
    const totalSongsPlayed = validEntries.length;

    // Aggregate artists
    const artistMap = new Map<string, { minutes: number; playCount: number }>();
    validEntries.forEach((entry) => {
        const artist = entry.master_metadata_album_artist_name || 'Unknown';
        const playtime = entry.ms_played;
        const current = artistMap.get(artist) || { minutes: 0, playCount: 0 };
        artistMap.set(artist, {
            minutes: current.minutes + playtime,
            playCount: current.playCount + 1,
        });
    });

    // Aggregate tracks
    const trackMap = new Map<
        string,
        {
            minutes: number;
            playCount: number;
            artist: string;
        }
    >();
    validEntries.forEach((entry) => {
        const trackKey = `${entry.master_metadata_track_name}||${entry.master_metadata_album_artist_name}`;
        const playtime = entry.ms_played;
        const current = trackMap.get(trackKey);
        trackMap.set(trackKey, {
            minutes: (current?.minutes || 0) + playtime,
            playCount: (current?.playCount || 0) + 1,
            artist: entry.master_metadata_album_artist_name || 'Unknown',
        });
    });

    // Top 5 artists by total minutes
    const topArtists = Array.from(artistMap.entries())
        .map(([name, { minutes, playCount }]) => ({
            name,
            minutes: Math.floor(minutes / 60000),
            playCount,
        }))
        .sort((a, b) => b.minutes - a.minutes)
        .slice(0, 5);

    // Top 5 tracks by total minutes
    const topTracks = Array.from(trackMap.entries())
        .map(([key, { minutes, playCount, artist }]) => {
            const trackName = key.split('||')[0];
            return {
                name: trackName,
                artist,
                minutes: Math.floor(minutes / 60000),
                playCount,
            };
        })
        .sort((a, b) => b.minutes - a.minutes)
        .slice(0, 5);

    // Most listened month (optional)
    const monthMap = new Map<string, number>();
    validEntries.forEach((entry) => {
        try {
            const date = new Date(entry.ts);
            const monthKey = date.toLocaleString('en-US', { month: 'long', year: 'numeric' });
            monthMap.set(monthKey, (monthMap.get(monthKey) || 0) + entry.ms_played);
        } catch {
            // Skip invalid dates
        }
    });

    let mostListenedMonth: string | undefined;
    if (monthMap.size > 0) {
        mostListenedMonth = Array.from(monthMap.entries()).sort((a, b) => b[1] - a[1])[0][0];
    }

    return {
        year,
        totalMinutes,
        totalSongsPlayed,
        topArtists,
        topTracks,
        mostListenedMonth,
    };
}
