import {
  FLOOR_PLAN_CHARACTERS,
  PILOT_GRID_HEIGHT,
  PILOT_GRID_WIDTH,
  type FloorPlanCharacter,
  type ParseError,
  type ParseFloorPlanResult,
} from "@/types/floor-plan";

const allowedCharacters = new Set<string>(FLOOR_PLAN_CHARACTERS);

export interface ParseFloorPlanOptions {
  width?: number;
  height?: number;
}

/**
 * Parses the frozen pilot representation without trimming meaningful cells.
 * CRLF is normalized to LF and one conventional final newline is accepted.
 */
export function parseFloorPlan(
  input: string,
  options: ParseFloorPlanOptions = {},
): ParseFloorPlanResult {
  const width = options.width ?? PILOT_GRID_WIDTH;
  const height = options.height ?? PILOT_GRID_HEIGHT;

  if (!Number.isInteger(width) || width <= 0) {
    throw new RangeError(`Expected a positive integer width, received ${String(width)}.`);
  }
  if (!Number.isInteger(height) || height <= 0) {
    throw new RangeError(`Expected a positive integer height, received ${String(height)}.`);
  }

  const normalized = input.replaceAll("\r\n", "\n").replaceAll("\r", "\n");
  if (normalized.trim().length === 0) {
    return {
      ok: false,
      errors: [{ code: "EMPTY_INPUT", message: "The floor plan is empty." }],
    };
  }

  const source = normalized.endsWith("\n") ? normalized.slice(0, -1) : normalized;
  const rows = source.split("\n");
  const errors: ParseError[] = [];

  if (rows.length !== height) {
    errors.push({
      code: "WRONG_HEIGHT",
      message: `Expected ${height} rows but found ${rows.length}.`,
    });
  }

  rows.forEach((row, rowIndex) => {
    const cells = Array.from(row);

    if (cells.length !== width) {
      errors.push({
        code: "WRONG_WIDTH",
        message: `Row ${rowIndex + 1} must contain ${width} cells; found ${cells.length}.`,
        row: rowIndex + 1,
      });
    }

    cells.forEach((cell, columnIndex) => {
      if (!allowedCharacters.has(cell)) {
        errors.push({
          code: "INVALID_CHARACTER",
          message: `Character ${JSON.stringify(cell)} is not allowed at row ${rowIndex + 1}, column ${columnIndex + 1}.`,
          row: rowIndex + 1,
          column: columnIndex + 1,
          found: cell,
        });
      }
    });
  });

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    plan: {
      width,
      height,
      grid: rows.map((row) => Array.from(row) as FloorPlanCharacter[]),
      source,
    },
  };
}
