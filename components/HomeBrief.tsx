"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { validPilotPlan } from "@/data/sample-plans";
import { parseFloorPlan } from "@/lib/spatial/parser";
import { RoomModel } from "@/components/visualization/RoomModel";
import { FloorPlanSvg } from "@/components/visualization/FloorPlanSvg";

const sample = parseFloorPlan(validPilotPlan);

export function HomeBrief() {
  const router = useRouter();
  const [flat, setFlat] = useState(false);
  const [error, setError] = useState(false);
  return (
    <section className="atelier" aria-labelledby="home-title">
      <div>
        <p className="eyebrow">AI floor plan studio</p>
        <h1 id="home-title">Your home,<br />in plan.</h1>
        <p>Describe a single-storey home. Compare two AI layouts and explore checked plans in 2D and 3D.</p>
        <form onSubmit={(event) => {
          event.preventDefault();
          const brief = String(new FormData(event.currentTarget).get("brief")).trim();
          if (!brief) return setError(true);
          try {
            sessionStorage.setItem("spatium.pending", brief);
            router.push("/studio");
          } catch { setError(true); }
        }}>
          <textarea name="brief" aria-label="Describe your home" required maxLength={2000} rows={3}
            placeholder="Two bedrooms, a kitchen and a living room…" onChange={() => setError(false)} />
          <div><a href="#sample">Explore sample ↓</a><button>Continue to studio →</button></div>
        </form>
        {error && <p role="alert">Enter a description or <a href="/studio">open Studio directly</a>.</p>}
      </div>
      <figure>
        <figcaption>Four-room sample
          <button type="button" onClick={() => setFlat(!flat)}>{flat ? "Show 3D" : "Show 2D"}</button>
        </figcaption>
        {sample.ok && (flat ? <FloorPlanSvg plan={sample.plan} /> : <RoomModel plan={sample.plan} />)}
      </figure>
    </section>
  );
}
