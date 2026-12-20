"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { validPilotPlan } from "@/data/sample-plans";
import { parseFloorPlan } from "@/lib/spatial/parser";
import { RoomModel } from "@/components/visualization/RoomModel";
import { FloorPlanSvg } from "@/components/visualization/FloorPlanSvg";

const sample = parseFloorPlan(validPilotPlan);

const EXAMPLE_BRIEFS = [
  {
    label: "1 bed · bath · hall",
    brief: "One bedroom, one bathroom and one hall.",
  },
  {
    label: "Open kitchen layout",
    brief: "A small home with one bedroom, an open kitchen and a living area.",
  },
  {
    label: "5-room brief (pilot limit)",
    brief: "Two bedrooms, a kitchen, a bathroom and a living room.",
  },
] as const;

export function HomeBrief() {
  const router = useRouter();
  const [brief, setBrief] = useState("");
  const [flat, setFlat] = useState(false);
  const [error, setError] = useState(false);

  return (
    <section className="atelier" aria-labelledby="home-title">
      <div>
        <p className="eyebrow">AI floor plan studio</p>
        <h1 id="home-title">Describe your home. AI creates a floor plan you can explore.</h1>
        <p>
          Compare AI layouts side by side, check walls, doors, and room connections,
          and inspect valid single-storey plans in 2D and 3D.
        </p>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const trimmed = brief.trim();
            if (!trimmed) return setError(true);
            try {
              sessionStorage.setItem("spatium.pending", trimmed);
              router.push("/studio");
            } catch {
              setError(true);
            }
          }}
        >
          <textarea
            name="brief"
            aria-label="Describe your home"
            required
            maxLength={2000}
            rows={3}
            value={brief}
            placeholder="One bedroom, one bathroom and one hall."
            onChange={(event) => {
              setBrief(event.target.value);
              setError(false);
            }}
          />
          <div className="example-brief-row" aria-label="Example briefs">
            {EXAMPLE_BRIEFS.map((item) => (
              <button
                key={item.label}
                type="button"
                className="example-chip"
                onClick={() => {
                  setBrief(item.brief);
                  setError(false);
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="atelier-actions">
            <a href="#sample">Explore sample ↓</a>
            <button type="submit">Continue to studio →</button>
          </div>
        </form>
        {error && (
          <p role="alert">
            Enter a description or <a href="/studio">open Studio directly</a>.
          </p>
        )}
      </div>
      <figure>
        <figcaption>
          Four-room checked sample
          <button
            type="button"
            title={flat ? "Switch to interactive 3D view" : "Switch to 2D plan view"}
            onClick={() => setFlat(!flat)}
          >
            {flat ? "Show 3D" : "Show 2D"}
          </button>
        </figcaption>
        {sample.ok && (flat ? <FloorPlanSvg plan={sample.plan} /> : <RoomModel plan={sample.plan} />)}
      </figure>
    </section>
  );
}
