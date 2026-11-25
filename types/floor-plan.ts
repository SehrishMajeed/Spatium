export const PILOT_GRID_WIDTH = 15;
export const PILOT_GRID_HEIGHT = 9;

export const WALL_CHARACTERS = [
  "─",
  "│",
  "┌",
  "┐",
  "└",
  "┘",
  "├",
  "┤",
  "┬",
  "┴",
  "┼",
] as const;

export const ROOM_LABELS = ["B", "L", "K", "T"] as const;
export const FLOOR_PLAN_CHARACTERS = [
  ...WALL_CHARACTERS,
  ...ROOM_LABELS,
  "D",
  " ",
] as const;

export type WallCharacter = (typeof WALL_CHARACTERS)[number];
export type RoomLabel = (typeof ROOM_LABELS)[number];
export type FloorPlanCharacter = (typeof FLOOR_PLAN_CHARACTERS)[number];

export interface FloorPlan {
  width: number;
  height: number;
  grid: FloorPlanCharacter[][];
  source: string;
}

export type ParseErrorCode =
  | "EMPTY_INPUT"
  | "WRONG_HEIGHT"
  | "WRONG_WIDTH"
  | "INVALID_CHARACTER";

export interface ParseError {
  code: ParseErrorCode;
  message: string;
  row?: number;
  column?: number;
  found?: string;
}

export type ParseFloorPlanResult =
  | { ok: true; plan: FloorPlan }
  | { ok: false; errors: ParseError[] };
