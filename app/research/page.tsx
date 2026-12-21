import Link from "next/link";
import { SiteNav } from "@/components/SiteNav";

export const metadata = {
  title: "Research | Spatium",
  description: "Exploring the reliability of AI-generated floor plans.",
};

function PlanDiagram({ connected }: { connected: boolean }) {
  return (
    <svg
      viewBox="0 0 320 190"
      className="research-plan"
      role="img"
      aria-label={connected ? "Illustration of connected rooms" : "Illustration of an inaccessible bedroom"}
    >
      <rect x="20" y="20" width="280" height="150" rx="3"
        fill="#1b2b3d" stroke="#a9c7f5" strokeWidth="3" />

      <path d="M160 20V65 M160 95V170 M20 95H65 M95 95H160"
        stroke="#a9c7f5" strokeWidth="3" fill="none" />

      <path
        d={connected ? "M160 95H215 M245 95H300" : "M160 95H300"}
        stroke={connected ? "#a9c7f5" : "#e5a47d"}
        strokeWidth="3"
        fill="none"
      />

      <rect x="163" y="98" width="134" height="69"
        fill={connected ? "#83c9b014" : "#e5a47d18"} />

      <g fill="#dbe8fa" fontSize="12" textAnchor="middle">
        <text x="90" y="60">Living</text>
        <text x="90" y="138">Kitchen</text>
        <text x="230" y="60">Hall</text>
        <text x="230" y="128">Bedroom</text>
      </g>

      <text x="230" y="148" fontSize="10" textAnchor="middle"
        fill={connected ? "#83c9b0" : "#e5a47d"}>
        {connected ? "Doorway available" : "No doorway"}
      </text>
    </svg>
  );
}

const workflow = [
  ["01", "Describe", "Tell us what rooms you need."],
  ["02", "Generate", "AI creates a proposed layout."],
  ["03", "Validate", "Check walls, doors and room access."],
  ["04", "Explore", "Inspect the checked plan in 2D and 3D."],
];

const checks = [
  ["01", "Drawing rules", "Are the drawing symbols and grid dimensions valid?"],
  ["02", "Connected rooms", "Can every room be reached through a doorway?"],
  ["03", "Requested rooms", "Does the layout contain the requested rooms?"],
];

export default function Research() {
  return (
    <main>
      <SiteNav current="Research" />

      <div className="research-experience sp-research">

        <header className="sp-research-hero">
          <div>
            <p className="eyebrow">Research & development</p>
            <h1>Can every room in your home be reached?</h1>
            <p>
              AI draws the floor plan. Spatium checks whether its rooms connect.
            </p>
            <Link className="action" href="/studio">
              Try the experiment &rarr;
            </Link>
          </div>

          <div className="sp-research-visual">
            <PlanDiagram connected={true} />
            <small>Illustration of connected spaces</small>
          </div>
        </header>

        <section>
          <p className="eyebrow">The workflow</p>
          <h2>From idea to floor plan.</h2>

          <div className="research-pipeline">
            {workflow.map(([number, title, description]) => (
              <div key={number}>
                <small>{number}</small>
                <strong>{title}</strong>
                <p>{description}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <p className="eyebrow">Why validation matters</p>
          <h2>Spot the difference.</h2>

          <div className="research-comparison">
            <article>
              <span className="research-tag">Example problem</span>
              <h3>A room without access</h3>
              <PlanDiagram connected={false} />
              <p>A drawing can look complete while containing an inaccessible room.</p>
            </article>

            <article>
              <span className="research-tag">Desired outcome</span>
              <h3>A connected layout</h3>
              <PlanDiagram connected={true} />
              <p>Independent checks help identify whether the required connections exist.</p>
            </article>
          </div>

          <small className="research-caption">
            Illustrative examples, not measured AI outputs.
          </small>
        </section>

        <section>
          <p className="eyebrow">Independent verification</p>
          <h2>What we check.</h2>

          <div className="research-checks">
            {checks.map(([number, title, description]) => (
              <article key={number}>
                <small>{number}</small>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="research-methodology">
          <p className="eyebrow">Behind the technology</p>
          <h2>Explore the research.</h2>

          <details>
            <summary>What are we comparing?</summary>
            <p>
              We compare unrestricted AI generation against grammar-constrained
              generation using the same model, prompt format, temperature,
              token budget and paired seed. The constrained approach uses
              GBNF grammar for a 15 x 9 grid.
            </p>
          </details>

          <details>
            <summary>Why are additional checks necessary?</summary>
            <p>
              Correct drawing symbols do not guarantee connected rooms.
              Spatium checks reciprocal walls, enclosed rooms, a single
              boundary entrance and doorway accessibility. Rendering is
              blocked when syntax or spatial checks fail.
            </p>
          </details>

          <details>
            <summary>Research paper and project limitations</summary>
            <p>
              Inspired by Unified Vector Floorplan Generation via
              Markup Representation (Shiohara and Yamasaki,
              IEEE/CVF CVPR 2026).
            </p>
            <p>
              Spatium explores related ideas independently. It does not
              reproduce the original trained model or FML grammar.
              It is a conceptual residential research prototype,
              not professional CAD or building-code certification.
            </p>
          </details>
        </section>

        <footer className="research-end">
          <h2>Design your own space.</h2>
          <Link className="action" href="/studio">
            Open floor plan studio &rarr;
          </Link>
        </footer>

        <div className="sp-academic-credit">
          <p>Built as a semester project &middot; Fall 2026</p>
          <small>Department of Computer Science, University of Gujrat</small>
        </div>
      </div>
    </main>
  );
}
