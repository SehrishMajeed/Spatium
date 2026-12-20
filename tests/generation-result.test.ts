import { expect, it } from "vitest";
import { generationResult } from "@/components/workspace/generation-result";
import { roomListConcept } from "@/lib/spatial/room-brief";
import { disconnectedPilotPlan, validPilotPlan } from "@/data/sample-plans";

const prompt = "make my home with two bedrooms and one kitchen";
const source = roomListConcept(prompt)!.grid;
const baseline = { id: "1", kind: "Baseline", prompt, source, time: "" };
const constrained = { ...baseline, id: "2", kind: "Constrained" };
const draft = { ...baseline, id: "3", kind: "Room-list concept" };

it("guards against empty attempt lists", () => {
  expect(generationResult([])).toEqual({
    active: null,
    message: expect.stringContaining("No floor plan attempts"),
  });
});

it("prefers a checked model output to a separate room-list draft", () => {
  expect(generationResult([baseline, constrained]).active).toBe(constrained);
  expect(generationResult([baseline, { ...constrained, source: "X" }, draft]).active).toBe(baseline);
});

it("does not report free-form briefs (requirementsMet === null) as room-count verified", () => {
  const freeForm = {
    id: "ff-1",
    kind: "Constrained",
    prompt: "Cozy home with skylights and patio",
    source: validPilotPlan,
    time: "",
  };
  const result = generationResult([freeForm]);
  expect(result.active).toBe(freeForm);
  expect(result.message).toContain("weren't checked automatically");
  expect(result.message).toContain("AI with drawing rules.");
});

it("shows a labeled draft only when both original layouts fail checks", () => {
  const pair = [{ ...baseline, source: "X" }, { ...constrained, source: disconnectedPilotPlan }];
  expect(generationResult([...pair, draft])).toMatchObject({ active: draft, message: /separate draft/ });
  const failedResult = generationResult(pair);
  expect(failedResult.message).toContain("Neither");
  expect(failedResult.message).toContain("Some rooms are not connected correctly.");
  expect(pair[0].source).toBe("X");
});

it("distinguishes failure to run from an invalid grid", () => {
  const error = { ...baseline, source: "", error: "offline" };
  expect(generationResult([error]).message).toContain("retry");
  expect(generationResult([error, constrained]).message).toContain("incomplete");
});
