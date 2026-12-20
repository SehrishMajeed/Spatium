import type { SVGProps } from "react";

interface BrandMarkProps extends SVGProps<SVGSVGElement> {
  size?: number;
}

/**
 * Crisp monochrome geometric brand mark: an architectural outer perimeter with
 * a single entrance threshold and interior partition walls, legible down to 16×16.
 */
export function BrandMark({ size = 28, className, ...props }: BrandMarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.75}
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {/* Outer perimeter with single entrance threshold at bottom-left */}
      <path d="M5 27H4V5h24v22H14" />
      {/* Interior vertical partition wall */}
      <path d="M17 5v11" />
      {/* Interior horizontal partition wall */}
      <path d="M4 16h7" />
      <path d="M21 16h7" />
      {/* Lower room divider stub */}
      <path d="M17 21v6" />
    </svg>
  );
}
