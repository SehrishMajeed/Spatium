import { randomUUID } from "node:crypto";
import { expect, it } from "vitest";
import {
  runLocalFloorPlanInference,
  type GenerationMode,
} from "@/lib/ai/llama-client";
import { persistGenerationAttempt } from "@/lib/database/generation-store";
import { validateFloorPlan } from "@/lib/spatial/validator";

// Development smoke check only. Never include in the final experiment.
it.skipIf(process.env.SPATIUM_WORKFLOW_SMOKE !== "1")(
  "records paired development attempts through n8n",
  async () => {
    expect(process.env.SPATIUM_N8N_ENABLED).toBe("1");
    expect(Boolean(process.env.SPATIUM_N8N_KEY)).toBe(true);
    const brief = "One bedroom, one bathroom, one kitchen and one living room.";
    const experimentId = randomUUID();
    const results = [];
    const order: GenerationMode[] = ["normal", "constrained"];
    for (const mode of order) {
      const started = Date.now();
      const result = await runLocalFloorPlanInference(
        brief,
        mode,
        "benchmark",
        42,
      );
      const validation = result.error
        ? null
        : validateFloorPlan(result.grid, { B: 1, T: 1, L: 1, K: 1 });
      const record = {
        ...result,
        id: randomUUID(),
        experimentId,
        source: "n8n-development",
        brief,
        mode,
        createdAt: new Date(),
        elapsedMs: Date.now() - started,
        concept: null,
        validation,
      };
      const { storageWarning } = await persistGenerationAttempt(record);
      results.push({
        mode,
        elapsedMs: record.elapsedMs,
        error: result.error,
        storageWarning,
        syntax: validation?.syntaxValid,
        spatial: validation?.spatialValid,
        rooms: validation?.requirementsMet,
      });
    }
    console.log(experimentId, results);
    expect(results.every((row) => !row.error && !row.storageWarning)).toBe(
      true,
    );
  },
  200000,
);
