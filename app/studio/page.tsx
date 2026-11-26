import { SiteNav } from "@/components/SiteNav";
import { PlanPrototype } from "@/components/prototype/PlanPrototype";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { Suspense } from "react";
import { StudioBrief } from "@/components/prototype/StudioBrief";

export default function Studio() {
  return (
    <main className="studio-page">
      <SiteNav current="Studio" />
      <header className="studio-heading"><div><p className="eyebrow">Plan workspace</p><h1>Inspect the plan.</h1></div><p className="studio-description">Switch views, trace a finding and export the untouched grid.</p><p className="prototype-label"><i /> Sample mode</p></header>
      <Suspense fallback={null}><StudioBrief /></Suspense>
      <PlanPrototype workspace isometricAvailable={existsSync(join(process.cwd(), "public", "patex-sample.png"))} />
    </main>
  );
}
