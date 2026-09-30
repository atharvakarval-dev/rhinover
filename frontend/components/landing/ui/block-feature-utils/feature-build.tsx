import type { SVGProps } from "react";

export default function FeatureBuild(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 400 240" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <defs>
        {/* Glow behind the main box */}
        <radialGradient id="mainGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
        </radialGradient>
        
        {/* Gradients for lines */}
        <linearGradient id="lineLeft" x1="200" y1="80" x2="110" y2="140" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#333" />
          <stop offset="35%" stopColor="#333" />
          <stop offset="50%" stopColor="#60a5fa" />
          <stop offset="65%" stopColor="#333" />
          <stop offset="100%" stopColor="#333" />
        </linearGradient>
        
        <linearGradient id="lineCenter" x1="200" y1="80" x2="200" y2="140" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#333" />
          <stop offset="35%" stopColor="#333" />
          <stop offset="50%" stopColor="#60a5fa" />
          <stop offset="65%" stopColor="#333" />
          <stop offset="100%" stopColor="#333" />
        </linearGradient>
        
        <linearGradient id="lineRight" x1="200" y1="80" x2="290" y2="140" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#333" />
          <stop offset="35%" stopColor="#333" />
          <stop offset="50%" stopColor="#60a5fa" />
          <stop offset="65%" stopColor="#333" />
          <stop offset="100%" stopColor="#333" />
        </linearGradient>

        {/* Gradient for bottom orbs */}
        <linearGradient id="orbGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#30303b" />
          <stop offset="100%" stopColor="#111116" />
        </linearGradient>

        <filter id="glowBlur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* Main Top Glow */}
      <rect x="100" y="-20" width="200" height="140" fill="url(#mainGlow)" />

      {/* Base Lines + Glowing Overlays */}
      {/* We apply a blur to the stroke for the glow effect */}
      <g filter="url(#glowBlur)">
        <path d="M200 80 C 200 110, 110 110, 110 140" stroke="url(#lineLeft)" strokeWidth="2.5" fill="none" />
        <path d="M200 80 C 200 110, 200 110, 200 140" stroke="url(#lineCenter)" strokeWidth="2.5" fill="none" />
        <path d="M200 80 C 200 110, 290 110, 290 140" stroke="url(#lineRight)" strokeWidth="2.5" fill="none" />
      </g>

      {/* Top Box */}
      {/* Outer border/shadow */}
      <rect x="100" y="20" width="200" height="60" rx="16" fill="#111111" stroke="#333" strokeWidth="1" />
      {/* Top highlight inset */}
      <path d="M 116 21 H 284" stroke="#ffffff" strokeOpacity="0.1" strokeWidth="2" />
      
      {/* UI Icon beside text */}
      <rect x="115" y="30" width="40" height="40" rx="10" fill="#1a1a1a" stroke="#333" strokeWidth="1" />
      {/* Abstract Database Icon for the box */}
      <ellipse cx="135" cy="45" rx="10" ry="3" fill="none" stroke="#fff" strokeWidth="2" />
      <path d="M 125 45 V 53 C 125 56, 145 56, 145 53 V 45" fill="none" stroke="#fff" strokeWidth="2" />
      
      <text x="165" y="55" fill="#e5e5e5" fontSize="24" fontWeight="bold" fontFamily="sans-serif">
        Rhinover<tspan fill="#3b82f6" fontSize="28">.</tspan>
      </text>

      {/* Bottom Orb 1 (Database) */}
      <circle cx="110" cy="155" r="32" fill="url(#orbGrad)" stroke="#333" strokeWidth="1.5" />
      <ellipse cx="110" cy="148" rx="12" ry="4" stroke="#fff" strokeWidth="2" fill="none" />
      <path d="M98 148 V156 C98 160, 122 160, 122 156 V148" stroke="#fff" strokeWidth="2" fill="none" />
      <path d="M98 156 V164 C98 168, 122 168, 122 164 V156" stroke="#fff" strokeWidth="2" fill="none" />

      {/* Bottom Orb 2 (Workflow/Target) */}
      <circle cx="200" cy="155" r="32" fill="url(#orbGrad)" stroke="#333" strokeWidth="1.5" />
      <path d="M190 155 h20 M200 145 v20" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      <circle cx="200" cy="155" r="8" stroke="#fff" strokeWidth="2" fill="none" />

      {/* Bottom Orb 3 (Analytics/Chart) */}
      <circle cx="290" cy="155" r="32" fill="url(#orbGrad)" stroke="#333" strokeWidth="1.5" />
      <path d="M278 reverses" />
      <path d="M278 165 L 284 153 L 292 158 L 302 145" stroke="#fff" strokeWidth="2" fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M302 145 V 151 M302 145 H 296" stroke="#fff" strokeWidth="2" fill="none" strokeLinejoin="round" strokeLinecap="round" />

    </svg>
  );
}
