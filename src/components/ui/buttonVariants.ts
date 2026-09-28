import { cva } from 'class-variance-authority';

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 font-bold whitespace-nowrap shrink-0 rounded-full cursor-pointer select-none disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--border-focus) transition-all duration-150 active:scale-[0.98] [&>svg]:shrink-0',
  {
    variants: {
      variant: {
        primary:
          'bg-(--accent) text-white hover:bg-(--accent-hover) shadow-xs hover:shadow border border-amber-600/20 font-bold',
        secondary:
          'bg-(--primary) text-white hover:bg-(--primary-hover) shadow-xs hover:shadow border border-teal-900/20 font-bold',
        outline:
          'bg-(--bg-surface) text-(--text-primary) border border-(--border-default) hover:bg-(--bg-elevated) hover:border-(--secondary) hover:text-(--secondary) shadow-xs font-semibold',
        ghost:
          'bg-transparent text-(--text-secondary) hover:bg-(--bg-elevated) hover:text-(--text-primary) font-semibold',
        white:
          'bg-white text-(--primary) hover:bg-gray-50 active:bg-gray-100 shadow-sm border border-white/40 font-bold',
        subtle:
          'bg-(--secondary-muted) text-(--secondary) hover:bg-(--secondary)/20 border border-(--secondary)/20 font-semibold',
        danger:
          'bg-(--danger) text-white hover:brightness-110 shadow-xs border border-red-700/20 font-semibold',
      },
      size: {
        sm: 'text-xs px-3.5 py-1.5 h-9 min-h-[36px]',
        md: 'text-xs sm:text-sm px-5 py-2 h-[42px] min-h-[42px]',
        lg: 'text-xs sm:text-sm md:text-base px-6 py-2.5 h-[46px] min-h-[46px]',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);
