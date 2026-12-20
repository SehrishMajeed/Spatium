import type { RoomLabel } from "@/types/floor-plan";

export const MAX_CONCEPT_ROOMS = 4;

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
 * Requests exceeding maxRooms (4) return status "unsupported_count" rather than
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
      reason: `Requested ${totalRooms} rooms, which exceeds the ${MAX_CONCEPT_ROOMS}-room pilot draft limit.`,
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
 * briefs within the 4-room pilot ceiling (excluding open-plan requests whose
 * shared partitions are not modeled by the simple row divider).
 */
export function roomListConcept(brief: string) {
  const request = extractRoomBrief(brief);
  if (request.status !== "supported" || request.openPlan || request.totalRooms > MAX_CONCEPT_ROOMS) {
    return null;
  }

  const rooms = (Object.entries(request.counts) as [RoomLabel, number][]).flatMap(
    ([label, count]) => Array<RoomLabel>(count).fill(label),
  );
  const total = rooms.length;
  const grid = Array.from({ length: 9 }, () => Array<string>(15).fill(" "));

  for (let i = 0; i < total; i++) {
    const left = Math.round((i * 14) / total);
    const right = Math.round(((i + 1) * 14) / total);
    for (let x = left + 1; x < right; x++) {
      grid[0][x] = "─";
      grid[8][x] = "─";
    }
    grid[0][left] = left === 0 ? "┌" : "┬";
    grid[0][right] = right === 14 ? "┐" : "┬";
    grid[8][left] = left === 0 ? "└" : "┴";
    grid[8][right] = right === 14 ? "┘" : "┴";
    for (let y = 1; y < 8; y++) {
      grid[y][left] = "│";
      grid[y][right] = "│";
    }
    grid[3][Math.floor((left + right) / 2)] = rooms[i];
    if (i > 0) grid[5][left] = "D";
    if (i === 0) grid[8][Math.floor((left + right) / 2)] = "D";
  }

  return { grid: grid.map((row) => row.join("")).join("\n"), counts: request.counts };
}
