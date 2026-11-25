import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { performance } from "node:perf_hooks";
import { expect, it } from "vitest";
import { parseFloorPlan } from "@/lib/spatial/parser";
import { validPilotPlan } from "@/data/sample-plans";

it.skipIf(process.env.SPATIUM_LOCAL_AI !== "1")("records a paired local feasibility run", async () => {
  const grammarName = process.env.SPATIUM_GRAMMAR === "topology-dev" ? "pilot-topology-dev.gbnf" : "pilot.gbnf";
  const grammar = await readFile(resolve("grammars", grammarName), "utf8");
  const instructions = "You design a single-storey residential floor plan. Output ONLY a grid of exactly 15 characters per row and exactly 9 rows. Allowed characters: ┌┐└┘─│├┤┬┴┼ BLKTD and newline. Spaces count as cells. B=bedroom, L=living room, K=kitchen, T=bathroom, D=door. Enclose rooms with walls and connect them with doors. Place one entrance on the outer wall. No markdown, commentary or extra lines.";
  const request = "Design a home with one bedroom, one bathroom, one living room and one kitchen. The entrance opens into the living room.";
  const example = process.env.SPATIUM_EXAMPLE === "1" ? `\nHere is one valid handcrafted example for this representation. Use its enclosure and door structure as guidance:\n${validPilotPlan}\n` : "";
  const prompt = `<|im_start|>system\n${instructions}${example}<|im_end|>\n<|im_start|>user\n${request}<|im_end|>\n<|im_start|>assistant\n`;
  const folder = resolve("data/feasibility", new Date().toISOString().replaceAll(":", "-"));
  await mkdir(folder, { recursive: true });
  const outcomes: Record<string, unknown>[] = [];
  for (const mode of ["normal", "constrained"] as const) {
    const body = { prompt, seed: 42, temperature: 0.2, top_k: 40, top_p: 0.95, n_predict: 512, cache_prompt: false, stream: false, ...(mode === "constrained" ? { grammar } : {}) };
    const started = performance.now();
    let record: Record<string, unknown>;
    try {
      const response = await fetch("http://127.0.0.1:8087/completion", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body), signal: AbortSignal.timeout(240_000),
      });
      const result = await response.json();
      const parsed = parseFloorPlan(typeof result.content === "string" ? result.content : "");
      record = { mode, grammarName: mode === "constrained" ? grammarName : null, request: body, httpStatus: response.status, response: result, elapsedMs: performance.now() - started, syntax: parsed, spatialValidity: "not evaluated", requirementsMet: "not evaluated" };
    } catch (error) {
      record = { mode, grammarName: mode === "constrained" ? grammarName : null, request: body, elapsedMs: performance.now() - started, error: String(error), syntax: null };
    }
    await writeFile(resolve(folder, mode + ".json"), JSON.stringify(record, null, 2) + "\n");
    outcomes.push(record);
    console.log(mode, JSON.stringify({ elapsedMs: record.elapsedMs, httpStatus: record.httpStatus, error: record.error, syntax: record.syntax }));
  }
  console.log("Evidence:", folder);
  for (const outcome of outcomes) {
    expect(outcome.error, "Inference request failed; inspect saved evidence").toBeUndefined();
    expect(outcome.httpStatus).toBe(200);
  }
}, 500_000);
