import { CheckCircle2 } from 'lucide-react';
import { cn } from '../../lib/cn';

export interface VerifiedBadgeProps {
  label?: string;
  className?: string;
}

export function VerifiedBadge({ label = 'Verified', className }: VerifiedBadgeProps) {
  return (
    <span
      className={cn(
        'text-[10px] bg-(--success-light) text-(--success) font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 border border-(--success)/20 select-none whitespace-nowrap shrink-0',
        className
      )}
    >
      <CheckCircle2 size={11} aria-hidden="true" className="shrink-0" />
      <span className="whitespace-nowrap">{label}</span>
    </span>
  );
}
