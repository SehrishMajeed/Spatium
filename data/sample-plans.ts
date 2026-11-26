export const validPilotPlan = [
  "┌──────┬──────┐",
  "│  B   │  T   │",
  "│      D      │",
  "│      │      │",
  "├───D──┼───D──┤",
  "│  L   │  K   │",
  "│      D      │",
  "│      │      │",
  "└───D──┴──────┘",
].join("\n");

export const invalidPilotPlan = [
  "┌──────┬──────┐",
  "│  B   │  T   │",
  "│      D      │",
  "│      │      │",
  "├───D──X───D──┤",
  "│  L   │  K   │",
  "│      D      │",
  "│      │      │",
  "└───D──┴──────┘",
].join("\n");

// The original topology: legal characters, but two rooms have no doorway.
// This fixture is separate from immutable model-generation evidence.
export const disconnectedPilotPlan = validPilotPlan.replaceAll("│      D      │", "│      │      │");
