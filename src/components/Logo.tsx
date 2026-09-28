import React from 'react';

export interface LogoProps {
  variant?: 'default' | 'header' | 'footer' | 'hero' | 'symbol-only';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showTagline?: boolean;
  className?: string;
  onClick?: () => void;
}

export const Logo: React.FC<LogoProps> = ({
  variant = 'default',
  size = 'md',
  showTagline = true,
  className = '',
  onClick,
}) => {
  const scaleMap = {
    sm: { icon: 'w-8 h-8', title: 'text-lg', subtitle: 'text-[9px]', tagline: 'text-[8px]' },
    md: { icon: 'w-10 h-10', title: 'text-xl', subtitle: 'text-[10px]', tagline: 'text-[9px]' },
    lg: { icon: 'w-14 h-14', title: 'text-2xl', subtitle: 'text-xs', tagline: 'text-[11px]' },
    xl: { icon: 'w-20 h-20', title: 'text-4xl', subtitle: 'text-sm', tagline: 'text-xs' },
  };

  const currentScale = scaleMap[size];
  const isFooter = variant === 'footer';

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (onClick && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <div
      onClick={onClick}
      onKeyDown={handleKeyDown}
      tabIndex={onClick ? 0 : undefined}
      role={onClick ? 'button' : undefined}
      aria-label="7 Sisters Lab -Back to Home"
      className={`inline-flex items-center gap-2.5 select-none group cursor-pointer focus-visible:outline-2 focus-visible:outline-(--border-focus) rounded-xl p-1 -m-1 transition-opacity shrink-0 whitespace-nowrap ${className}`}
    >
      {/* 7 Sisters Vector Logo Symbol Mark */}
      <div
        className={`relative ${currentScale.icon} shrink-0 drop-shadow-md transition-transform group-hover:scale-105`}
      >
        <svg
          viewBox="0 0 100 100"
          fill="none"
          className="w-full h-full"
          role="img"
          aria-label="7 Sisters Lab Vector Emblem"
        >
          <title>7 Sisters Lab Emblem</title>
          <defs>
            <linearGradient id="sunGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF9800" />
              <stop offset="100%" stopColor="#F4511E" />
            </linearGradient>

            <linearGradient id="riverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#087E8B" />
              <stop offset="50%" stopColor="#00BCD4" />
              <stop offset="100%" stopColor="#063B45" />
            </linearGradient>

            <linearGradient id="mountainGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#2E7D4F" />
              <stop offset="100%" stopColor="#1E5233" />
            </linearGradient>
          </defs>

          {/* 1. Glowing Sunrise Motif */}
          <circle cx="42" cy="32" r="20" fill="url(#sunGrad)" />

          {/* 2. Mountain Peaks */}
          <path d="M 12 50 L 32 25 L 52 50 Z" fill="#1E6B52" opacity="0.9" />
          <path d="M 28 50 L 48 20 L 68 50 Z" fill="url(#mountainGrad)" />

          {/* 3. River Ribbon */}
          <path
            d="M 15 50 Q 55 48 78 50 C 65 65 38 72 45 92"
            stroke="url(#riverGrad)"
            strokeWidth="11"
            strokeLinecap="round"
            fill="none"
          />

          {/* 4. 7 Sister State Silhouettes */}
          <path d="M 68 15 Q 85 10 88 24 Q 78 30 68 15 Z" fill="#1E6B52" />
          <path d="M 72 26 Q 92 24 94 36 Q 80 42 72 26 Z" fill="#087E8B" />
          <path d="M 70 38 Q 88 38 88 48 Q 74 52 70 38 Z" fill="#D9534F" />
          <path d="M 65 50 Q 82 52 80 62 Q 68 64 65 50 Z" fill="#F28C28" />
          <path d="M 52 55 Q 64 56 62 66 Q 50 65 52 55 Z" fill="#2E7D4F" />
          <path d="M 56 68 Q 72 70 68 80 Q 54 78 56 68 Z" fill="#1A365D" />
          <path d="M 52 80 Q 64 82 60 92 Q 48 90 52 80 Z" fill="#8E24AA" />
        </svg>
      </div>

      {/* Brand Text Block */}
      {variant !== 'symbol-only' && (
        <div className="flex flex-col justify-center shrink-0 whitespace-nowrap">
          <div className="inline-flex items-center gap-1 leading-none whitespace-nowrap shrink-0">
            <span className={`font-black ${currentScale.title} text-(--accent) tracking-tight`}>
              7
            </span>
            <span
              className={`font-extrabold ${currentScale.title} ${
                isFooter ? 'text-white' : 'text-(--text-primary)'
              } tracking-tight`}
            >
              Sisters
            </span>
            <span className={`font-extrabold ${currentScale.title} text-(--success) tracking-tight flex items-center`}>
              Lab
              <svg className="w-3.5 h-3.5 inline text-(--success) ml-0.5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17 8C8 10 59 16.5 17 8z" />
                <path
                  d="M2.003 21C2.003 21 4 12 12 4C20 12 21.997 21 21.997 21C21.997 21 17 19 12 19C7 19 2.003 21 2.003 21Z"
                  opacity="0.8"
                />
              </svg>
            </span>
          </div>

          {showTagline && (
            <div className="mt-0.5 whitespace-nowrap hidden sm:block">
              <span
                className={`font-bold tracking-widest uppercase whitespace-nowrap ${currentScale.subtitle} ${
                  isFooter ? 'text-gray-300' : 'text-(--text-secondary)'
                }`}
              >
                IDEAS FOR A BRIGHTER NORTHEAST
              </span>

              {variant === 'hero' && (
                <div className="flex items-center gap-2 mt-1 text-[10px] font-semibold text-(--text-secondary)">
                  <span>PEOPLE</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-(--accent)" />
                  <span>PLACES</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-(--secondary)" />
                  <span>POSSIBILITIES</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-(--success)" />
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
