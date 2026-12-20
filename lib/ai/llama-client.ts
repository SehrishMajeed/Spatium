import { readFile } from "node:fs/promises";
import { validPilotPlan } from "@/data/sample-plans";

export type GenerationMode = "normal" | "constrained";

export interface LlamaCompletionSettings {
  prompt: string;
  seed: number;
  temperature: number;
  top_k: number;
  top_p: number;
  n_predict: number;
  cache_prompt: boolean;
  stream: boolean;
  grammar?: string;
}

export interface LlamaInferenceResult {
  grid: string;
  error: string | null;
  settings: LlamaCompletionSettings;
}

const DEFAULT_LLAMA_URL = "http://127.0.0.1:8087/completion";
const INFERENCE_TIMEOUT_MS = 90_000;

/**
 * Builds the canonical ChatML prompt shared identically across baseline and
 * grammar-constrained decoding modes.
 */
export function buildFloorPlanPrompt(brief: string): string {
  return [
    "<|im_start|>system",
    "Design a single-storey home on a 15-column, 9-row grid. B bedroom, K kitchen, T bathroom, L living, D doorway. Connect all rooms to one entrance. Example grid:",
    validPilotPlan,
    "Use the user's brief. Return the grid only.<|im_end|>",
    "<|im_start|>user",
    `${brief}<|im_end|>`,
    "<|im_start|>assistant",
    "",
  ].join("\n");
}

/**
 * Invokes the local llama.cpp completion endpoint with identical decoding
 * parameters across modes, differing only in GBNF grammar attachment.
 */
export async function runLocalFloorPlanInference(
  brief: string,
  mode: GenerationMode,
  channel: "studio" | "benchmark" = "studio",
  seed = 42,
): Promise<LlamaInferenceResult> {
  const grammar = await readFile("grammars/pilot.gbnf", "utf8");
  const prompt = buildFloorPlanPrompt(brief);
  const settings: LlamaCompletionSettings = {
    prompt,
    seed,
    temperature: 0.2,
    top_k: 40,
    top_p: 0.95,
    n_predict: 512,
    cache_prompt: false,
    stream: false,
    ...(mode === "constrained" ? { grammar } : {}),
  };

  const workflow = process.env.SPATIUM_N8N_ENABLED === "1";
  const endpoint = workflow
    ? "http://127.0.0.1:5678/webhook/spatium-" + channel
    : process.env.LLAMA_CPP_URL?.trim() || DEFAULT_LLAMA_URL;
  let grid = "";
  let error: string | null = null;

  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (workflow) {
      const key = process.env.SPATIUM_N8N_KEY;
      if (!key) throw new Error("Workflow credentials missing");
      headers["X-Spatium-Key"] = key;
    }
    const response = await fetch(endpoint, {
      method: "POST",
      headers,
      redirect: "error",
      body: JSON.stringify(workflow ? { ...settings, mode } : settings),
      signal: AbortSignal.timeout(INFERENCE_TIMEOUT_MS),
    });

    if (!response.ok) {
      throw new Error(`Inference server returned HTTP ${response.status}`);
    }

    const payload: unknown = await response.json();
    if (
      typeof payload !== "object" ||
      payload === null ||
      !("content" in payload) ||
      typeof payload.content !== "string"
    ) {
      throw new Error("Inference payload missing string content");
    }

    grid = payload.content;
    if (!grid.trim()) error = "The model returned no plan. Try generating again.";
  } catch (cause) {
    error =
      cause instanceof Error && cause.name === "TimeoutError"
        ? "Inference timed out."
        : workflow
          ? "The n8n workflow could not finish. Check n8n and the local model."
          : "The local model could not finish. Try again after checking the model server.";
  }

  return { grid, error, settings };
}
