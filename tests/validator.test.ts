import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { validPilotPlan, invalidPilotPlan, disconnectedPilotPlan } from "@/data/sample-plans";
import { validateFloorPlan } from "@/lib/spatial/validator";

const replaceAt = (source: string, row: number, col: number, value: string) => {
  const lines = source.split("\n");
  const cells = Array.from(lines[row]);
  cells[col] = value;
  lines[row] = cells.join("");
  return lines.join("\n");
};

describe("spatial pilot validation", () => {
  it("accepts the handcrafted plan and its specified room counts", () => {
    const result = validateFloorPlan(validPilotPlan, { B: 1, T: 1, L: 1, K: 1 });
    expect(result).toMatchObject({ syntaxValid: true, spatialValid: true, requirementsMet: true });
  });

  it("keeps parser failures separate from spatial findings", () => {
    const result = validateFloorPlan(invalidPilotPlan);
    expect(result).toMatchObject({ syntaxValid: false, spatialValid: false, requirementsMet: null });
    if (!result.syntaxValid) expect(result.syntaxErrors[0]).toMatchObject({ code: "INVALID_CHARACTER", row: 5, column: 8 });
  });

  it("finds inaccessible rooms in the original syntax-valid sample", () => {
    const result = validateFloorPlan(disconnectedPilotPlan);
    expect(result).toMatchObject({ syntaxValid: true, spatialValid: false });
    expect(result.issues.filter((item) => item.code === "INACCESSIBLE_ROOM")).toHaveLength(2);
  });

  it("finds a missing entrance and inaccessible rooms", () => {
    const result = validateFloorPlan(replaceAt(validPilotPlan, 8, 4, "─"));
    expect(result.issues.map((item) => item.code)).toContain("ENTRANCE_COUNT");
    expect(result.issues.map((item) => item.code)).toContain("INACCESSIBLE_ROOM");
  });

  it("finds a broken wall connection and a misplaced door", () => {
    const result = validateFloorPlan(replaceAt(replaceAt(validPilotPlan, 0, 1, " "), 2, 2, "D"));
    expect(result.issues.map((item) => item.code)).toContain("WALL_CONNECTION");
    expect(result.issues.map((item) => item.code)).toContain("DOOR_PLACEMENT");
  });

  it("reports unmet room counts including unrequested extra rooms", () => {
    const result = validateFloorPlan(validPilotPlan, { B: 2 });
    expect(result).toMatchObject({ syntaxValid: true, spatialValid: true, requirementsMet: false });

    const partialMatch = validateFloorPlan(validPilotPlan, { B: 1 });
    expect(partialMatch).toMatchObject({ syntaxValid: true, spatialValid: true, requirementsMet: false });
  });

  it("rejects T-junction wall sockets pointing into the side of a horizontal door", () => {
    const tJunctionIntoDoor = replaceAt(validPilotPlan, 3, 4, "│");
    const result = validateFloorPlan(tJunctionIntoDoor);
    expect(result.syntaxValid).toBe(true);
    expect(result.spatialValid).toBe(false);
    expect(result.issues.some((item) => item.code === "WALL_CONNECTION" && item.row === 4 && item.column === 5)).toBe(true);
  });

  it("does not count exterior background spaces in non-rectangular layouts as unlabeled rooms", () => {
    const lShaped = [
      "┌────┐    ",
      "│ B  │    ",
      "│    ├────┐",
      "│    D L  │",
      "└───D┴────┘",
    ];
    // Pad width to 11 uniformly
    const grid = [
      "┌────┐     ",
      "│ B  │     ",
      "│    ├────┐",
      "│    D L  │",
      "└───D┴────┘",
    ].join("\n");
    const result = validateFloorPlan(grid, { B: 1, L: 1 }, { width: 11, height: 5 });
    expect(result).toMatchObject({ syntaxValid: true, spatialValid: true, requirementsMet: true });
    expect(lShaped).toHaveLength(5);
  });

  it("ensures both layouts in pilot-topology-dev.gbnf are spatially valid", () => {
    const grammar = readFileSync(path.join(process.cwd(), "grammars", "pilot-topology-dev.gbnf"), "utf8");
    const layouts = [...grammar.matchAll(/layout-[ab]\s*::=\s*"([^"]+)"/g)].map((m) =>
      m[1].replaceAll("\\n", "\n"),
    );
    expect(layouts).toHaveLength(2);
    for (const layout of layouts) {
      expect(validateFloorPlan(layout, { B: 1, K: 1, L: 1, T: 1 })).toMatchObject({
        syntaxValid: true,
        spatialValid: true,
        requirementsMet: true,
      });
    }
  });
});
