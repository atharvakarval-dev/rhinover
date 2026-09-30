import type { SVGProps } from "react";

export default function FigmaLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <rect width="64" height="64" rx="16" fill="#111" stroke="#333" strokeWidth="2" />
      <path d="M32 16 L 35 29 L 48 32 L 35 35 L 32 48 L 29 35 L 16 32 L 29 29 Z" fill="url(#aiGrad)" />
      <defs>
        <linearGradient id="aiGrad" x1="16" y1="16" x2="48" y2="48">
          <stop stopColor="#3b82f6" />
          <stop offset="1" stopColor="#8b5cf6" />
        </linearGradient>
      </defs>
    </svg>
  );
}
