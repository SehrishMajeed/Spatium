import { describe, expect, it } from "vitest";
import { invalidPilotPlan, validPilotPlan } from "@/data/sample-plans";
import { parseFloorPlan } from "@/lib/spatial/parser";

describe("parseFloorPlan", () => {
  it("reports arbitrary unsupported symbols by Unicode cell without replacing source", () => {
    const source = validPilotPlan.replace("B", "😀").replace("K", "?");
    const result = parseFloorPlan(source);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors).toEqual(expect.arrayContaining([
      expect.objectContaining({found:"😀",row:2,column:4}),
      expect.objectContaining({found:"?",row:6,column:11}),
    ]));
    expect(result.errors.some(error => error.code === "WRONG_WIDTH")).toBe(false);
    expect(source).toContain("😀");
  });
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

  it("rejects empty and whitespace-only input explicitly", () => {
    expect(parseFloorPlan("")).toEqual({
      ok: false,
      errors: [{ code: "EMPTY_INPUT", message: "The floor plan is empty." }],
    });
    expect(parseFloorPlan("\n")).toEqual({
      ok: false,
      errors: [{ code: "EMPTY_INPUT", message: "The floor plan is empty." }],
    });
    expect(parseFloorPlan("   \r\n  ")).toEqual({
      ok: false,
      errors: [{ code: "EMPTY_INPUT", message: "The floor plan is empty." }],
    });
  });

  it("validates positive integer width and height options", () => {
    expect(() => parseFloorPlan(validPilotPlan, { width: 0 })).toThrow(RangeError);
    expect(() => parseFloorPlan(validPilotPlan, { height: -1 })).toThrow(RangeError);
    expect(() => parseFloorPlan(validPilotPlan, { width: 15.5 })).toThrow(RangeError);
  });
});
