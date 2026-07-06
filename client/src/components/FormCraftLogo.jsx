import React from 'react';

export default function FormCraftLogo({ size = 32, className = "" }) {
  return (
    <svg width={size} height={size} viewBox="12 4 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <g transform="translate(8, 8)">
        {/* The 'C' */}
        <path d="M 36 12 A 16 16 0 1 0 38 34" stroke="#0F172A" strokeWidth="6" strokeLinecap="round" />
        {/* The 'F' */}
        <path d="M 20 16 V 32 M 20 16 H 30 M 20 24 H 26" stroke="#0F172A" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        {/* The AI Star & Twinkle */}
        <path d="M 40 0 L 42 7 L 49 9 L 42 11 L 40 18 L 38 11 L 31 9 L 38 7 Z" fill="url(#star-grad1)" />
        <path d="M 48 0 L 49 3 L 52 4 L 49 5 L 48 8 L 47 5 L 44 4 L 47 3 Z" fill="url(#star-grad1)" />
      </g>
      <defs>
        <linearGradient id="star-grad1" x1="31" y1="0" x2="52" y2="18">
          <stop stopColor="#FDE68A" />
          <stop offset="1" stopColor="#F59E0B" />
        </linearGradient>
      </defs>
    </svg>
  );
}
