import { redirect } from 'next/navigation';
import { getSession, deleteSession } from '@/lib/auth';
import Link from 'next/link';

export default async function Dashboard() {
    const session = await getSession();

    if (!session) {
        redirect('/login');
    }

    return (
        <main className="min-h-dvh bg-gradient-to-b from-[#121212] to-black">
            {/* Top bar */}
            <header className="flex items-center justify-between px-6 py-4 border-b border-white/5">
                <Link href="/" className="text-xl font-bold">
                    Spot<span className="text-[#1db954]">Wrapped</span>
                </Link>
                <form
                    action={async () => {
                        'use server';
                        await deleteSession();
                        redirect('/');
                    }}
                >
                    <button
                        type="submit"
                        className="text-sm text-[var(--text-secondary)] hover:text-white transition-colors"
                    >
                        Log out
                    </button>
                </form>
            </header>

            {/* Dashboard content */}
            <div className="max-w-4xl mx-auto px-6 py-12">
                {/* Profile section */}
                <div className="flex items-center gap-6 mb-12 animate-fade-in">
                    {session.user.image ? (
                        <img
                            src={session.user.image}
                            alt={session.user.name ?? 'Profile'}
                            className="w-20 h-20 rounded-full border-2 border-[#1db954]"
                        />
                    ) : (
                        <div className="w-20 h-20 rounded-full bg-[var(--surface)] flex items-center justify-center text-3xl">
                            🎵
                        </div>
                    )}
                    <div>
                        <h1 className="text-3xl font-bold">
                            Welcome, {session.user.name ?? 'Music Lover'}!
                        </h1>
                        <p className="text-[var(--text-secondary)] mt-1">
                            {session.user.isGuest
                                ? 'Guest mode — upload your data to get started'
                                : 'Your Spotify account is connected'}
                        </p>
                    </div>
                </div>

                {/* Action cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* View Wrapped */}
                    <Link
                        href="/wrapped/2025"
                        className="group glass rounded-2xl p-8 hover:bg-white/[0.08] transition-all hover:scale-[1.02]"
                    >
                        <div className="text-4xl mb-4">🎁</div>
                        <h2 className="text-xl font-bold mb-2 group-hover:text-[#1db954] transition-colors">
                            Your 2025 Wrapped
                        </h2>
                        <p className="text-[var(--text-secondary)] text-sm">
                            See your top songs, artists, genres, and listening stats in an
                            immersive story experience.
                        </p>
                        <div className="mt-4 inline-flex items-center gap-1 text-[#1db954] text-sm font-medium">
                            View story →
                        </div>
                    </Link>

                    {/* Upload data */}
                    <Link
                        href="/wrapped"
                        className="group glass rounded-2xl p-8 hover:bg-white/[0.08] transition-all hover:scale-[1.02]"
                    >
                        <div className="text-4xl mb-4">📤</div>
                        <h2 className="text-xl font-bold mb-2 group-hover:text-[#1db954] transition-colors">
                            Upload Listening Data
                        </h2>
                        <p className="text-[var(--text-secondary)] text-sm">
                            Upload your Spotify StreamingHistory JSON files for extended
                            stats and deeper analysis.
                        </p>
                        <div className="mt-4 inline-flex items-center gap-1 text-[#1db954] text-sm font-medium">
                            Get started →
                        </div>
                    </Link>

                    {/* Account settings */}
                    <div className="glass rounded-2xl p-8 opacity-60">
                        <div className="text-4xl mb-4">⚙️</div>
                        <h2 className="text-xl font-bold mb-2">Account Settings</h2>
                        <p className="text-[var(--text-secondary)] text-sm">
                            Manage linked Spotify accounts, privacy settings, and data
                            deletion.
                        </p>
                        <div className="mt-4 inline-flex items-center gap-1 text-[var(--text-muted)] text-sm">
                            Coming soon
                        </div>
                    </div>

                    {/* Share */}
                    <div className="glass rounded-2xl p-8 opacity-60">
                        <div className="text-4xl mb-4">🔗</div>
                        <h2 className="text-xl font-bold mb-2">Share Your Wrapped</h2>
                        <p className="text-[var(--text-secondary)] text-sm">
                            Save story slides as images and share on social media with
                            one click.
                        </p>
                        <div className="mt-4 inline-flex items-center gap-1 text-[var(--text-muted)] text-sm">
                            Coming soon
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}
