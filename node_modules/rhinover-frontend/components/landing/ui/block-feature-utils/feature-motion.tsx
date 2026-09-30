import type { SVGProps } from "react";

export default function FeatureMotion(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 400 264" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <defs>
        {/* Shadow for the orb */}
        <filter id="motionOrbShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="12" stdDeviation="15" floodColor="#000" floodOpacity="0.9" />
        </filter>
        
        {/* Metallic gradient for the orb */}
        <linearGradient id="motionOrbGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#9ca3af" />
        </linearGradient>

        {/* Text gradient for "LEAD" */}
        <linearGradient id="motionTextGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
      </defs>

      {/* The looping dashed path */}
      <path 
        d="M -20 140 C 150 110, 250 60, 320 100 C 400 150, 220 280, 160 200 C 120 140, 250 150, 420 190" 
        stroke="#444" 
        strokeWidth="2" 
        strokeDasharray="6 6" 
        fill="none" 
      />

      {/* The animated orb sitting on the path (at the bottom loop) */}
      <g transform="translate(162, 202)">
        <circle cx="0" cy="0" r="34" fill="url(#motionOrbGrad)" filter="url(#motionOrbShadow)" />
        <text 
          x="0" 
          y="7" 
          fill="url(#motionTextGrad)" 
          fontSize="18" 
          fontWeight="900" 
          textAnchor="middle" 
          fontFamily="sans-serif" 
          letterSpacing="0.5"
        >
          LEAD
        </text>
      </g>
    </svg>
  );
}
