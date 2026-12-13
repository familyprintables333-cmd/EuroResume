import React from 'react';

interface EuroResumeLogoProps {
  size?: number;
  darkSurface?: boolean;
  showWordmark?: boolean;
}

export function EuroResumeLogo({
  size = 36,
  darkSurface = false,
  showWordmark = true,
}: EuroResumeLogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="euroresumeLogoGrad" x1="0" y1="48" x2="48" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0B2A4A" />
            <stop offset="60%" stopColor="#184A76" />
            <stop offset="100%" stopColor="#0EA5E9" />
          </linearGradient>
        </defs>
        <rect width="48" height="48" rx="12" fill="url(#euroresumeLogoGrad)" />
        {/* White CV document page with folded top-right corner */}
        <path
          d="M14 11C14 9.89543 14.8954 9 16 9H27L34 16V37C34 38.1046 33.1046 39 32 39H16C14.8954 39 14 38.1046 14 37V11Z"
          fill="#FFFFFF"
        />
        <path d="M27 9V14.5C27 15.3284 27.6716 16 28.5 16H34L27 9Z" fill="#CFE8FA" />
        {/* Three CV lines */}
        <rect x="18" y="21" width="12" height="2.4" rx="1.2" fill="#0B2A4A" />
        <rect x="18" y="26.2" width="12" height="2.4" rx="1.2" fill="#184A76" />
        <rect x="18" y="31.4" width="9.5" height="2.4" rx="1.2" fill="#0EA5E9" />
        {/* Small golden star top-right */}
        <path
          d="M38.5 7.5L39.65 9.84L42.24 10.22L40.37 12.04L40.81 14.62L38.5 13.4L36.19 14.62L36.63 12.04L34.76 10.22L37.35 9.84L38.5 7.5Z"
          fill="#FFC94D"
        />
      </svg>
      {showWordmark && (
        <span className="font-display text-lg font-bold tracking-tight">
          <span className={darkSurface ? 'text-white' : 'text-[#0B2A4A]'}>Euro</span>
          <span className="text-[#0EA5E9]">Resume</span>
        </span>
      )}
    </span>
  );
}
