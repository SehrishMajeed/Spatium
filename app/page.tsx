import Link from "next/link";
import { SiteNav } from "@/components/SiteNav";
import { PlanPrototype } from "@/components/prototype/PlanPrototype";

const valueProps = [
  ["Describe", "Write the rooms and relationships you want in plain language."],
  ["Validate", "Keep syntax, geometry, access, and requirements as separate checks."],
  ["Compare", "Inspect normal and grammar-constrained outputs without rewriting evidence."],
] as const;

export default function Home() {
  return (
    <main>
      <SiteNav current="Overview" />
      <section className="studio" aria-labelledby="home-title">
        <div>
          <p className="eyebrow">Single-storey homes</p>
          <h1 id="home-title">Describe your home. See the plan.</h1>
          <p className="intro">
            Tell Spatium which rooms you need. Try a layout, check which rooms connect and spot missing doors.
          </p>
          <div className="home-actions mt-6 flex flex-wrap items-center gap-4">
            <Link className="action" href="/studio">Open studio →</Link><Link href="/register">Create account</Link>
            <Link className="text-action text-sm text-[var(--muted)] no-underline hover:text-[var(--ink)]" href="/research">Read the method <span aria-hidden="true">→</span></Link>
          </div>
          <div className="home-proof mt-10 flex flex-wrap gap-5 text-xs text-[var(--muted)]" aria-label="Pilot status">
            <span><strong>15×9</strong> canonical grid</span>
            <span><strong>2D + 3D</strong> views</span>
            <span><strong>Raw</strong> evidence preserved</span>
          </div>
        </div>
        <div className="home-visual min-w-0" aria-label="Interactive sample floor plan">
          <div className="home-visual-head mb-3 flex items-center justify-between gap-3">
            <span className="eyebrow">Try a sample</span>
            <span className="text-xs text-[var(--muted)]">Interactive preview</span>
          </div>
          <PlanPrototype />
        </div>
      </section>
      <section className="home-values mx-auto grid max-w-[1400px] gap-8 border-t border-[var(--line)] py-16 lg:grid-cols-[.8fr_1.2fr]" aria-labelledby="value-title">
        <div>
          <p className="eyebrow">A research tool, not a black box</p>
          <h2 id="value-title">Every generation has a trail.</h2>
        </div>
        <div className="value-grid grid gap-4 sm:grid-cols-3">
          {valueProps.map(([title, description], index) => (
            <article key={title} className="border border-[var(--line)] bg-[color:var(--sheet)] p-5">
              <span className="value-index font-mono text-xs text-[var(--blue)]">0{index + 1}</span>
              <h3 className="mt-8 text-xl font-medium tracking-tight">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{description}</p>
            </article>
          ))}
        </div>
      </section>
      <footer className="home-footer mx-auto flex max-w-[1400px] justify-between gap-4 border-t border-[var(--line)] py-6 text-[10px] uppercase tracking-[.14em] text-[var(--muted)]">
        <span>SPATIUM · SINGLE-STOREY RESIDENTIAL PILOT</span>
        <span>Built for honest evaluation</span>
      </footer>
    </main>
  );
}
