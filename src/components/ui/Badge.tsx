import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/cn';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full font-semibold whitespace-nowrap shrink-0 transition-colors select-none [&>svg]:shrink-0',
  {
    variants: {
      variant: {
        teal: 'bg-(--secondary-muted) text-(--secondary) border border-(--secondary)/20',
        green: 'bg-(--success-light) text-(--success) border border-(--success)/20',
        orange: 'bg-(--accent-muted) text-(--accent) border border-(--accent)/30',
        neutral: 'bg-(--bg-elevated) text-(--text-secondary) border border-(--border-subtle)',
        white: 'bg-white/15 text-white border border-white/25',
        danger: 'bg-(--danger-muted) text-(--danger) border border-(--danger)/20',
        primary: 'bg-(--primary-muted) text-(--primary) border border-(--primary)/20',
      },
      size: {
        sm: 'text-[11px] px-2.5 py-0.5',
        md: 'text-xs px-3 py-1',
        lg: 'text-sm px-3.5 py-1.5',
      },
    },
    defaultVariants: {
      variant: 'teal',
      size: 'md',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ variant, size, className, ...props }, ref) => (
    <span ref={ref} className={cn(badgeVariants({ variant, size }), className)} {...props} />
  )
);

Badge.displayName = 'Badge';
