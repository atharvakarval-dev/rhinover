import type { SVGProps } from "react";

export default function FigmaOrbitRing(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 229 109" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <ellipse cx="114.5" cy="54.5" rx="113" ry="53" stroke="#fff" strokeOpacity="0.2" strokeWidth="1" />
      <ellipse cx="114.5" cy="54.5" rx="113" ry="53" stroke="url(#gradient)" strokeWidth="2" strokeDasharray="50 300" />
      <defs>
        <linearGradient id="gradient" x1="0" y1="0" x2="229" y2="109" gradientUnits="userSpaceOnUse">
          <stop stopColor="#3b82f6" />
          <stop offset="1" stopColor="#8b5cf6" />
        </linearGradient>
      </defs>
    </svg>
  );
}
