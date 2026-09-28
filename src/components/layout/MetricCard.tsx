import { cn } from '../../lib/cn';

export interface MetricCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  color?: string;
  className?: string;
}

export function MetricCard({
  label,
  value,
  subtext,
  color,
  className,
}: MetricCardProps) {
  return (
    <div
      className={cn(
        'glass-card p-5 bg-(--bg-surface) border border-(--border-default) rounded-2xl space-y-1',
        className
      )}
    >
      <span className="text-[11px] font-bold text-(--text-secondary) uppercase tracking-wider block">
        {label}
      </span>
      <span
        className={cn(
          'text-2xl font-extrabold block',
          color || 'text-(--text-primary)'
        )}
      >
        {value}
      </span>
      {subtext && (
        <span className="text-[10px] text-(--success) font-semibold block">
          {subtext}
        </span>
      )}
    </div>
  );
}
