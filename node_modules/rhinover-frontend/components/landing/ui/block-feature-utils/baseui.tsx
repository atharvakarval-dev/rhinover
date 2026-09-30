import type { SVGProps } from "react";

export default function BaseUi(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path d="M50 15 L85 35 V65 L50 85 L15 65 V35 Z" stroke="currentColor" strokeWidth="8" strokeLinejoin="round" />
      <path d="M15 35 L50 55 L85 35" stroke="currentColor" strokeWidth="8" strokeLinejoin="round" />
      <path d="M50 55 V85" stroke="currentColor" strokeWidth="8" strokeLinejoin="round" />
    </svg>
  );
}
