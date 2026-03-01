import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
    subsets: ['latin'],
    display: 'swap',
    variable: '--font-inter',
});

export const metadata: Metadata = {
    title: 'SpotWrapped – Your Spotify Year in Review',
    description:
        'See your personalized Spotify listening stats in a beautiful, immersive story format.',
    openGraph: {
        title: 'SpotWrapped – Your Spotify Year in Review',
        description:
            'Discover your top songs, artists, genres, and more in an interactive wrapped experience.',
        type: 'website',
    },
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" className={`dark ${inter.variable}`}>
            <body className="font-sans antialiased">{children}</body>
        </html>
    );
}
