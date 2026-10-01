import React from 'react';
import logoImg from '../assets/7sisterslabs_logo.png';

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
    sm: { icon: 'w-8 h-8', title: 'text-base sm:text-lg', subtitle: 'text-[9px]', tagline: 'text-[8px]' },
    md: { icon: 'w-9 h-9 sm:w-10 sm:h-10', title: 'text-lg sm:text-xl', subtitle: 'text-[10px]', tagline: 'text-[9px]' },
    lg: { icon: 'w-12 h-12 sm:w-14 sm:h-14', title: 'text-2xl', subtitle: 'text-xs', tagline: 'text-[11px]' },
    xl: { icon: 'w-16 h-16 sm:w-20 sm:h-20', title: 'text-4xl', subtitle: 'text-sm', tagline: 'text-xs' },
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
      aria-label="7sisterslabs - Back to Home"
      className={`inline-flex items-center gap-2.5 select-none group cursor-pointer focus-visible:outline-2 focus-visible:outline-(--border-focus) rounded-xl p-1 -m-1 transition-opacity shrink-0 whitespace-nowrap ${className}`}
    >
      {/* 7sisterslabs Logo Image */}
      <div
        className={`relative ${currentScale.icon} shrink-0 drop-shadow-sm transition-transform group-hover:scale-105 flex items-center justify-center`}
      >
        <img
          src={logoImg}
          alt="7sisterslabs logo"
          className="w-full h-full object-contain rounded-md"
        />
      </div>

      {/* Brand Text Block */}
      {variant !== 'symbol-only' && (
        <div className="flex flex-col justify-center shrink-0 whitespace-nowrap">
          <div className="inline-flex items-center gap-1 leading-none whitespace-nowrap shrink-0">
            <span
              className={`font-black ${currentScale.title} ${
                isFooter ? 'text-white' : 'text-(--text-primary)'
              } tracking-tight font-sans`}
            >
              7sisterslabs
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
