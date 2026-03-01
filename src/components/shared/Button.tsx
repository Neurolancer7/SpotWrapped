import { cn } from '@/lib/utils';
import Link from 'next/link';
import { cva, type VariantProps } from 'class-variance-authority';

const buttonVariants = cva(
    'inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none',
    {
        variants: {
            variant: {
                primary: 'bg-[#1db954] hover:bg-[#1ed760] text-black font-bold',
                secondary:
                    'bg-white/10 hover:bg-white/20 text-white border border-white/10',
                ghost: 'text-white hover:bg-white/10',
                danger: 'bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20',
            },
            size: {
                sm: 'text-sm px-4 py-2',
                md: 'text-base px-6 py-3',
                lg: 'text-lg px-8 py-4',
            },
        },
        defaultVariants: {
            variant: 'primary',
            size: 'md',
        },
    }
);

export interface ButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
    href?: string;
}

export function Button({
    children,
    variant,
    size,
    href,
    className,
    ...props
}: ButtonProps) {
    const classes = cn(buttonVariants({ variant, size }), className);

    if (href) {
        return (
            <Link href={href} className={classes}>
                {children}
            </Link>
        );
    }

    return (
        <button className={classes} {...props}>
            {children}
        </button>
    );
}
