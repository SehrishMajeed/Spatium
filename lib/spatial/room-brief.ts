import type { RoomLabel } from "@/types/floor-plan";

export const MAX_CONCEPT_ROOMS = 8;

export type RoomBriefStatus =
  | "supported"
  | "unsupported_count"
  | "unrecognized";

export interface ExtractedRoomBrief {
  status: RoomBriefStatus;
  counts: Record<RoomLabel, number>;
  totalRooms: number;
  maxRooms: number;
  openPlan: boolean;
  small: boolean;
  reason: string | null;
  unrecognizedTokens: string[];
}

const ROOM_NAME_MAP: Record<string, RoomLabel> = {
  "living room": "L",
  "living area": "L",
  "living space": "L",
  lounge: "L",
  hall: "L",
  parlor: "L",
  bedroom: "B",
  kitchenette: "K",
  kitchen: "K",
  bathroom: "T",
  washroom: "T",
  restroom: "T",
  toilet: "T",
};

const NUMBER_WORDS: Record<string, number> = {
  a: 1,
  an: 1,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
};

const ROOM_PATTERN =
  /\b(?:(a|an|one|two|three|four|five|six|seven|eight|nine|ten|\d+)\s+)?(?:(small|compact|tiny|modern|simple|cozy|open)\s+)?(living room|living area|living space|bedroom|bathroom|washroom|restroom|toilet|kitchenette|kitchen|lounge|hall|parlor)s?\b/gi;

const FILLER_WORDS = new Set([
  "make",
  "build",
  "design",
  "draw",
  "generate",
  "show",
  "give",
  "please",
  "me",
  "my",
  "our",
  "a",
  "an",
  "the",
  "home",
  "house",
  "apartment",
  "flat",
  "floor",
  "plan",
  "floorplan",
  "layout",
  "with",
  "and",
  "plus",
  "i",
  "want",
  "need",
  "would",
  "like",
  "create",
  "for",
  "of",
  "in",
  "single",
  "storey",
  "story",
  "small",
  "compact",
  "tiny",
  "modern",
  "simple",
  "cozy",
  "open",
]);

/**
 * Extracts structured room counts and modifiers from a natural-language brief.
 * Bare "room" is intentionally not mapped to a bedroom.
 * Requests exceeding maxRooms (8) return status "unsupported_count" rather than
 * silently failing or altering the requested counts.
 */
