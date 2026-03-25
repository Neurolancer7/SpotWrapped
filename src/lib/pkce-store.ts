/**
 * In-memory PKCE verifier store, keyed by the OAuth `state` parameter.
 *
 * Why not cookies?
 *   Cookies set during a redirect to a cross-site origin (Spotify) are
 *   frequently NOT sent back by the browser on the return redirect.
 *   Chrome treats the Spotify→our-site redirect as a cross-site request
 *   and withholds `sameSite: lax` cookies (and `sameSite: none` requires
 *   HTTPS / Secure flag, which we don't have in local dev).
 *
 * The `state` parameter is passed through the Spotify redirect URL and
 * is always available on the callback, so we use it as a lookup key.
 *
 * Entries auto-expire after 10 minutes.
 */

const EXPIRY_MS = 10 * 60 * 1000; // 10 minutes

interface PkceEntry {
    verifier: string;
    createdAt: number;
}

const store = new Map<string, PkceEntry>();

export const pkceStore = {
    /** Store a verifier keyed by state. */
    set(state: string, verifier: string): void {
        // Garbage-collect expired entries on each write
        const now = Date.now();
        for (const [key, entry] of store) {
            if (now - entry.createdAt > EXPIRY_MS) {
                store.delete(key);
            }
        }
        store.set(state, { verifier, createdAt: now });
    },

    /**
     * Retrieve and delete the verifier for the given state.
     * Returns `null` if not found or expired.
     */
    consume(state: string): string | null {
        const entry = store.get(state);
        if (!entry) return null;

        store.delete(state);

        if (Date.now() - entry.createdAt > EXPIRY_MS) {
            return null; // expired
        }

        return entry.verifier;
    },
};
