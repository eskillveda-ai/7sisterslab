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
    sm: { icon: 'w-8 h-8', title: 'text-lg', subtitle: 'text-[9px]', tagline: 'text-[8px]' },
    md: { icon: 'w-10 h-10', title: 'text-xl', subtitle: 'text-[10px]', tagline: 'text-[9px]' },
    lg: { icon: 'w-14 h-14', title: 'text-2xl', subtitle: 'text-xs', tagline: 'text-[11px]' },
    xl: { icon: 'w-20 h-20', title: 'text-4xl', subtitle: 'text-sm', tagline: 'text-xs' },
  };

  const currentScale = scaleMap[size];
  const isFooter = variant === 'footer';

  return (
    <div className="flex items-center gap-3 select-none group cursor-pointer">
      
      {/* 7 Sisters Vector Logo Symbol Mark */}
      <div className={`relative ${currentScale.icon} flex-shrink-0 drop-shadow-md transition-transform group-hover:scale-105`}>
        <svg viewBox="0 0 100 100" fill="none" className="w-full h-full">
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

          {/* 1. Glowing Sunrise Motif behind mountains */}
          <circle cx="42" cy="32" r="20" fill="url(#sunGrad)" />

          {/* 2. Layered Mountain Peaks */}
          <path d="M 12 50 L 32 25 L 52 50 Z" fill="#1E6B52" opacity="0.9" />
          <path d="M 28 50 L 48 20 L 68 50 Z" fill="url(#mountainGrad)" />

          {/* 3. Flowing 7-Shaped River Ribbon */}
          <path 
            d="M 15 50 Q 55 48 78 50 C 65 65 38 72 45 92" 
            stroke="url(#riverGrad)" 
            strokeWidth="11" 
            strokeLinecap="round" 
            fill="none" 
          />

          {/* 4. 7 Sister State Silhouettes (Vibrant state leaf/profile clusters) */}
          {/* State 1: Arunachal Pradesh (Green) */}
          <path d="M 68 15 Q 85 10 88 24 Q 78 30 68 15 Z" fill="#1E6B52" />
          {/* State 2: Assam (Teal/Cyan) */}
          <path d="M 72 26 Q 92 24 94 36 Q 80 42 72 26 Z" fill="#087E8B" />
          {/* State 3: Nagaland (Rust Orange) */}
          <path d="M 70 38 Q 88 38 88 48 Q 74 52 70 38 Z" fill="#D9534F" />
          {/* State 4: Manipur (Amber Yellow) */}
          <path d="M 65 50 Q 82 52 80 62 Q 68 64 65 50 Z" fill="#F28C28" />
          {/* State 5: Meghalaya (Emerald) */}
          <path d="M 52 55 Q 64 56 62 66 Q 50 65 52 55 Z" fill="#2E7D4F" />
          {/* State 6: Tripura (Deep Blue) */}
          <path d="M 56 68 Q 72 70 68 80 Q 54 78 56 68 Z" fill="#1A365D" />
          {/* State 7: Mizoram (Magenta Purple) */}
          <path d="M 52 80 Q 64 82 60 92 Q 48 90 52 80 Z" fill="#8E24AA" />
        </svg>
      </div>

      {/* Brand Text Block */}
      {variant !== 'symbol-only' && (
        <div className="flex flex-col justify-center">
          
          {/* Main Title: 7 Sisters Lab */}
          <div className="flex items-center gap-1 leading-none">
            <span className={`font-black ${currentScale.title} text-[#F28C28] tracking-tight`}>
              7
            </span>
            <span className={`font-extrabold ${currentScale.title} ${isFooter ? 'text-white' : 'text-[#063B45]'} tracking-tight`}>
              Sisters
            </span>
            <span className={`font-extrabold ${currentScale.title} text-[#2E7D4F] tracking-tight flex items-center`}>
              Lab
              {/* Leaf in the 'b' */}
              <svg className="w-3.5 h-3.5 inline text-[#2E7D4F] ml-0.5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17 8C8 10 59 16.5 17 8z" />
                <path d="M2.003 21C2.003 21 4 12 12 4C20 12 21.997 21 21.997 21C21.997 21 17 19 12 19C7 19 2.003 21 2.003 21Z" opacity="0.8" />
              </svg>
            </span>
          </div>

          {/* Subtitle / Tagline */}
          {showTagline && (
            <div className="mt-1">
              <span className={`font-bold tracking-widest uppercase ${currentScale.subtitle} ${isFooter ? 'text-gray-300' : 'text-[#526B74]'}`}>
                IDEAS FOR A BRIGHTER NORTHEAST
              </span>

              {/* Secondary Sub-Points (PEOPLE • PLACES • POSSIBILITIES) */}
              {variant === 'hero' && (
                <div className="flex items-center gap-2 mt-1 text-[10px] font-semibold text-[#526B74]">
                  <span>PEOPLE</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F28C28]" />
                  <span>PLACES</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#087E8B]" />
                  <span>POSSIBILITIES</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2E7D4F]" />
                </div>
              )}
            </div>
          )}

        </div>
      )}

    </div>
  );
};
