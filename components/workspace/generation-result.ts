import { roomListConcept } from "@/lib/spatial/room-brief";
import { validateFloorPlan } from "@/lib/spatial/validator";
import type { Attempt } from "@/types/workspace";

// Choose a display only. Never reorder or repair the research records.
export function generationResult(attempts: Attempt[]) {
  const failed = attempts.find((item) => item.error);
  const checked = attempts.filter((item) => {
    if (item.error) return false;
    const report = validateFloorPlan(item.source, roomListConcept(item.prompt)?.counts);
    return report.spatialValid && report.requirementsMet !== false;
  });
  const plan = checked.find((item) => item.kind === "Constrained")
    ?? checked.find((item) => item.kind === "Baseline");
  const draft = checked.find((item) => item.kind === "Room-list concept");
  const incomplete = failed ? "Comparison incomplete. " : "";
  if (plan) return { active: plan, message: incomplete + plan.kind + " layout passed spatial checks." };
  if (draft) return {
    active: draft,
    message: incomplete + "No AI layout passed all available checks. Showing a separate draft built from your room list.",
  };
  if (failed) return { active: failed, message: "Generation failed. Your brief is ready to retry." };
  return {
    active: attempts.find((item) => item.kind === "Constrained") ?? attempts[0],
    message: "Neither AI layout passed all available checks. Review the findings or change your brief.",
  };
}
