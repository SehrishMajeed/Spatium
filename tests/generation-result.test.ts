import { expect, it } from "vitest";
import { generationResult } from "@/components/workspace/generation-result";
import { roomListConcept } from "@/lib/spatial/room-brief";
import { disconnectedPilotPlan } from "@/data/sample-plans";

const prompt = "make my home with two rooms and one kitchen";
const source = roomListConcept(prompt)!.grid;
const baseline = { id: "1", kind: "Baseline", prompt, source, time: "" };
const constrained = { ...baseline, id: "2", kind: "Constrained" };
const draft = { ...baseline, id: "3", kind: "Room-list concept" };

it("prefers a checked model output to a separate room-list draft", () => {
  expect(generationResult([baseline, constrained]).active).toBe(constrained);
  expect(generationResult([baseline, { ...constrained, source: "X" }, draft]).active).toBe(baseline);
});

it("shows a labeled draft only when both original layouts fail checks", () => {
  const pair = [{ ...baseline, source: "X" }, { ...constrained, source: disconnectedPilotPlan }];
  expect(generationResult([...pair, draft])).toMatchObject({ active: draft, message: /separate draft/ });
  expect(generationResult(pair).message).toContain("Neither");
  expect(pair[0].source).toBe("X");
});

it("distinguishes failure to run from an invalid grid", () => {
  const error = { ...baseline, source: "", error: "offline" };
  expect(generationResult([error]).message).toContain("retry");
  expect(generationResult([error, constrained]).message).toContain("incomplete");
});
