'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';

function LoginContent() {
    const searchParams = useSearchParams();
    const error = searchParams.get('error');
    const isGuest = searchParams.get('guest') === 'true';
    const [loading, setLoading] = useState(false);
    const [guestLoading, setGuestLoading] = useState(false);

    const handleSpotifyLogin = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/auth/login');
            const data = await res.json();
            if (data.url) {
                window.location.href = data.url;
            } else {
                console.error('No auth URL returned:', data);
                setLoading(false);
            }
        } catch (err) {
            console.error('Login request failed:', err);
            setLoading(false);
        }
    };

    const handleGuestLogin = async () => {
        setGuestLoading(true);
        try {
            const res = await fetch('/api/auth/guest', { method: 'POST' });
            const data = await res.json();
            if (data.success) {
                window.location.href = '/dashboard';
            } else {
                console.error('Guest login failed:', data);
                setGuestLoading(false);
            }
        } catch (err) {
            console.error('Guest login request failed:', err);
            setGuestLoading(false);
        }
    };

    return (
        <main className="min-h-dvh flex items-center justify-center px-4">
            {/* Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-black via-[#121212] to-[#1a1a2e]" />

            <div className="relative z-10 w-full max-w-md animate-fade-in-scale">
                <div className="glass-strong rounded-3xl p-8 md:p-10">
                    {/* Header */}
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#1db954] mb-4">
                            <svg
                                viewBox="0 0 24 24"
                                fill="currentColor"
                                className="w-8 h-8 text-black"
                            >
                                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 14.36c-.2.3-.56.4-.86.2-2.36-1.44-5.34-1.76-8.84-.96-.34.08-.66-.14-.74-.46-.08-.34.14-.66.46-.74 3.84-.88 7.12-.5 9.78 1.1.3.18.38.56.2.86zm1.22-2.72c-.24.38-.74.5-1.1.24-2.7-1.66-6.82-2.14-10.02-1.18-.42.12-.86-.12-.98-.54-.12-.42.12-.86.54-.98 3.64-1.1 8.18-.56 11.3 1.34.36.24.48.74.26 1.12zm.1-2.82c-3.24-1.92-8.56-2.1-11.64-1.16-.5.14-1.02-.14-1.18-.64-.14-.5.14-1.02.64-1.18 3.54-1.08 9.42-.86 13.14 1.34.46.28.6.86.34 1.32-.28.44-.86.6-1.3.32z" />
                            </svg>
                        </div>
                        <h1 className="text-3xl font-bold mb-2">Welcome Back</h1>
                        <p className="text-[var(--text-secondary)]">
                            {isGuest
                                ? 'Try SpotWrapped with sample data'
                                : 'Sign in to see your Wrapped'}
                        </p>
                    </div>

                    {/* Error message */}
                    {error && (
                        <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center">
                            {error === 'access_denied'
                                ? 'You denied access. Please try again.'
                                : error === 'auth_failed'
                                    ? 'Authentication failed. Please try again.'
                                    : `Login error: ${error}`}
                        </div>
                    )}

                    {/* Login buttons */}
                    <div className="space-y-4">
                        <button
                            onClick={handleSpotifyLogin}
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-3 bg-[#1db954] hover:bg-[#1ed760] disabled:opacity-50 text-black font-bold text-lg px-6 py-4 rounded-full transition-all hover:scale-[1.02] active:scale-[0.98]"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                            ) : (
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="currentColor"
                                    className="w-5 h-5"
                                >
                                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 14.36c-.2.3-.56.4-.86.2-2.36-1.44-5.34-1.76-8.84-.96-.34.08-.66-.14-.74-.46-.08-.34.14-.66.46-.74 3.84-.88 7.12-.5 9.78 1.1.3.18.38.56.2.86zm1.22-2.72c-.24.38-.74.5-1.1.24-2.7-1.66-6.82-2.14-10.02-1.18-.42.12-.86-.12-.98-.54-.12-.42.12-.86.54-.98 3.64-1.1 8.18-.56 11.3 1.34.36.24.48.74.26 1.12zm.1-2.82c-3.24-1.92-8.56-2.1-11.64-1.16-.5.14-1.02-.14-1.18-.64-.14-.5.14-1.02.64-1.18 3.54-1.08 9.42-.86 13.14 1.34.46.28.6.86.34 1.32-.28.44-.86.6-1.3.32z" />
                                </svg>
                            )}
                            Continue with Spotify
                        </button>

                        <div className="flex items-center gap-4 my-2">
                            <div className="flex-1 h-px bg-white/10" />
                            <span className="text-sm text-[var(--text-muted)]">or</span>
                            <div className="flex-1 h-px bg-white/10" />
                        </div>

                        <button
                            onClick={handleGuestLogin}
                            disabled={guestLoading}
                            className="w-full flex items-center justify-center gap-3 text-white font-medium text-lg px-6 py-4 rounded-full border border-white/10 hover:border-white/20 hover:bg-white/5 transition-all disabled:opacity-50"
                        >
                            {guestLoading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                '👋'
                            )}
                            Continue as Guest
                        </button>
                    </div>

                    {/* Footer */}
                    <p className="mt-8 text-center text-xs text-[var(--text-muted)]">
                        We only read your listening data.{' '}
                        <br />
                        No playlists or account changes are made.
                    </p>
                </div>
            </div>
        </main>
    );
}

export default function LoginPage() {
    return (
        <Suspense
            fallback={
                <main className="min-h-dvh flex items-center justify-center">
                    <div className="w-8 h-8 border-2 border-[#1db954]/30 border-t-[#1db954] rounded-full animate-spin" />
                </main>
            }
        >
            <LoginContent />
        </Suspense>
    );
}
