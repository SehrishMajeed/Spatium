import { describe, expect, it } from "vitest";
import { invalidPilotPlan, validPilotPlan } from "@/data/sample-plans";
import { parseFloorPlan } from "@/lib/spatial/parser";

describe("parseFloorPlan", () => {
  it("parses the 15 by 9 pilot fixture without changing meaningful spaces", () => {
    const result = parseFloorPlan(validPilotPlan);

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.plan.width).toBe(15);
    expect(result.plan.height).toBe(9);
    expect(result.plan.grid[1][3]).toBe("B");
    expect(result.plan.source).toBe(validPilotPlan);
  });

  it("accepts CRLF input and one conventional terminal newline", () => {
    const crlfPlan = `${validPilotPlan.replaceAll("\n", "\r\n")}\r\n`;
    const result = parseFloorPlan(crlfPlan);

    expect(result.ok).toBe(true);
    if (result.ok) expect(result.plan.source).toBe(validPilotPlan);
  });

  it("rejects an extra blank row instead of silently trimming it", () => {
    const result = parseFloorPlan(`${validPilotPlan}\n\n`);

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.some((error) => error.code === "WRONG_HEIGHT")).toBe(true);
  });

  it("reports invalid characters with one-based row and column evidence", () => {
    const result = parseFloorPlan(invalidPilotPlan);

    expect(result.ok).toBe(false);
    if (result.ok) return;

    expect(result.errors).toContainEqual(
      expect.objectContaining({
        code: "INVALID_CHARACTER",
        found: "X",
        row: 5,
        column: 8,
      }),
    );
  });

  it("reports every row whose Unicode-aware width is wrong", () => {
    const shortRowPlan = validPilotPlan.replace("│  B   │  T   │", "│ B │");
    const result = parseFloorPlan(shortRowPlan);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors).toContainEqual(
        expect.objectContaining({ code: "WRONG_WIDTH", row: 2 }),
      );
    }
  });

  it("rejects empty input explicitly", () => {
    expect(parseFloorPlan("")).toEqual({
      ok: false,
      errors: [{ code: "EMPTY_INPUT", message: "The floor plan is empty." }],
    });
  });
});
