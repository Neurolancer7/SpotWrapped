import Link from 'next/link';

export default function Home() {
    return (
        <main className="min-h-dvh flex flex-col items-center justify-center relative overflow-hidden">
            {/* Background gradient orbs */}
            <div className="absolute top-1/4 -left-32 w-96 h-96 rounded-full bg-[#1db954]/20 blur-[120px] animate-float" />
            <div
                className="absolute bottom-1/4 -right-32 w-96 h-96 rounded-full bg-purple-600/20 blur-[120px] animate-float"
                style={{ animationDelay: '1.5s' }}
            />

            {/* Hero content */}
            <div className="relative z-10 text-center px-6 max-w-2xl animate-fade-in">
                {/* Logo / Icon */}
                <div className="mb-8 inline-flex items-center justify-center w-20 h-20 rounded-full bg-[#1db954] shadow-[var(--shadow-glow)]">
                    <svg
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="w-10 h-10 text-black"
                    >
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 14.36c-.2.3-.56.4-.86.2-2.36-1.44-5.34-1.76-8.84-.96-.34.08-.66-.14-.74-.46-.08-.34.14-.66.46-.74 3.84-.88 7.12-.5 9.78 1.1.3.18.38.56.2.86zm1.22-2.72c-.24.38-.74.5-1.1.24-2.7-1.66-6.82-2.14-10.02-1.18-.42.12-.86-.12-.98-.54-.12-.42.12-.86.54-.98 3.64-1.1 8.18-.56 11.3 1.34.36.24.48.74.26 1.12zm.1-2.82c-3.24-1.92-8.56-2.1-11.64-1.16-.5.14-1.02-.14-1.18-.64-.14-.5.14-1.02.64-1.18 3.54-1.08 9.42-.86 13.14 1.34.46.28.6.86.34 1.32-.28.44-.86.6-1.3.32z" />
                    </svg>
                </div>

                <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-4">
                    Spot
                    <span className="text-[#1db954]">Wrapped</span>
                </h1>

                <p className="text-lg md:text-xl text-[var(--text-secondary)] mb-10 max-w-lg mx-auto">
                    Your personalized Spotify year in review. Discover your top songs,
                    artists, genres, and listening habits in a beautiful, immersive
                    story.
                </p>

                {/* CTA Buttons */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <Link
                        href="/login"
                        className="inline-flex items-center gap-2 bg-[#1db954] hover:bg-[#1ed760] text-black font-bold text-lg px-8 py-4 rounded-full transition-all hover:scale-105 animate-pulse-glow"
                    >
                        <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 14.36c-.2.3-.56.4-.86.2-2.36-1.44-5.34-1.76-8.84-.96-.34.08-.66-.14-.74-.46-.08-.34.14-.66.46-.74 3.84-.88 7.12-.5 9.78 1.1.3.18.38.56.2.86zm1.22-2.72c-.24.38-.74.5-1.1.24-2.7-1.66-6.82-2.14-10.02-1.18-.42.12-.86-.12-.98-.54-.12-.42.12-.86.54-.98 3.64-1.1 8.18-.56 11.3 1.34.36.24.48.74.26 1.12zm.1-2.82c-3.24-1.92-8.56-2.1-11.64-1.16-.5.14-1.02-.14-1.18-.64-.14-.5.14-1.02.64-1.18 3.54-1.08 9.42-.86 13.14 1.34.46.28.6.86.34 1.32-.28.44-.86.6-1.3.32z" />
                        </svg>
                        Login with Spotify
                    </Link>

                    <Link
                        href="/login?guest=true"
                        className="inline-flex items-center gap-2 text-[var(--text-secondary)] hover:text-white font-medium text-lg px-8 py-4 rounded-full border border-white/10 hover:border-white/20 hover:bg-white/5 transition-all"
                    >
                        Try as Guest
                    </Link>
                </div>

                {/* Feature highlights */}
                <div className="mt-16 grid grid-cols-3 gap-6 max-w-md mx-auto">
                    {[
                        { icon: '🎵', label: 'Top Songs' },
                        { icon: '🎤', label: 'Top Artists' },
                        { icon: '📊', label: 'Stats' },
                    ].map(({ icon, label }) => (
                        <div key={label} className="text-center">
                            <div className="text-2xl mb-2">{icon}</div>
                            <div className="text-sm text-[var(--text-muted)]">{label}</div>
                        </div>
                    ))}
                </div>
            </div>
        </main>
    );
}
