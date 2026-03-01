import { cn } from '@/lib/utils';

interface CardProps {
    children: React.ReactNode;
    className?: string;
    variant?: 'glass' | 'solid' | 'outline';
}

export function Card({ children, className, variant = 'glass' }: CardProps) {
    return (
        <div
            className={cn(
                'rounded-2xl p-6 transition-all',
                variant === 'glass' && 'glass',
                variant === 'solid' && 'bg-[var(--surface)] border border-white/5',
                variant === 'outline' && 'border border-white/10 hover:border-white/20',
                className
            )}
        >
            {children}
        </div>
    );
}
