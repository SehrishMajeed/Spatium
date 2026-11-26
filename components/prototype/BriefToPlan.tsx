"use client";

import { useEffect, useRef, useState } from "react";
import { validPilotPlan } from "@/data/sample-plans";
import { parseFloorPlan } from "@/lib/spatial/parser";
import { FloorPlanSvg } from "@/components/visualization/FloorPlanSvg";

const sample = parseFloorPlan(validPilotPlan);

export function BriefToPlan() {
  const plate = useRef<HTMLElement>(null);
  const touched = useRef(false);
  const [view, setView] = useState<"grid" | "plan">("plan");
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches || !plate.current || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || touched.current || motion.matches) return;
      setView("grid");
      setPlaying(true);
      observer.disconnect();
    }, { threshold: 0.45 });
    observer.observe(plate.current);
    const stop = () => {
      if (motion.matches) {
        setPlaying(false);
        setView("plan");
        observer.disconnect();
      }
    };
    motion.addEventListener("change", stop);
    return () => { observer.disconnect(); motion.removeEventListener("change", stop); };
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => { setView("plan"); setPlaying(false); }, 1350);
    return () => window.clearTimeout(timer);
  }, [playing]);

  function choose(next: typeof view) {
    touched.current = true;
    setPlaying(false);
    setView(next);
  }

  return <figure ref={plate} className="project-plate demo-plate">
    <div className="plate-heading"><span>Residential study</span><span>Handcrafted demo</span></div>
    <blockquote className="sample-brief">“One bedroom, a bathroom, a living room and a kitchen.”</blockquote>
    <div className="demo-canvas" key={view}>
      {view === "grid" ? <pre aria-label="Source grid">{validPilotPlan}</pre> : sample.ok && <FloorPlanSvg plan={sample.plan} />}
    </div>
    <figcaption><div role="group" aria-label="Sample representation">
      <button aria-pressed={view === "grid"} onClick={() => choose("grid")}>Source grid</button>
      <button aria-pressed={view === "plan"} onClick={() => choose("plan")}>2D plan</button>
    </div><span>15 × 9 cells</span></figcaption>
  </figure>;
}
