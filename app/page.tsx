import { PlanPrototype } from "@/components/prototype/PlanPrototype";

export default function Home() {
  return (
    <main className="site-shell">
      <nav className="topbar" aria-label="Primary navigation">
        <a className="brand" href="#top" aria-label="Spatium home">
          <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
          <span>SPATIUM</span>
        </a>
        <span className="prototype-badge">Research prototype</span>
      </nav>

      <header className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow">Text-to-floorplan research · First working increment</p>
          <h1>Every space begins with an idea.</h1>
          <p className="hero-description">
            Spatium turns descriptions into structured spatial layouts. This first prototype freezes
            the representation that future AI generation, validation, and visualization will share.
          </p>
          <div className="hero-meta" aria-label="Prototype capabilities">
            <span>15 × 9 pilot grid</span>
            <span>Unicode-safe parser</span>
            <span>SVG rendering</span>
          </div>
        </div>
        <div className="linework" aria-hidden="true">
          <span className="linework-room room-one" />
          <span className="linework-room room-two" />
          <span className="linework-room room-three" />
          <span className="linework-axis" />
        </div>
      </header>

      <PlanPrototype />

      <section className="contract-section" aria-labelledby="contract-title">
        <div>
          <p className="eyebrow">Frozen pilot contract · v0.1</p>
          <h2 id="contract-title">One representation, clear boundaries</h2>
        </div>
        <div className="contract-cards">
          <article><span>01</span><h3>Exact dimensions</h3><p>Every pilot output has exactly 15 columns and 9 rows.</p></article>
          <article><span>02</span><h3>Explicit symbols</h3><p>Walls, four room labels, doors, and spaces are the only accepted cells.</p></article>
          <article><span>03</span><h3>Honest states</h3><p>Malformed output reports evidence and cannot masquerade as a valid render.</p></article>
        </div>
      </section>
    </main>
  );
}
