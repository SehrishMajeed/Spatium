import { roomListConcept } from "@/lib/spatial/room-brief";
import { validateFloorPlan } from "@/lib/spatial/validator";
import type { Attempt } from "@/types/workspace";

export function formatAttemptKindLabel(kind: string): string {
  if (kind === "Constrained") return "AI with drawing rules.";
  if (kind === "Baseline") return "AI without drawing rules.";
  return kind;
}

export function formatValidationSummary(report: ReturnType<typeof validateFloorPlan>): string {
  if (!report.syntaxValid) return "The AI couldn't create a readable floor plan.";
  if (!report.spatialValid) return "Some rooms are not connected correctly.";
  if (report.requirementsMet === false) return "The layout is connected, but the room counts don't match your brief.";
  if (report.requirementsMet === null) return "Layout passed geometry checks; room counts weren't verified automatically.";
  return "Passed all geometry and room-count checks.";
}

// Choose a display only. Never reorder or repair the research records.
export function generationResult(attempts: Attempt[]) {
  if (attempts.length === 0) {
    return {
      active: null,
      message: "No floor plan attempts yet. Describe your home and generate a layout.",
    };
  }

  const failed = attempts.find((item) => item.error);
  const incomplete = failed ? "Comparison incomplete. " : "";

  const evaluated = attempts
    .filter((item) => !item.error)
    .map((item) => ({
      item,
      report: validateFloorPlan(item.source, roomListConcept(item.prompt)?.counts),
    }));

  const fullyChecked = evaluated.filter(
    ({ report }) => report.spatialValid && report.requirementsMet === true,
  );
  const geometryOnly = evaluated.filter(
    ({ report }) => report.spatialValid && report.requirementsMet === null,
  );

  const pickModel = (list: typeof evaluated) =>
    list.find(({ item }) => item.kind === "Constrained")?.item ??
    list.find(({ item }) => item.kind === "Baseline")?.item;

  const fullPlan = pickModel(fullyChecked);
  if (fullPlan) {
    return {
      active: fullPlan,
      message: `${incomplete}${formatAttemptKindLabel(fullPlan.kind)} Passed geometry and room-count checks.`,
    };
  }

  const geometryPlan = pickModel(geometryOnly);
  if (geometryPlan) {
    return {
      active: geometryPlan,
      message: `${incomplete}${formatAttemptKindLabel(geometryPlan.kind)} Layout is connected; room counts weren't checked automatically for this brief.`,
    };
  }

  const draft = fullyChecked.find(({ item }) => item.kind === "Room-list concept")?.item;
  if (draft) {
    return {
      active: draft,
      message: `${incomplete}No AI layout passed all available checks. Showing a separate draft built from your room list.`,
    };
  }

  if (failed) {
    return {
      active: failed,
      message: "Generation failed. Your brief is ready to retry.",
    };
  }

  const fallback = attempts.find((item) => item.kind === "Constrained") ?? attempts[0];
  const fallbackReport = evaluated.find(({ item }) => item.id === fallback.id)?.report;
  const reason = fallbackReport ? formatValidationSummary(fallbackReport) : "Neither AI layout passed all available checks.";
  return {
    active: fallback,
    message: `Neither AI layout passed all available checks. ${reason} Review the findings or change your brief.`,
  };
}