export function extractRoomBrief(brief: string): ExtractedRoomBrief {
  const counts: Record<RoomLabel, number> = { B: 0, K: 0, L: 0, T: 0 };
  const openPlan = /\bopen[\s-]+(?:kitchen|kitchenette|plan|concept|living)\b/i.test(brief);
  const small = /\b(small|compact|tiny|cozy)\b/i.test(brief);

  const normalized = brief.toLowerCase();
  const stripped = normalized.replace(
    ROOM_PATTERN,
    (_, countToken: string | undefined, _modifier: string | undefined, name: string) => {
      const label = ROOM_NAME_MAP[name.toLowerCase()];
      if (label) {
        const parsedCount = countToken
          ? (NUMBER_WORDS[countToken.toLowerCase()] ?? Number(countToken))
          : 1;
        if (Number.isFinite(parsedCount) && parsedCount > 0) {
          counts[label] += parsedCount;
        }
      }
      return " ";
    },
  );

  const tokens = stripped
    .replace(/[.,!;:\-()/?\\"']/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  const unrecognizedTokens = tokens.filter((token) => !FILLER_WORDS.has(token));
  const totalRooms = counts.B + counts.K + counts.L + counts.T;

  if (totalRooms === 0) {
    return {
      status: "unrecognized",
      counts,
      totalRooms,
      maxRooms: MAX_CONCEPT_ROOMS,
      openPlan,
      small,
      reason: "No supported room types were found in the description.",
      unrecognizedTokens,
    };
  }

  if (unrecognizedTokens.length > 0) {
    return {
      status: "unrecognized",
      counts,
      totalRooms,
      maxRooms: MAX_CONCEPT_ROOMS,
      openPlan,
      small,
      reason: `Unrecognized details left for AI generation: ${unrecognizedTokens.join(", ")}.`,
      unrecognizedTokens,
    };
  }

  if (totalRooms > MAX_CONCEPT_ROOMS) {
    return {
      status: "unsupported_count",
      counts,
      totalRooms,
      maxRooms: MAX_CONCEPT_ROOMS,
      openPlan,
      small,
      reason: `Requested ${totalRooms} rooms, which exceeds the ${MAX_CONCEPT_ROOMS}-room layout capacity.`,
      unrecognizedTokens: [],
    };
  }

  return {
    status: "supported",
    counts,
    totalRooms,
    maxRooms: MAX_CONCEPT_ROOMS,
    openPlan,
    small,
    reason: null,
    unrecognizedTokens: [],
  };
}

/**
 * Builds a deterministic 15×9 fallback room-list draft only for supported
 * briefs within the 8-room capacity (excluding open-plan requests whose
 * shared partitions are not modeled by the simple row divider).
 */
export function roomListConcept(brief: string) {
  const request = extractRoomBrief(brief);

  if (
    request.status !== "supported" ||
    request.openPlan ||
    request.totalRooms > MAX_CONCEPT_ROOMS
  ) return null;

  const rooms = (
    Object.entries(request.counts) as [RoomLabel, number][]
  ).flatMap(([label, count]) =>
    Array<RoomLabel>(count).fill(label)
  );

  const grid = Array.from(
    { length: 9 },
    () => Array<string>(15).fill(" ")
  );

  const walls = Array.from(
    { length: 9 },
    () => Array<boolean>(15).fill(false)
  );

  const doors: [number, number][] = [];

  const rows = rooms.length <= 4 ? 1 : 2;
  const topCount = Math.ceil(rooms.length / rows);
  let index = 0;

  for (let row = 0; row < rows; row++) {
    const count = row === 0
      ? topCount
      : rooms.length - topCount;

    const top = Math.round(row * 8 / rows);
    const bottom = Math.round((row + 1) * 8 / rows);

    for (let i = 0; i < count; i++) {
      const left = Math.round(i * 14 / count);
      const right = Math.round((i + 1) * 14 / count);

      for (let x = left; x <= right; x++) {
        walls[top][x] = true;
        walls[bottom][x] = true;
      }

      for (let y = top; y <= bottom; y++) {
        walls[y][left] = true;
        walls[y][right] = true;
      }

      const center = Math.floor((left + right) / 2);

      grid[Math.floor((top + bottom) / 2)][center] =
        rooms[index++];

      if (i > 0) {
        doors.push([top + 1, left]);
      }

      if (row === 0 && i === 0) {
        doors.push([0, center]);
      }
    }
  }

  if (rows === 2) {
    doors.push([4, 1]);
  }

  const symbols: Record<number, string> = {
    3: "└", 5: "│", 6: "┌",
    7: "├", 9: "┘", 10: "─",
    11: "┴", 12: "┐", 13: "┤",
    14: "┬", 15: "┼"
  };

  for (let y = 0; y < 9; y++) {
    for (let x = 0; x < 15; x++) {
      if (!walls[y][x]) continue;

      const mask =
        (walls[y - 1]?.[x] ? 1 : 0) |
        (walls[y]?.[x + 1] ? 2 : 0) |
        (walls[y + 1]?.[x] ? 4 : 0) |
        (walls[y]?.[x - 1] ? 8 : 0);

      grid[y][x] = symbols[mask] ?? " ";
    }
  }

  for (const [y, x] of doors) {
    grid[y][x] = "D";
  }

  return {
    grid: grid.map(row => row.join("")).join("\n"),
    counts: request.counts
  };
}