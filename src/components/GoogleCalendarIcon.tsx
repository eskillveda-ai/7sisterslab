import React from 'react';

interface GoogleCalendarIconProps {
  size?: number;
  className?: string;
  showText?: boolean;
  textClassName?: string;
}

export const GoogleCalendarIcon: React.FC<GoogleCalendarIconProps> = ({
  size = 18,
  className = '',
  showText = false,
  textClassName = 'font-medium text-xs text-(--text-primary)'
}) => {
  return (
    <span className={`inline-flex items-center gap-1.5 align-middle ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        {/* Google Calendar Icon -Official 4 color palette */}
        <rect x="3" y="4" width="18" height="18" rx="3.5" fill="#4285F4" />
        <path
          d="M3 8.5H21V19C21 20.6569 19.6569 22 18 22H6C4.34315 22 3 20.6569 3 19V8.5Z"
          fill="#FFFFFF"
        />
        {/* Top binder rings */}
        <rect x="6.5" y="1.5" width="2" height="4.5" rx="1" fill="#EA4335" />
        <rect x="15.5" y="1.5" width="2" height="4.5" rx="1" fill="#4285F4" />
        {/* Top-right Google Green corner */}
        <path d="M18 4H21V8.5H18V4Z" fill="#34A853" />
        {/* Top-left Google Red corner */}
        <path d="M3 4H6V8.5H3V4Z" fill="#EA4335" />
        {/* Left side Google Yellow strip */}
        <path d="M3 8.5H5.5V13H3V8.5Z" fill="#FBBC04" />
        {/* Calendar Day "31" in Google Blue */}
        <text
          x="12"
          y="16.5"
          textAnchor="middle"
          fontSize="7.5"
          fontWeight="700"
          fill="#1A73E8"
          fontFamily="system-ui, -apple-system, sans-serif"
        >
          31
        </text>
      </svg>
      {showText && (
        <span className={textClassName}>Google Calendar</span>
      )}
    </span>
  );
};

export default GoogleCalendarIcon;
