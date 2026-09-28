import { cn } from '../../lib/cn';

export interface PageBannerProps {
  badge: string;
  title: string;
  description: string;
  gradient?: string;
  className?: string;
}

export function PageBanner({
  badge,
  title,
  description,
  gradient = 'from-(--primary) via-(--secondary) to-(--primary-active)',
  className,
}: PageBannerProps) {
  return (
    <div
      className={cn(
        'bg-linear-to-r text-white p-6 sm:p-8 lg:p-10 rounded-3xl shadow-xl relative overflow-hidden border border-(--border-subtle)',
        gradient,
        className
      )}
    >
      {/* Ambient subtle light glow */}
      <div
        className="absolute -right-10 -top-10 w-72 h-72 rounded-full bg-white/10 blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      <div className="max-w-4xl lg:max-w-5xl space-y-3.5 relative z-10">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-white bg-white/15 border border-white/25 shadow-sm whitespace-nowrap shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-(--accent) shrink-0" aria-hidden="true" />
          <span className="whitespace-nowrap">{badge}</span>
        </div>

        <h1 className="text-2xl sm:text-3xl lg:text-[2.2rem] font-extrabold text-white tracking-tight leading-tight drop-shadow-sm">
          {title}
        </h1>

        <p
          style={{ color: 'rgba(255, 255, 255, 0.95)' }}
          className="text-xs sm:text-sm !text-white/95 leading-relaxed max-w-3xl font-normal drop-shadow-2xs"
        >
          {description}
        </p>
      </div>
    </div>
  );
}
