import type { SVGProps } from "react";

export default function Shadcn(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 256 256" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path d="M208 128L128 208" stroke="currentColor" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M192 40L40 192" stroke="currentColor" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}
