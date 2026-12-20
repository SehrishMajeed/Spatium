import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";

const NAV_LINKS = [
  { id: "Overview", label: "Home", href: "/" },
  { id: "Studio", label: "Studio", href: "/studio" },
  { id: "Dashboard", label: "Dashboard", href: "/dashboard" },
  { id: "Research", label: "Research", href: "/research" },
] as const;

export function SiteNav({ current }: { current: "Overview" | "Studio" | "Research" }) {
  const activeId = current;

  return (
    <nav className="flex-wrap gap-2 py-3" aria-label="Primary navigation">
      <div className="nav-brand-group">
        <Link className="brand" href="/" aria-label="Spatium home">
          <BrandMark size={28} />
          <span>Spatium</span>
        </Link>

      </div>
      <div className="nav-pages flex-wrap">
        {NAV_LINKS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={item.id === activeId ? "page" : undefined}
          >
            {item.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
