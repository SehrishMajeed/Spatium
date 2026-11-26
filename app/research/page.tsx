import Link from "next/link";
import { SiteNav } from "@/components/SiteNav";

export const metadata = { title: "Research · Spatium" };
export default function Research() {
  return <main><SiteNav current="Research" /><article className="research-article">
    <p className="eyebrow">Research method</p><h1>What makes a floor plan reliable?</h1>
    <p className="intro">A model can draw a neat rectangle and still leave a bedroom without a door. Spatium studies where constraints help, and where a plan needs independent checks.</p>
    <section><h2>The comparison</h2><p>The planned experiment gives the same small model the same descriptions, settings and paired seeds. In one run it chooses its output freely. In the other, a grammar restricts the symbols and grid dimensions during generation.</p></section>
    <section><h2>Three questions for each plan</h2><ol><li>Does the grid use the allowed symbols and dimensions?</li><li>Are the rooms enclosed, connected and accessible?</li><li>Does the layout satisfy the requested rooms and relationships?</li></ol></section>
    <section><h2>What you can try today</h2><p>The studio demonstrates the first check with two handcrafted samples. Model comparisons, spatial checks and measured results are later milestones. Failed and incomplete generations will count in the comparison.</p><Link className="action" href="/studio">Inspect a sample →</Link></section>
    <section><h2>Why a door matters</h2><p>A grammar can restrict a model to valid wall, door and room symbols. Replacing a door with a legal wall symbol could still seal off a room. That is why the experiment measures syntax, accessibility and requested features independently.</p><p>The intended product flow continues from the grid to an isometric view. The current studio uses the same grid for a working 2D preview.</p></section>
  </article></main>;
}
