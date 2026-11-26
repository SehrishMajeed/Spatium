import Link from "next/link";
import { SiteNav } from "@/components/SiteNav";

export const metadata = {
  title: "Research · Spatium",
  description:
    "Methodology and evaluation criteria for comparing unconstrained and grammar-constrained text-to-floorplan generation.",
};

export default function Research() {
  return (
    <main>
      <SiteNav current="Research" />
      <article className="research-article">
        <p className="eyebrow">Research methodology</p>
        <h1>What makes a generated floor plan reliable?</h1>
        <p className="intro">
          A language model can draw a neat rectangle and still leave a bedroom without a doorway.
          Spatium evaluates where decoding-time grammar constraints help, and why independent
          spatial verification remains essential.
        </p>

        <section>
          <h2>Controlled paired comparison</h2>
          <p>
            Each prompt is evaluated under identical decoding settings—same model, prompt format,
            temperature, token budget, and paired seed. In the baseline run, tokens are sampled
            unconstrained. In the constrained run, a GBNF grammar restricts output to the canonical
            15 × 9 box-drawing and room-label alphabet during decoding.
          </p>
        </section>

        <section>
          <h2>Three independent evaluation axes</h2>
          <ol>
            <li>
              <strong>Syntax &amp; dimensions:</strong> Does the raw output form an exact 15-column
              by 9-row grid using only allowed Unicode symbols without whitespace trimming or
              silent repair?
            </li>
            <li>
              <strong>Spatial layout &amp; accessibility:</strong> Are wall junctions reciprocal,
              rooms enclosed, exactly one boundary entrance present, and every labeled room
              reachable from that entrance through doorways?
            </li>
            <li>
              <strong>Requirement satisfaction:</strong> Do the detected room regions match the
              requested room counts from the user&apos;s brief?
            </li>
          </ol>
        </section>

        <section>
          <h2>Why rendering is gated</h2>
          <p>
            A grammar can guarantee legal characters and dimensions, yet still seal off a room by
            placing a legal wall character where a doorway belongs. To avoid presenting broken
            geometry as a valid floor plan, Spatium blocks 2D and isometric rendering whenever
            syntax or spatial checks fail, routing directly to coordinate-level source diagnostics.
          </p>
          <Link className="action" href="/">
            Open Workspace →
          </Link>
        </section>

        <section>
          <h2>Academic scope &amp; boundaries</h2>
          <p>
            Spatium is a single-storey conceptual residential research prototype inspired by{" "}
            <em>Unified Vector Floorplan Generation via Markup Representation</em> (Shiohara &amp;
            Yamasaki, IEEE/CVF CVPR 2026). It is not CAD software, structural engineering, or
            building-code certification, and does not claim exact reproduction of the paper&apos;s
            trained model or FML grammar.
          </p>
        </section>
      </article>
    </main>
  );
}
