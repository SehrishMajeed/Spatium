import { expect, it } from "vitest";
import { roomListConcept } from "@/lib/spatial/room-brief";
import { validateFloorPlan } from "@/lib/spatial/validator";

it("builds two reachable bedrooms and one kitchen for the reported brief", () => {
  const concept = roomListConcept("make my home with two rooms and one kitchen")!;
  expect(validateFloorPlan(concept.grid, {B:2,K:1,L:0,T:0})).toMatchObject({spatialValid:true, requirementsMet:true});
});

it("leaves briefs with additional design constraints to the model", () => {
  expect(roomListConcept("two bedrooms with east-facing windows")).toBeNull();
});
