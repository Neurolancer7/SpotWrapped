import { NextResponse } from 'next/server';
import { createSession } from '@/lib/auth';
import crypto from 'crypto';

/**
 * POST /api/auth/guest
 * Creates a guest user with a session (no database).
 * Guest sessions are ephemeral — stored only in the encrypted cookie.
 */
export async function POST() {
    try {
        const guestId = crypto.randomUUID();

        // Create encrypted session cookie (no DB)
        await createSession({
            id: guestId,
            name: 'Guest User',
            isGuest: true,
        });

        return NextResponse.json({ success: true, userId: guestId });
    } catch (error) {
        console.error('Guest login failed:', error);
        return NextResponse.json(
            { error: 'Failed to create guest session' },
            { status: 500 }
        );
    }
}
