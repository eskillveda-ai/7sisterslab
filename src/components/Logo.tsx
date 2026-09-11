import React from 'react';

interface LogoProps {
  variant?: 'default' | 'header' | 'footer' | 'hero' | 'symbol-only';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showTagline?: boolean;
}

export const Logo: React.FC<LogoProps> = ({
  variant = 'default',
  size = 'md',
  showTagline = true
}) => {
  // Scaling
  const scaleMap = {
    sm: { icon: 'w-10 h-10', title: 'text-lg md:text-xl', subtitle: 'text-[9px]', tagline: 'text-[8px]' },
    md: { icon: 'w-12 h-12 md:w-14 md:h-14', title: 'text-2xl md:text-3xl', subtitle: 'text-xs', tagline: 'text-[10px]' },
    lg: { icon: 'w-16 h-16 md:w-20 md:h-20', title: 'text-3xl md:text-4xl', subtitle: 'text-sm', tagline: 'text-xs' },
    xl: { icon: 'w-24 h-24 md:w-28 md:h-28', title: 'text-5xl md:text-6xl', subtitle: 'text-base', tagline: 'text-sm' },
  };

  const currentScale = scaleMap[size];
  const isFooter = variant === 'footer';

  return (
    <div className="flex items-center gap-2.5 select-none group cursor-pointer">
      
      {/* 7 Sisters Official Graphic Logo Mark */}
      <div className={`relative ${currentScale.icon} flex-shrink-0 drop-shadow-sm transition-transform group-hover:scale-105 rounded-lg overflow-hidden`}>
        <img 
          src="/latest_logo.png" 
          alt="7SistersLab Official Logo" 
          className="w-full h-full object-contain"
        />
      </div>

      {/* Brand Text Block */}
      {variant !== 'symbol-only' && (
        <div className="flex flex-col justify-center">
          
          {/* Main Brand Title: 7SistersLab */}
          <div className="flex items-center leading-none tracking-tight">
            <span className={`font-black ${currentScale.title} text-[#F2542D] drop-shadow-sm`}>
              7
            </span>
            <span className={`font-extrabold ${currentScale.title} ${isFooter ? 'text-white' : 'text-[#062C43]'}`}>
              Sisters
            </span>
            <span className={`font-extrabold ${currentScale.title} text-[#10B981] flex items-center`}>
              Lab
              {/* Leaf emblem in the 'b' */}
              <svg className="w-3.5 h-3.5 inline text-[#10B981] ml-0.5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17 8C8 10 59 16.5 17 8z" />
                <path d="M2.003 21C2.003 21 4 12 12 4C20 12 21.997 21 21.997 21C21.997 21 17 19 12 19C7 19 2.003 21 2.003 21Z" opacity="0.9" />
              </svg>
            </span>
          </div>

          {/* Subtitle / Taglines */}
          {showTagline && (
            <div className="mt-0.5 flex flex-col">
              <div className="flex items-center gap-1">
                <span className="h-[1px] w-2 bg-[#526B74]/40 inline-block" />
                <span className={`font-bold tracking-widest uppercase ${currentScale.subtitle} ${isFooter ? 'text-gray-300' : 'text-[#526B74]'}`}>
                  IDEAS FOR A BRIGHTER NORTHEAST
                </span>
                <span className="h-[1px] w-2 bg-[#526B74]/40 inline-block" />
              </div>

              {/* Sub-pillars (PEOPLE • PLACES • POSSIBILITIES) */}
              {(variant === 'hero' || variant === 'footer' || size === 'lg' || size === 'xl') && (
                <div className="flex items-center gap-1.5 mt-0.5 text-[9px] font-semibold text-[#526B74] tracking-wider uppercase">
                  <span className={isFooter ? 'text-gray-300' : 'text-[#062C43]'}>PEOPLE</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FF7A00]" />
                  <span className={isFooter ? 'text-gray-300' : 'text-[#062C43]'}>PLACES</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00A8E8]" />
                  <span className={isFooter ? 'text-gray-300' : 'text-[#062C43]'}>POSSIBILITIES</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                </div>
              )}
            </div>
          )}

        </div>
      )}

    </div>
  );
};

