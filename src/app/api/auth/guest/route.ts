import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createSession } from '@/lib/auth';
import crypto from 'crypto';

/**
 * POST /api/auth/guest
 * Creates a guest user with a session (no Spotify account).
 * Guest sessions are ephemeral — data is not persisted long-term.
 */
export async function POST() {
    try {
        // Create a guest user in the database
        const guestId = crypto.randomUUID();
        const user = await prisma.user.create({
            data: {
                id: guestId,
                name: 'Guest User',
                isGuest: true,
            },
        });

        // Create encrypted session cookie
        await createSession({
            id: user.id,
            name: user.name,
            isGuest: true,
        });

        return NextResponse.json({ success: true, userId: user.id });
    } catch (error) {
        console.error('Guest login failed:', error);
        return NextResponse.json(
            { error: 'Failed to create guest session' },
            { status: 500 }
        );
    }
}
