"use client";

import { useState } from "react";
import Link from "next/link";
import { FloorPlanSvg } from "@/components/visualization/FloorPlanSvg";
import { invalidPilotPlan, validPilotPlan } from "@/data/sample-plans";
import { parseFloorPlan } from "@/lib/spatial/parser";
import { RoomModel } from "@/components/visualization/RoomModel";
import { validateFloorPlan } from "@/lib/spatial/validator";

const parsedPlan = parseFloorPlan(validPilotPlan);
const spatiallyValid = validateFloorPlan(validPilotPlan).spatialValid;

export function SpatialShowcase() {
  const [view, setView] = useState<"compare" | "spatial">("compare");

  return (
    <section className="result-stage" aria-labelledby="result-stage-title">
      <header className="result-stage-bar">
        <div>
          <span className="live-dot" aria-hidden="true" />
          <span>Floor plan study · handcrafted examples</span>
        </div>
        <div className="stage-switch" role="group" aria-label="Result preview">
          <button aria-pressed={view === "compare"} onClick={() => setView("compare")}>Compare</button>
          <button aria-pressed={view === "spatial"} onClick={() => setView("spatial")}>3D preview</button>
        </div>
      </header>

      <div className="brief-strip">
        <span>Brief</span>
        <p id="result-stage-title">One bedroom, bathroom, kitchen and living room.</p>
        <Link href="/studio" aria-label="Open this sample in the plan studio">Open in studio <span aria-hidden="true">↗</span></Link>
      </div>

      {view === "compare" ? (
        <div className="comparison-grid">
          <article className="outcome-card outcome-failed">
            <header><h2>Broken grid</h2><span className="status-badge status-warning">Drawing blocked</span></header>
            <div className="raw-preview" aria-label="Handcrafted grid containing an invalid character">
              <pre>{invalidPilotPlan.split(/(X)/).map((part, index) => part === "X" ? <mark key={index}>{part}</mark> : part)}</pre>
              <span className="issue-pin">X</span>
            </div>
            <footer><div><strong>1</strong><span>syntax issue</span></div><p>Unexpected character at row 5, column 8.</p></footer>
          </article>

          <article className="outcome-card outcome-valid">
            <header><h2>Connected residence</h2><span className="status-badge status-pass">Checks passed</span></header>
            <div className="plan-preview">
              {parsedPlan.ok && spatiallyValid && <FloorPlanSvg plan={parsedPlan.plan} />}
              <span className="constraint-ring" aria-hidden="true" />
            </div>
            <footer><div><strong>0</strong><span>syntax issues</span></div><p>Valid characters, connected rooms and one entrance.</p></footer>
          </article>
        </div>
      ) : (
        <div className="spatial-preview" aria-label="Three-dimensional concept preview of the validated sample plan">
          <div className="spatial-copy"><h2>Room connections</h2><p>Follow the amber doorways from the entrance into each room.</p></div>
          {parsedPlan.ok && spatiallyValid && <RoomModel plan={parsedPlan.plan}/>}
        </div>
      )}
    </section>
  );
}
