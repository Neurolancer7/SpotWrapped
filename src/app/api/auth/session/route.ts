import { NextResponse } from 'next/server';
import { getSession, deleteSession } from '@/lib/auth';

/**
 * GET /api/auth/session — return current session info
 */
export async function GET() {
    const session = await getSession();

    if (!session) {
        return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    return NextResponse.json({
        authenticated: true,
        user: session.user,
        expires: session.expires,
    });
}

/**
 * DELETE /api/auth/session — logout (clear session cookie)
 */
export async function DELETE() {
    await deleteSession();
    return NextResponse.json({ success: true });
}
