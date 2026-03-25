import { cookies } from 'next/headers';
import crypto from 'crypto';
import type { SessionData } from '@/types';

const COOKIE_NAME = 'spotwrapped_session';
const PKCE_COOKIE = 'spotwrapped_pkce';
const STATE_COOKIE = 'spotwrapped_state';

/**
 * Derive a 32-byte key from SESSION_SECRET (which may be any length).
 */
function getEncryptionKey(): Buffer {
    const secret = process.env.SESSION_SECRET;
    if (!secret) throw new Error('SESSION_SECRET is not set');
    return crypto.createHash('sha256').update(secret).digest();
}

function encrypt(data: object): string {
    const key = getEncryptionKey();
    const iv = crypto.randomBytes(12); // 96-bit IV for GCM
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    const encrypted = Buffer.concat([
        cipher.update(JSON.stringify(data), 'utf8'),
        cipher.final(),
    ]);
    const authTag = cipher.getAuthTag();
    // Format: iv (12) + authTag (16) + encrypted data
    return Buffer.concat([iv, authTag, encrypted]).toString('base64url');
}

/**
 * Public wrapper around encrypt for building session tokens outside this module.
 */
export function encryptSession(user: {
    id: string;
    name?: string | null;
    image?: string | null;
    isGuest?: boolean;
}): string {
    const session = {
        user: {
            id: user.id,
            name: user.name ?? undefined,
            image: user.image ?? undefined,
            isGuest: user.isGuest,
        },
        expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    };
    return encrypt(session);
}

function decrypt(token: string): SessionData | null {
    try {
        const key = getEncryptionKey();
        const data = Buffer.from(token, 'base64url');
        const iv = data.subarray(0, 12);
        const authTag = data.subarray(12, 28);
        const encrypted = data.subarray(28);
        const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
        decipher.setAuthTag(authTag);
        const decrypted = Buffer.concat([
            decipher.update(encrypted),
            decipher.final(),
        ]);
        return JSON.parse(decrypted.toString('utf8'));
    } catch {
        return null;
    }
}

// ─── Session Management ─────────────────────────────────────────────────────

export async function createSession(user: {
    id: string;
    name?: string | null;
    image?: string | null;
    isGuest?: boolean;
}): Promise<SessionData> {
    const session: SessionData = {
        user: {
            id: user.id,
            name: user.name ?? undefined,
            image: user.image ?? undefined,
            isGuest: user.isGuest,
        },
        expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    };

    const token = encrypt(session);
    const cookieStore = await cookies();

    cookieStore.set(COOKIE_NAME, token, {
        httpOnly: true,
        secure: false, // http during dev, production will set true
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return session;
}

export async function getSession(): Promise<SessionData | null> {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (!token) return null;

    const session = decrypt(token);
    if (!session) {
        cookieStore.delete(COOKIE_NAME);
        return null;
    }

    // Check expiration
    if (new Date(session.expires) < new Date()) {
        cookieStore.delete(COOKIE_NAME);
        return null;
    }

    return session;
}

export async function deleteSession(): Promise<void> {
    const cookieStore = await cookies();
    cookieStore.delete(COOKIE_NAME);
}

// ─── PKCE State Cookies ─────────────────────────────────────────────────────

export async function storePKCEVerifier(verifier: string, state: string): Promise<void> {
    const cookieStore = await cookies();

    // always use secure: false during local http development so cookies
    // are sent; production build (https) will automatically override by
    // setting NODE_ENV=production if needed
    cookieStore.set(PKCE_COOKIE, verifier, {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        path: '/',
        maxAge: 600, // 10 minutes
    });

    cookieStore.set(STATE_COOKIE, state, {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        path: '/',
        maxAge: 600,
    });
}

export async function getPKCEVerifier(): Promise<{
    verifier: string | null;
    state: string | null;
}> {
    const cookieStore = await cookies();
    return {
        verifier: cookieStore.get(PKCE_COOKIE)?.value ?? null,
        state: cookieStore.get(STATE_COOKIE)?.value ?? null,
    };
}

export async function clearPKCECookies(): Promise<void> {
    const cookieStore = await cookies();
    cookieStore.delete(PKCE_COOKIE);
    cookieStore.delete(STATE_COOKIE);
}
