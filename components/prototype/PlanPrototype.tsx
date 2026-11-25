"use client";

import { useMemo, useState } from "react";
import { invalidPilotPlan, validPilotPlan } from "@/data/sample-plans";
import { parseFloorPlan } from "@/lib/spatial/parser";
import { FloorPlanSvg } from "@/components/visualization/FloorPlanSvg";

type View = "2d" | "raw";
type Fixture = "valid" | "invalid";

export function PlanPrototype() {
  const [view, setView] = useState<View>("2d");
  const [fixture, setFixture] = useState<Fixture>("valid");
  const source = fixture === "valid" ? validPilotPlan : invalidPilotPlan;
  const result = useMemo(() => parseFloorPlan(source), [source]);

  return (
    <section className="prototype-shell" aria-labelledby="prototype-title">
      <div className="prototype-toolbar">
        <div>
          <p className="eyebrow">Milestone 1 · Representation prototype</p>
          <h2 id="prototype-title">A plan the system can explain</h2>
        </div>
        <div className="controls" aria-label="Prototype controls">
          <label>
            Fixture
            <select value={fixture} onChange={(event) => setFixture(event.target.value as Fixture)}>
              <option value="valid">Valid four-room plan</option>
              <option value="invalid">Invalid character example</option>
            </select>
          </label>
          <div className="segmented-control" aria-label="Plan view">
            <button className={view === "2d" ? "active" : ""} onClick={() => setView("2d")}>
              2D view
            </button>
            <button className={view === "raw" ? "active" : ""} onClick={() => setView("raw")}>
              Raw grid
            </button>
          </div>
        </div>
      </div>

      <div className="prototype-grid">
        <div className="canvas-panel">
          {view === "raw" ? (
            <pre className="raw-grid" aria-label="Raw floor plan grid">{source}</pre>
          ) : result.ok ? (
            <FloorPlanSvg plan={result.plan} />
          ) : (
            <div className="blocked-render" role="status">
              <span aria-hidden="true">!</span>
              <strong>Rendering blocked</strong>
              <p>Invalid geometry is never shown as a successful result.</p>
            </div>
          )}
        </div>

        <aside className="inspection-panel" aria-live="polite">
          <div className={`status-pill ${result.ok ? "valid" : "invalid"}`}>
            <span aria-hidden="true" />
            {result.ok ? "Syntax valid" : "Syntax invalid"}
          </div>
          <h3>Parser report</h3>
          {result.ok ? (
            <dl className="plan-facts">
              <div><dt>Grid</dt><dd>{result.plan.width} × {result.plan.height}</dd></div>
              <div><dt>Representation</dt><dd>Unicode cell grid</dd></div>
              <div><dt>Rooms</dt><dd>4 labeled zones</dd></div>
              <div><dt>Entrance</dt><dd>Boundary door</dd></div>
            </dl>
          ) : (
            <ul className="error-list">
              {result.errors.map((error, index) => (
                <li key={`${error.code}-${index}`}>{error.message}</li>
              ))}
            </ul>
          )}
          <p className="scope-note">
            This milestone verifies syntax and rendering only. Spatial validity and user requirements
            are separate checks planned for Milestone 3.
          </p>
        </aside>
      </div>
    </section>
  );
}
