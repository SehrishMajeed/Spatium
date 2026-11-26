import Link from "next/link";
import Image from "next/image";

export function SiteNav({ current }: { current: "Overview" | "Studio" | "Research" }) {
  return <nav aria-label="Primary navigation">
    <Link className="brand" href="/" aria-label="Spatium home"><Image src="/icon.svg" width={34} height={34} alt="" unoptimized />Spatium</Link>
    <div className="nav-pages">{([["Overview", "/"], ["Studio", "/studio"], ["Research", "/research"]] as const).map(([label, href]) =>
      <Link key={href} href={href} aria-current={label === current ? "page" : undefined}>{label === "Overview" ? "Design brief" : label === "Studio" ? "Plan studio" : label}</Link>
    )}</div>
  </nav>;
}
