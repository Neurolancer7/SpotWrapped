import { cn } from '@/lib/utils';

interface StorySlideProps {
    children: React.ReactNode;
    gradient?: string;
    className?: string;
}

export function StorySlide({
    children,
    gradient = 'bg-gradient-to-br from-purple-900 to-indigo-900',
    className,
}: StorySlideProps) {
    return (
        <section
            className={cn('story-slide px-6 text-center', gradient, className)}
        >
            <div className="max-w-lg w-full animate-fade-in">{children}</div>
        </section>
    );
}
