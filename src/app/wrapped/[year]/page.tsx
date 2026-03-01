import { StoryContainer } from '@/components/story/StoryContainer';
import { StorySlide } from '@/components/story/StorySlide';

const STORY_SLIDES = [
    {
        title: '🎧 Your Year in Music',
        subtitle: 'Let\'s dive into your 2025 listening journey',
        gradient: 'bg-gradient-to-br from-[#1a1a2e] to-[#16213e]',
    },
    {
        title: '⏱️ Minutes Listened',
        subtitle: 'You spent a lot of time with music this year',
        gradient: 'bg-gradient-to-br from-purple-900 to-indigo-900',
    },
    {
        title: '🎵 Top Songs',
        subtitle: 'The tracks you had on repeat',
        gradient: 'bg-gradient-to-br from-[#9d174d] to-[#ec4899]',
    },
    {
        title: '🎤 Top Artists',
        subtitle: 'The artists who defined your year',
        gradient: 'bg-gradient-to-br from-[#065f46] to-[#059669]',
    },
    {
        title: '💿 Top Albums',
        subtitle: 'The albums you couldn\'t stop playing',
        gradient: 'bg-gradient-to-br from-[#9a3412] to-[#ea580c]',
    },
    {
        title: '🎸 Top Genres',
        subtitle: 'Your musical palette this year',
        gradient: 'bg-gradient-to-br from-[#1e3a5f] to-[#2563eb]',
    },
    {
        title: '📅 Your Listening Age',
        subtitle: 'What era does your music belong to?',
        gradient: 'bg-gradient-to-br from-[#134e4a] to-[#14b8a6]',
    },
    {
        title: '🏆 Wrapped Club',
        subtitle: 'Your listening personality revealed',
        gradient: 'bg-gradient-to-br from-[#7f1d1d] to-[#dc2626]',
    },
    {
        title: '📊 Your Stats',
        subtitle: 'The numbers behind your year',
        gradient: 'bg-gradient-to-br from-[#312e81] to-[#6366f1]',
    },
    {
        title: '🔗 Share Your Wrapped',
        subtitle: 'Show the world your music taste',
        gradient: 'bg-gradient-to-br from-[#1db954] to-[#065f46]',
    },
] as const;

interface WrappedStoryProps {
    params: Promise<{ year: string }>;
}

export default async function WrappedStory({ params }: WrappedStoryProps) {
    const { year } = await params;

    return (
        <StoryContainer>
            {STORY_SLIDES.map((slide, index) => (
                <StorySlide key={index} gradient={slide.gradient}>
                    <div className="space-y-6">
                        <p className="text-sm uppercase tracking-widest text-white/50 font-medium">
                            {year} Wrapped • {index + 1} of {STORY_SLIDES.length}
                        </p>
                        <h2 className="text-4xl md:text-6xl font-extrabold leading-tight">
                            {slide.title}
                        </h2>
                        <p className="text-xl text-white/70">{slide.subtitle}</p>

                        {/* Placeholder content area */}
                        <div className="mt-8 glass rounded-2xl p-8 max-w-sm mx-auto">
                            <p className="text-[var(--text-muted)] text-sm">
                                {index === 0
                                    ? 'Scroll down or press ↓ to begin'
                                    : index === STORY_SLIDES.length - 1
                                        ? 'Save and share your wrapped!'
                                        : 'Content coming soon — connect your Spotify to see real data'}
                            </p>
                        </div>
                    </div>
                </StorySlide>
            ))}
        </StoryContainer>
    );
}
