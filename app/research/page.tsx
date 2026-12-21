import Link from "next/link";
import { SiteNav } from "@/components/SiteNav";

export const metadata = {
  title: "Research | Spatium",
  description: "Evaluating the reliability of AI-generated floor plans.",
};

const checks = [
  ["01", "Syntax", "15 x 9", "Grid dimensions and permitted symbols."],
  ["02", "Connectivity", "Access", "Walls, doorways and reachable rooms."],
  ["03", "Requirements", "Match", "Requested versus detected room counts."],
];

export default function Research() {
  return (
    <main>
      <SiteNav current="Research" />

      <div className="research-experience">
        <header className="research-heading">
          <p className="eyebrow">Research & development</p>
          <h1>Beyond generation.<br />Built for validation.</h1>
          <p>
            AI generates the layout.
            Spatial logic checks whether it works.
          </p>
          <Link className="action" href="/studio">
            Explore the experiment &rarr;
          </Link>
        </header>

        <section className="research-pipeline">
          {["Design brief", "AI generation", "Spatial validation", "2D / 3D"].map((item, i) => (
            <div key={item}>
              <small>0{i + 1}</small>
              <strong>{item}</strong>
            </div>
          ))}
        </section>

        <section>
          <p className="eyebrow">The experiment</p>
          <h2>One brief. Two approaches.</h2>

          <div className="research-comparison">
            <article>
              <span className="research-tag">Baseline</span>
              <h3>Unconstrained AI</h3>
              <div className="research-grid-demo">
                <span /><span /><span /><span />
                <span /><span className="broken" /><span /><span />
                <span /><span /><span className="broken" /><span />
              </div>
              <p>Free token generation without grammar restrictions.</p>
            </article>

            <article>
              <span className="research-tag">Experimental</span>
              <h3>Grammar-constrained AI</h3>
              <div className="research-grid-demo constrained">
                {Array.from({ length: 12 }, (_, i) => <span key={i} />)}
              </div>
              <p>Structured output with decoding-time grammar constraints.</p>
            </article>
          </div>

          <small className="research-caption">
            Illustrative diagrams, not measured experimental results.
          </small>
        </section>

        <section>
          <p className="eyebrow">Independent verification</p>
          <h2>What makes a layout valid?</h2>

          <div className="research-checks">
            {checks.map(([number, title, metric, description]) => (
              <article key={number}>
                <small>{number}</small>
                <h3>{title}</h3>
                <strong>{metric}</strong>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="research-methodology">
          <h2>Explore the methodology</h2>

          <details>
            <summary>Experimental methodology</summary>
            <p>
              Both approaches use the same model, prompt format,
              temperature, token budget and paired seed. The constrained
              approach uses a GBNF grammar for the canonical 15 x 9 grid.
            </p>
          </details>

          <details>
            <summary>Why independent validation matters</summary>
            <p>
              Valid syntax does not guarantee valid spatial geometry.
              Spatium checks reciprocal walls, enclosed rooms,
              exactly one boundary entrance and doorway accessibility.
              Rendering is blocked when syntax or spatial checks fail.
            </p>
          </details>

          <details>
            <summary>Academic foundation and limitations</summary>
            <p>
              Inspired by Unified Vector Floorplan Generation via
              Markup Representation (Shiohara and Yamasaki,
              IEEE/CVF CVPR 2026).
              Spatium does not claim exact reproduction of the
              original trained model or FML grammar.
              It is a conceptual single-storey residential prototype,
              not CAD software or building-code certification.
            </p>
          </details>
        </section>

        <footer className="research-end">
          <h2>See the difference yourself.</h2>
          <Link className="action" href="/studio">
            Open floor plan studio &rarr;
          </Link>
        </footer>
      </div>
    </main>
  );
}
