"use client";

import { useState } from "react";
import Image from "next/image";
import { RoomModel } from "@/components/visualization/RoomModel";
import patexExample from "@/vendor/patex/examples/two_bedroom_blueprint.png";
import { disconnectedPilotPlan, invalidPilotPlan, validPilotPlan } from "@/data/sample-plans";
import { parseFloorPlan } from "@/lib/spatial/parser";
import { validateFloorPlan } from "@/lib/spatial/validator";
import { FloorPlanSvg } from "@/components/visualization/FloorPlanSvg";

const samples = {
  valid: { title: "Four-room residence", source: validPilotPlan },
  invalid: { title: "Invalid grid example", source: invalidPilotPlan },
  disconnected: { title: "Inaccessible rooms", source: disconnectedPilotPlan },
};
type SampleId = keyof typeof samples;

export function PlanPrototype({ workspace = false, isometricAvailable = false }: { workspace?: boolean; isometricAvailable?: boolean }) {
  const [sampleId, setSampleId] = useState<SampleId>("valid");
  const [raw, setRaw] = useState(false);
  const [isometric, setIsometric] = useState(workspace);
  const [exportStatus, setExportStatus] = useState("");
  const { source, title } = samples[sampleId];
  const result = parseFloorPlan(source);
  const validation = validateFloorPlan(source, { B: 1, T: 1, L: 1, K: 1 });
  const renderable = result.ok && validation.spatialValid;
  const blockedReason = !result.ok ? result.errors[0].message : validation.issues[0]?.message;
  function selectSample(id: SampleId) {
    setSampleId(id);
    setExportStatus("");
  }
  function downloadGrid() {
    const url = URL.createObjectURL(new Blob([source], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `spatium-${sampleId}-sample.txt`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setExportStatus("Grid download requested. Original spacing preserved.");
  }
  return (
    <section id="sample" className={workspace ? "workbench" : undefined} tabIndex={-1} aria-labelledby="sample-title">
      {workspace && <aside className="sample-library" aria-label="Sample library">
        <h2>Sample library</h2>
        <p className="library-hint">Compare a connected residence with character and room-access errors.</p>
        {Object.entries(samples).map(([id, sample]) => <button key={id} aria-pressed={sampleId === id} onClick={() => selectSample(id as SampleId)}>{sample.title}</button>)}
      </aside>}
      <div className="sheet">
      <div className="sheet-heading"><span className="eyebrow">Handcrafted sample</span><h2 id="sample-title">{title}</h2></div>
      <div className="drawing" key={`${sampleId}-${raw}-${isometric}`}>
        {raw ? <pre aria-label="Raw floor plan grid">{source.split(/(X)/).map((part, i) => part === "X" ? <mark key={i}>{part}</mark> : part)}</pre>
          : !renderable ? <div role="status"><h3>Drawing blocked</h3><p>{blockedReason}</p><p>{validation.syntaxValid ? "The grid uses valid characters, but its layout fails spatial checks." : "Fixing the character error is required before spatial checks can run."} The original grid is preserved.</p><button onClick={() => setRaw(true)}>Find it in the grid</button></div>
          : isometric && result.ok ? <div className="studio-model"><RoomModel plan={result.plan} /></div>
          : result.ok ? <FloorPlanSvg plan={result.plan} /> : null}
      </div>
      <div className="tools"><div role="group" aria-label="Drawing view"><button aria-pressed={isometric && !raw} onClick={() => { setRaw(false); setIsometric(true); }}>3D model</button><button aria-pressed={!raw && !isometric} onClick={() => { setRaw(false); setIsometric(false); }}>2D plan</button><button aria-pressed={raw} onClick={() => setRaw(true)}>Raw grid</button></div>
        <button className="export-grid" onClick={downloadGrid}>Download grid <span aria-hidden="true">↓</span></button>
        {!workspace && <label>Sample <select value={sampleId} onChange={e => selectSample(e.target.value as SampleId)}>{Object.entries(samples).map(([id, sample]) => <option key={id} value={id}>{sample.title}</option>)}</select></label>}</div>
      {workspace && <details><summary>PaTeX blueprint reference</summary>
        <Image src={patexExample} alt="PaTeX two-bedroom example in blueprint style" />
        <p>Isometric rendering by <a href="https://github.com/13forge/PaTeX">PaTeX (13Forge)</a>, Apache-2.0. Published two-bedroom sample.</p>
        {isometricAvailable && <a href="/patex-sample.png">View the locally rendered pilot blueprint</a>}
      </details>}
      </div>
      <p className="export-status" role="status">{exportStatus}</p>
      <details open={workspace || undefined}><summary>Plan checks</summary><p aria-live="polite">{validation.syntaxValid ? `Syntax valid. Spatial layout ${validation.spatialValid ? "valid" : "invalid"}. Room counts ${validation.requirementsMet ? "match" : "do not match"} the sample brief.` : validation.syntaxErrors.map(error => error.message).join(" ")}</p>{validation.issues.length > 0 && <ul>{validation.issues.map((finding, i) => <li key={`${finding.code}-${i}`}>{finding.message}{finding.row ? ` Row ${finding.row}, column ${finding.column}.` : ""}</li>)}</ul>}</details>
    </section>
  );
}
