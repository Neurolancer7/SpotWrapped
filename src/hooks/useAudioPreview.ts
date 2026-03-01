'use client';

import { useCallback, useRef, useState } from 'react';

interface UseAudioPreviewOptions {
    /** Volume level 0-1 */
    volume?: number;
    /** Fade duration in ms */
    fadeDuration?: number;
}

/**
 * Hook for playing 30-second Spotify audio previews with volume fade.
 * TODO: Enhance with crossfade between tracks.
 */
export function useAudioPreview({
    volume = 0.5,
    fadeDuration = 500,
}: UseAudioPreviewOptions = {}) {
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentUrl, setCurrentUrl] = useState<string | null>(null);

    const play = useCallback(
        async (previewUrl: string) => {
            // Stop current audio if playing
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current = null;
            }

            const audio = new Audio(previewUrl);
            audio.volume = 0;
            audioRef.current = audio;
            setCurrentUrl(previewUrl);

            try {
                await audio.play();
                setIsPlaying(true);

                // Fade in
                const steps = 20;
                const stepDuration = fadeDuration / steps;
                for (let i = 1; i <= steps; i++) {
                    await new Promise((r) => setTimeout(r, stepDuration));
                    audio.volume = (i / steps) * volume;
                }
            } catch (err) {
                console.error('Audio preview playback failed:', err);
                setIsPlaying(false);
            }

            audio.onended = () => {
                setIsPlaying(false);
                setCurrentUrl(null);
            };
        },
        [volume, fadeDuration]
    );

    const stop = useCallback(async () => {
        if (!audioRef.current) return;

        const audio = audioRef.current;

        // Fade out
        const steps = 10;
        const stepDuration = fadeDuration / steps;
        for (let i = steps - 1; i >= 0; i--) {
            await new Promise((r) => setTimeout(r, stepDuration));
            audio.volume = (i / steps) * volume;
        }

        audio.pause();
        audioRef.current = null;
        setIsPlaying(false);
        setCurrentUrl(null);
    }, [volume, fadeDuration]);

    return { play, stop, isPlaying, currentUrl };
}
