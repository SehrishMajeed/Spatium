export type WorkspaceViewMode = "spatial" | "2d" | "raw";

export type CanonicalFixtureId = "valid" | "inaccessible" | "invalid";

export interface Attempt {
  id: string;
  prompt: string;
  source: string;
  kind: string;
  time: string;
  duration?: number;
  error?: string;
}

export function isValidAttemptRecord(value: unknown): value is Attempt {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.source === "string" &&
    typeof candidate.prompt === "string" &&
    typeof candidate.kind === "string" &&
    typeof candidate.time === "string"
  );
}

/**
 * Computes the number of differing Unicode code points between two raw grid strings.
 */
export function computeSourceDiffCount(a: string, b: string): number {
  const charsA = Array.from(a);
  const charsB = Array.from(b);
  const maxLen = Math.max(charsA.length, charsB.length);
  let diffs = 0;

  for (let i = 0; i < maxLen; i++) {
    if (charsA[i] !== charsB[i]) {
      diffs += 1;
    }
  }
  return diffs;
}
