type BrandMarkProps = {
  size?: number;
  className?: string;
};

export function BrandMark({
  size = 28,
  className,
}: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      className={className}
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <rect width="36" height="36" rx="9" fill="#20354f" />
      <g stroke="#c4dcff" strokeWidth="1.9"
        strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 16 18 6l12 10" />
        <path d="M9 14v15h18V14" />
        <path d="M18 15v6m0 5v3" />
        <path d="M9 21h5m4 0h9" />
        <path d="M18 26a5 5 0 0 0-5-5" />
      </g>
    </svg>
  );
}
