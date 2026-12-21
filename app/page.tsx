import { NewsInsights } from "@/components/NewsInsights";
import { HomeBrief } from "@/components/HomeBrief";
import "./landing.css";
import { SiteNav } from "@/components/SiteNav";
import { PlanPrototype } from "@/components/prototype/PlanPrototype";

const valueProps = [
  ["Describe", "Tell us what rooms you need."],
  ["Generate", "Turn your brief into AI layouts."],
  ["Validate", "Check walls, doors and connectivity."],
  ["Explore", "Inspect and compare plans in 2D and 3D."],
] as const;

export default function Home() {
  return (
    <main>
      <SiteNav current="Overview" />
      <HomeBrief />
      <section id="sample" className="sample-sheet">
        <h2>Explore the sample floor plan</h2>
        <div>
          <PlanPrototype />
        </div>
      </section>
      <section className="home-values mx-auto grid max-w-[1400px] gap-8 border-t border-[var(--line)] py-16 lg:grid-cols-[.8fr_1.2fr]" aria-labelledby="value-title">
        <div>
          <p className="eyebrow">How it works</p>
          <h2 id="value-title">Your idea. Your space.</h2>
        </div>
        <div className="value-grid grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {valueProps.map(([title, description], index) => (
            <article key={title} className="border border-[var(--line)] bg-[color:var(--sheet)] p-5">
              <span className="value-index font-mono text-xs text-[var(--blue)]">0{index + 1}</span>
              <h3 className="mt-8 text-xl font-medium tracking-tight">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{description}</p>
            </article>
          ))}
        </div>
      </section>
      <NewsInsights />
      <footer className="home-footer mx-auto flex max-w-[1400px] justify-between gap-4 border-t border-[var(--line)] py-6 text-[10px] uppercase tracking-[.14em] text-[var(--muted)]">
        <span>SPATIUM · SINGLE-STOREY RESIDENTIAL PILOT</span>
        <span>Built for honest evaluation</span>
      </footer>
    </main>
  );
}
