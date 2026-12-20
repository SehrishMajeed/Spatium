import { parseFloorPlan, type ParseFloorPlanOptions } from "@/lib/spatial/parser";
import { ROOM_LABELS, type FloorPlan, type ParseError, type RoomLabel } from "@/types/floor-plan";

type Direction = "N" | "E" | "S" | "W";
const directions: [Direction, number, number, Direction][] = [
  ["N", -1, 0, "S"], ["E", 0, 1, "W"], ["S", 1, 0, "N"], ["W", 0, -1, "E"],
];
const sockets: Record<string, string> = {
  "─": "EW", "│": "NS", "┌": "ES", "┐": "SW", "└": "NE", "┘": "NW",
  "├": "NES", "┤": "NSW", "┬": "ESW", "┴": "NEW", "┼": "NESW",
};
const key = (row: number, col: number) => `${row},${col}`;
const inBounds = (plan: FloorPlan, row: number, col: number) => row >= 0 && row < plan.height && col >= 0 && col < plan.width;
const isWalkable = (cell: string) => cell === " " || ROOM_LABELS.some((label) => label === cell);

export interface SpatialIssue {
  code: "WALL_CONNECTION" | "DOOR_PLACEMENT" | "ENTRANCE_COUNT" | "ROOM_LABEL" | "INACCESSIBLE_ROOM" | "UNENCLOSED_SPACE";
  message: string;
  row?: number;
  column?: number;
}

export type ValidationResult =
  | { syntaxValid: false; spatialValid: false; requirementsMet: null; issues: SpatialIssue[]; syntaxErrors: ParseError[] }
  | { syntaxValid: true; spatialValid: boolean; requirementsMet: boolean | null; issues: SpatialIssue[]; roomCounts: Record<RoomLabel, number> };

