"use client";

import { useState } from "react";
import { validPilotPlan } from "@/data/sample-plans";
import { parseFloorPlan } from "@/lib/spatial/parser";
import { validateFloorPlan } from "@/lib/spatial/validator";
import { RoomModel } from "@/components/visualization/RoomModel";
import { FloorPlanSvg } from "@/components/visualization/FloorPlanSvg";

export function DesignDesk() {
  const [brief,setBrief] = useState("");
  const [grid,setGrid] = useState<string|null>(null);
  const [pending,setPending] = useState(false);
  const [concept,setConcept] = useState(false);
  const [error,setError] = useState("");
  const [flat,setFlat] = useState(false);
  const source = grid ?? validPilotPlan;
  const parsed = parseFloorPlan(source);
  const report = validateFloorPlan(source);
  return <section className="design-desk">
    <div className="desk-input"><h1>Describe your <em>home.</em></h1>
      <form className="brief-form" onSubmit={async event => {
        event.preventDefault(); if (pending || !brief.trim()) return;
        setPending(true); setError(""); setGrid(null);
        try {
          const response = await fetch("/api/plan", {method:"POST", headers:{"Content-Type":"application/json","x-spatium-client":"studio"}, body:JSON.stringify({brief})});
          const result = await response.json();
          if (!response.ok) throw new Error(result.error);
          setGrid(result.concept ?? result.grid);
          setConcept(Boolean(result.concept));
        } catch (e) { setError(e instanceof Error ? e.message : "Please try again."); }
        finally { setPending(false); }
      }}>
        <label htmlFor="brief">What would you like to build?</label>
        <textarea id="brief" value={brief} onChange={e=>setBrief(e.target.value)} disabled={pending} maxLength={2000} rows={4} placeholder="I’d like morning light in the kitchen and a quiet place to sleep…" />
        <button disabled={pending || !brief.trim()}>{pending ? "Drawing…" : "Create floor plan →"}</button>
      </form>
    </div>
    <figure className="desk-figure" aria-live="polite">
      <figcaption>{pending ? "Drawing your layout…" : error ? "Generation interrupted" : grid === null ? "Example residence" : concept ? "Room-list concept · based on your brief" : "Your generated layout"}</figcaption>
      {error ? <p role="alert">{error}</p> : pending ? <div className="draft-loading" aria-hidden="true"/> : parsed.ok && report.spatialValid ? <>
        {flat ? <FloorPlanSvg plan={parsed.plan}/> : <RoomModel plan={parsed.plan}/>}
        <button onClick={()=>setFlat(!flat)}>{flat ? "View in 3D" : "View in 2D"}</button>
      </> : <><h2>This layout needs another attempt.</h2><p>{report.syntaxValid ? report.issues[0]?.message : report.syntaxErrors[0]?.message}</p><details><summary>Inspect drawing grid</summary><pre>{source}</pre></details></>}
    </figure>
  </section>;
}
