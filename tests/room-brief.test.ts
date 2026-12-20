import { expect, it } from "vitest";
import { extractRoomBrief, roomListConcept } from "@/lib/spatial/room-brief";
import { validateFloorPlan } from "@/lib/spatial/validator";

it("builds two reachable bedrooms and one kitchen for a supported brief", () => {
  const concept = roomListConcept("make my home with two bedrooms and one kitchen")!;
  expect(validateFloorPlan(concept.grid, { B: 2, K: 1, L: 0, T: 0 })).toMatchObject({
    spatialValid: true,
    requirementsMet: true,
  });
});

it("does not silently map bare 'room' to bedroom", () => {
  const extracted = extractRoomBrief("make my home with two rooms and one kitchen");
  expect(extracted.status).toBe("unrecognized");
  expect(extracted.counts.B).toBe(0);
  expect(extracted.unrecognizedTokens).toContain("rooms");
});

it("parses hall synonym as living room", () => {
  expect(extractRoomBrief("One bedroom, one bathroom and one hall.")).toMatchObject({
    status: "supported",
    counts: { B: 1, K: 0, L: 1, T: 1 },
    totalRooms: 3,
    maxRooms: 4,
    openPlan: false,
  });
});

it("returns unsupported_count for five-room briefs without silently altering counts", () => {
  const brief = "Two bedrooms, a kitchen, a bathroom and a living room.";
  expect(extractRoomBrief(brief)).toMatchObject({
    status: "unsupported_count",
    totalRooms: 5,
    maxRooms: 4,
    counts: { B: 2, K: 1, L: 1, T: 1 },
  });
  expect(roomListConcept(brief)).toBeNull();
});

it("detects open-plan modifier and living area synonym", () => {
  expect(
    extractRoomBrief("A small home with one bedroom, an open kitchen and a living area."),
  ).toMatchObject({
    status: "supported",
    openPlan: true,
    small: true,
    counts: { B: 1, K: 1, L: 1, T: 0 },
    totalRooms: 3,
  });
});

it("handles washroom, kitchenette, lounge, parlor, and relaxed punctuation", () => {
  expect(
    extractRoomBrief("Compact flat: 1 bedroom; 1 washroom / kitchenette - lounge?"),
  ).toMatchObject({
    status: "supported",
    counts: { B: 1, K: 1, L: 1, T: 1 },
    totalRooms: 4,
  });
});

it("leaves briefs with additional design constraints to the model", () => {
  expect(roomListConcept("two bedrooms with east-facing windows")).toBeNull();
  expect(extractRoomBrief("two bedrooms with east-facing windows").status).toBe("unrecognized");
});
