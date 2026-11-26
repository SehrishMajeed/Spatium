import Link from "next/link";
import { SiteNav } from "@/components/SiteNav";
import { SpatialShowcase } from "@/components/prototype/SpatialShowcase";

export default function Home() {
  return <main id="top"><SiteNav current="Overview" />
    <section className="brief-home" aria-labelledby="headline">
      <header>
        <p className="eyebrow">Residential floor plan studio</p>
        <h1 id="headline">Start with the home <em>you imagine.</em></h1>
        <p>Describe the rooms and how they should connect. Bring your brief into Studio to inspect a sample floor plan.</p>
      </header>
      <form className="brief-form" action="/studio">
        <label htmlFor="brief">Your design brief</label>
        <textarea id="brief" name="brief" required maxLength={2000} rows={4} placeholder="A quiet bedroom away from the entrance, a kitchen opening onto the living room, and a bathroom near both." />
        <button type="submit">Open brief in Studio ↗</button>
      </form>
    </section>
    <SpatialShowcase />
    <footer><span>Spatium</span><Link href="/research">Explore the research ↗</Link></footer>
  </main>;
}
