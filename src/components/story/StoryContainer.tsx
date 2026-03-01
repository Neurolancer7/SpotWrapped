'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

interface StoryContainerProps {
    children: React.ReactNode;
}

export function StoryContainer({ children }: StoryContainerProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [currentSlide, setCurrentSlide] = useState(0);
    const childCount =
        Array.isArray(children) ? children.length : children ? 1 : 0;

    // Keyboard navigation
    const handleKeyDown = useCallback(
        (e: KeyboardEvent) => {
            const container = containerRef.current;
            if (!container) return;

            if (e.key === 'ArrowDown' || e.key === ' ') {
                e.preventDefault();
                const next = Math.min(currentSlide + 1, childCount - 1);
                container.children[next]?.scrollIntoView({ behavior: 'smooth' });
                setCurrentSlide(next);
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                const prev = Math.max(currentSlide - 1, 0);
                container.children[prev]?.scrollIntoView({ behavior: 'smooth' });
                setCurrentSlide(prev);
            }
        },
        [currentSlide, childCount]
    );

    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleKeyDown]);

    // Track current slide via IntersectionObserver
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const index = Array.from(container.children).indexOf(
                            entry.target as HTMLElement
                        );
                        if (index >= 0) setCurrentSlide(index);
                    }
                });
            },
            { root: container, threshold: 0.5 }
        );

        Array.from(container.children).forEach((child) => observer.observe(child));

        return () => observer.disconnect();
    }, [childCount]);

    return (
        <div className="relative">
            {/* Progress dots */}
            <div className="fixed right-4 top-1/2 -translate-y-1/2 z-50 flex flex-col gap-2">
                {Array.from({ length: childCount }).map((_, i) => (
                    <button
                        key={i}
                        onClick={() => {
                            containerRef.current?.children[i]?.scrollIntoView({
                                behavior: 'smooth',
                            });
                        }}
                        className={`w-2 h-2 rounded-full transition-all ${i === currentSlide
                                ? 'bg-white scale-150'
                                : 'bg-white/30 hover:bg-white/50'
                            }`}
                        aria-label={`Go to slide ${i + 1}`}
                    />
                ))}
            </div>

            {/* Slide counter */}
            <div className="fixed top-4 right-4 z-50 text-sm text-white/50 font-mono">
                {currentSlide + 1} / {childCount}
            </div>

            {/* Slides */}
            <div
                ref={containerRef}
                className="story-container"
                role="region"
                aria-label="Wrapped story slides"
            >
                {children}
            </div>
        </div>
    );
}
