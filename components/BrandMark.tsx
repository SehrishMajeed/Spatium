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
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 14 16 3l13 11" />
      <path d="M6 12v17h20V12" />
      <path d="M16 14v6m0 5v4" />
      <path d="M6 20h5m5 0h10" />
      <path d="M16 25a5 5 0 0 0-5-5" />
    </svg>
  );
}
