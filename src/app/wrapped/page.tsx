'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { UploadArea } from '@/components/UploadArea';
import type { WrappedStats } from '@/types';

export default function WrappedPage() {
  const [stats, setStats] = useState<WrappedStats | null>(null);

  // If stats are loaded, show the results view
  if (stats) {
    return <StatsDisplay stats={stats} onReset={() => setStats(null)} />;
  }

  // Show upload area
  return (
    <main className="min-h-dvh bg-gradient-to-br from-black via-[#0a0a0a] to-[#1a1a2e] text-white flex items-center justify-center px-4 py-8">
      {/* Animated background gradients */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-96 h-96 bg-green-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl animate-pulse" />
      </div>

      {/* Content */}
      <div className="relative z-10 w-full">
        <UploadArea onSuccess={setStats} />
      </div>
    </main>
  );
}

// ─── Stats Display Component ─────────────────────────────────────────────────
interface StatsDisplayProps {
  stats: WrappedStats;
  onReset: () => void;
}

const StatsDisplay = ({ stats, onReset }: StatsDisplayProps) => {
  return (
    <main
      data-scroll-to-stats
      className="min-h-dvh bg-gradient-to-br from-black via-[#0a0a0a] to-[#1a1a2e] text-white overflow-hidden"
    >
      {/* Animated background gradients */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-96 h-96 bg-green-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl animate-pulse" />
      </div>

      <div className="relative z-10 min-h-dvh flex flex-col items-center justify-center px-4 py-16">
        {/* Year Header */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h1 className="text-6xl md:text-8xl font-black mb-2 bg-gradient-to-r from-green-400 to-emerald-500 bg-clip-text text-transparent">
            {stats.year}
          </h1>
          <p className="text-2xl md:text-3xl font-bold text-white mb-4">
            Your Spotify Wrapped
          </p>
          <p className="text-lg text-gray-400">
            Here&apos;s what you listened to this year
          </p>
        </motion.div>

        {/* Total Minutes Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="w-full max-w-2xl mb-12"
        >
          <div className="glass-strong rounded-3xl p-12 text-center backdrop-blur-lg bg-white/5 border border-white/10">
            <p className="text-gray-300 text-lg mb-2">Total Minutes Listening</p>
            <p className="text-7xl font-black text-green-400 mb-2">
              {stats.totalMinutes.toLocaleString()}
            </p>
            <p className="text-gray-400">
              That&apos;s {Math.floor(stats.totalMinutes / 60 / 24)} days of music
            </p>
          </div>
        </motion.div>

        {/* Top Artists */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="w-full max-w-4xl mb-12"
        >
          <h2 className="text-3xl font-bold mb-6 text-white">Top Artists</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {stats.topArtists.map((artist, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.2 + idx * 0.05 }}
                className="glass-strong rounded-2xl p-6 backdrop-blur-lg bg-white/5 border border-white/10 hover:border-green-500/50 transition-all hover:bg-white/10"
              >
                <div className="flex items-start justify-between mb-3">
                  <p className="text-2xl font-bold text-white">{idx + 1}</p>
                  <span className="text-xs px-3 py-1 rounded-full bg-green-500/20 text-green-300">
                    #{idx + 1}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-white mb-2">
                  {artist.name}
                </h3>
                <div className="space-y-1 text-sm text-gray-300">
                  <p>{artist.minutes.toLocaleString()} minutes listened</p>
                  <p>{artist.playCount} plays</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Top Tracks */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="w-full max-w-4xl mb-12"
        >
          <h2 className="text-3xl font-bold mb-6 text-white">Top Tracks</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {stats.topTracks.map((track, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.3 + idx * 0.05 }}
                className="glass-strong rounded-2xl p-6 backdrop-blur-lg bg-white/5 border border-white/10 hover:border-green-500/50 transition-all hover:bg-white/10"
              >
                <div className="flex items-start justify-between mb-3">
                  <p className="text-2xl font-bold text-white">{idx + 1}</p>
                  <span className="text-xs px-3 py-1 rounded-full bg-green-500/20 text-green-300">
                    #{idx + 1}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-white mb-1">
                  {track.name}
                </h3>
                <p className="text-sm text-gray-400 mb-3">{track.artist}</p>
                <div className="space-y-1 text-sm text-gray-300">
                  <p>{track.minutes.toLocaleString()} minutes listened</p>
                  <p>{track.playCount} plays</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Most Listened Month */}
        {stats.mostListenedMonth && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="w-full max-w-2xl mb-12"
          >
            <div className="glass-strong rounded-2xl p-8 backdrop-blur-lg bg-white/5 border border-white/10">
              <p className="text-gray-300 text-sm mb-2">Most Listened Month</p>
              <p className="text-3xl font-bold text-green-400">
                {stats.mostListenedMonth}
              </p>
            </div>
          </motion.div>
        )}

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="flex flex-col sm:flex-row gap-4 mt-8"
        >
          <motion.button
            onClick={onReset}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-8 py-4 rounded-full bg-green-500 hover:bg-green-600 text-black font-bold text-lg transition-colors"
          >
            Analyze Different Data
          </motion.button>
        </motion.div>
      </div>
    </main>
  );
};