/** Deterministic pilot checks. It never modifies or repairs the raw source. */
export function validateFloorPlan(
  source: string,
  expectedRooms?: Partial<Record<RoomLabel, number>>,
  options?: ParseFloorPlanOptions,
): ValidationResult {
  const parsed = parseFloorPlan(source, options);
  if (!parsed.ok) return { syntaxValid: false, spatialValid: false, requirementsMet: null, issues: [], syntaxErrors: parsed.errors };
  const plan = parsed.plan;
  const issues: SpatialIssue[] = [];
  const issue = (code: SpatialIssue["code"], message: string, row?: number, column?: number) => issues.push({ code, message, row: row === undefined ? undefined : row + 1, column: column === undefined ? undefined : column + 1 });
  const entrances: [number, number][] = [];
  const roomCounts: Record<RoomLabel, number> = { B: 0, L: 0, K: 0, T: 0 };
  const labels: [number, number, RoomLabel][] = [];

  for (let row = 0; row < plan.height; row++) for (let col = 0; col < plan.width; col++) {
    const cell = plan.grid[row][col];
    if (cell in roomCounts) labels.push([row, col, cell as RoomLabel]);
    if (cell === "D") {
      const horizontal = col > 0 && col < plan.width - 1 && sockets[plan.grid[row][col - 1]]?.includes("E") && sockets[plan.grid[row][col + 1]]?.includes("W");
      const vertical = row > 0 && row < plan.height - 1 && sockets[plan.grid[row - 1][col]]?.includes("S") && sockets[plan.grid[row + 1][col]]?.includes("N");
      if (horizontal === vertical) {
        issue("DOOR_PLACEMENT", "A door must interrupt one straight wall.", row, col);
      } else if (horizontal) {
        if (inBounds(plan, row - 1, col) && sockets[plan.grid[row - 1][col]]?.includes("S")) {
          issue("WALL_CONNECTION", "Wall points S into a horizontal door without a matching connection.", row - 1, col);
        }
        if (inBounds(plan, row + 1, col) && sockets[plan.grid[row + 1][col]]?.includes("N")) {
          issue("WALL_CONNECTION", "Wall points N into a horizontal door without a matching connection.", row + 1, col);
        }
      } else if (vertical) {
        if (inBounds(plan, row, col - 1) && sockets[plan.grid[row][col - 1]]?.includes("E")) {
          issue("WALL_CONNECTION", "Wall points E into a vertical door without a matching connection.", row, col - 1);
        }
        if (inBounds(plan, row, col + 1) && sockets[plan.grid[row][col + 1]]?.includes("W")) {
          issue("WALL_CONNECTION", "Wall points W into a vertical door without a matching connection.", row, col + 1);
        }
      }
      if (row === 0 || row === plan.height - 1 || col === 0 || col === plan.width - 1) entrances.push([row, col]);
      continue;
    }
    const shape = sockets[cell];
    if (shape) for (const [dir, dr, dc, opposite] of directions) {
      const nr = row + dr, nc = col + dc;
      const neighbor = inBounds(plan, nr, nc) ? plan.grid[nr][nc] : undefined;
      const connection = Boolean(neighbor === "D" || (neighbor && sockets[neighbor]?.includes(opposite)));
      if (shape.includes(dir) && !connection) issue("WALL_CONNECTION", `Wall points ${dir} without a matching connection.`, row, col);
      if (!shape.includes(dir) && neighbor && sockets[neighbor]?.includes(opposite)) issue("WALL_CONNECTION", `Neighbor points ${opposite} into this wall without a matching connection.`, row, col);
    }
  }
  if (entrances.length !== 1) issue("ENTRANCE_COUNT", `Expected one boundary entrance; found ${entrances.length}.`);

  // Flood from outside first so exterior background spaces in non-rectangular
  // layouts are not counted as unlabeled interior rooms.
  const outside = new Set<string>();
  const queue: [number, number][] = [];
  for (let row = 0; row < plan.height; row++) for (let col = 0; col < plan.width; col++) {
    if ((row === 0 || col === 0 || row === plan.height - 1 || col === plan.width - 1) && isWalkable(plan.grid[row][col])) queue.push([row, col]);
  }
  for (let i = 0; i < queue.length; i++) {
    const [row, col] = queue[i], id = key(row, col);
    if (outside.has(id)) continue;
    outside.add(id);
    for (const [, dr, dc] of directions) {
      const nr = row + dr, nc = col + dc;
      if (inBounds(plan, nr, nc) && isWalkable(plan.grid[nr][nc]) && !outside.has(key(nr, nc))) queue.push([nr, nc]);
    }
  }
  for (const [row, col, label] of labels) if (outside.has(key(row, col))) issue("UNENCLOSED_SPACE", `${label} is open to the outside.`, row, col);

  const visitedRegions = new Set<string>();
  for (let row = 0; row < plan.height; row++) for (let col = 0; col < plan.width; col++) {
    const id = key(row, col);
    if (!isWalkable(plan.grid[row][col]) || outside.has(id) || visitedRegions.has(id)) continue;
    const regionQueue: [number, number][] = [[row, col]];
    const regionLabels: RoomLabel[] = [];
    for (let i = 0; i < regionQueue.length; i++) {
      const [rr, cc] = regionQueue[i], rid = key(rr, cc);
      if (visitedRegions.has(rid)) continue;
      visitedRegions.add(rid);
      const cell = plan.grid[rr][cc];
      if (cell in roomCounts) regionLabels.push(cell as RoomLabel);
      for (const [, dr, dc] of directions) {
        const nr = rr + dr, nc = cc + dc;
        const nid = key(nr, nc);
        if (inBounds(plan, nr, nc) && isWalkable(plan.grid[nr][nc]) && !outside.has(nid) && !visitedRegions.has(nid)) regionQueue.push([nr, nc]);
      }
    }
    if (regionLabels.length !== 1) issue("ROOM_LABEL", `A room region must contain exactly one label; found ${regionLabels.length}.`, row, col);
    if (regionLabels.length === 1) roomCounts[regionLabels[0]]++;
  }

  // An entrance connects its interior neighbor to every room reachable through door cells.
  const reachable = new Set<string>();
  const accessQueue: [number, number][] = entrances.slice();
  for (let i = 0; i < accessQueue.length; i++) {
    const [row, col] = accessQueue[i], id = key(row, col);
    if (reachable.has(id)) continue;
    reachable.add(id);
    for (const [, dr, dc] of directions) {
      const nr = row + dr, nc = col + dc;
      if (inBounds(plan, nr, nc) && (isWalkable(plan.grid[nr][nc]) || plan.grid[nr][nc] === "D") && !reachable.has(key(nr, nc))) accessQueue.push([nr, nc]);
    }
  }
  for (const [row, col, label] of labels) if (!reachable.has(key(row, col))) issue("INACCESSIBLE_ROOM", `${label} cannot be reached from the entrance.`, row, col);
  const spatialValid = issues.length === 0;
  const requirementsMet =
    expectedRooms === undefined
      ? null
      : ROOM_LABELS.every((label) => roomCounts[label] === (expectedRooms[label] ?? 0));
  return { syntaxValid: true, spatialValid, requirementsMet, issues, roomCounts };
}
