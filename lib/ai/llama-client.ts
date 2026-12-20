import { readFile } from "node:fs/promises";
import path from "node:path";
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
  stop: string[];
  grammar?: string;
}

export interface LlamaInferenceResult {
  grid: string;
  error: string | null;
  settings: LlamaCompletionSettings;
}

const DEFAULT_LLAMA_URL = "http://127.0.0.1:8087/completion";
const DEFAULT_N8N_BASE_URL = "http://127.0.0.1:5678";
const INFERENCE_TIMEOUT_MS = 90_000;

/**
 * Strips ChatML control tokens from untrusted user text so briefs cannot break
 * out of the user turn delimiter.
 */
function sanitizeChatMlText(text: string): string {
  return text
    .replaceAll("<|im_start|>", "[im_start]")
    .replaceAll("<|im_end|>", "[im_end]");
}

/**
 * Builds the canonical ChatML prompt shared identically across baseline and
 * grammar-constrained decoding modes.
 */
export function buildFloorPlanPrompt(brief: string): string {
  const safeBrief = sanitizeChatMlText(brief);
  return [
    "<|im_start|>system",
    "Design a single-storey home on a 15-column, 9-row grid. B bedroom, K kitchen, T bathroom, L living, D doorway. Connect all rooms to one entrance. Example grid:",
    validPilotPlan,
    "Use the user's brief. Return the grid only.<|im_end|>",
    "<|im_start|>user",
    `${safeBrief}<|im_end|>`,
    "<|im_start|>assistant",
    "",
  ].join("\n");
}

/**
 * Invokes the local llama.cpp completion endpoint (or protected n8n webhook)
 * with identical decoding parameters across modes, differing only in GBNF
 * grammar attachment.
 */
export async function runLocalFloorPlanInference(
  brief: string,
  mode: GenerationMode,
  channel: "studio" | "benchmark" = "studio",
  seed = 42,
): Promise<LlamaInferenceResult> {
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
    stop: ["<|im_end|>"],
  };

  const workflow = process.env.SPATIUM_N8N_ENABLED === "1";
  const n8nBaseUrl = (process.env.SPATIUM_N8N_BASE_URL?.trim() || DEFAULT_N8N_BASE_URL).replace(/\/+$/, "");
  const endpoint = workflow
    ? `${n8nBaseUrl}/webhook/spatium-${channel}`
    : process.env.LLAMA_CPP_URL?.trim() || DEFAULT_LLAMA_URL;
  let grid = "";
  let error: string | null = null;

  try {
    if (mode === "constrained") {
      const grammarPath = path.join(process.cwd(), "grammars", "pilot.gbnf");
      settings.grammar = await readFile(grammarPath, "utf8");
    }

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (workflow) {
      const key = process.env.SPATIUM_N8N_KEY?.trim();
      if (!key) {
        throw new Error("Missing SPATIUM_N8N_KEY for n8n workflow transport.");
      }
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
      throw new Error(`Inference endpoint returned HTTP ${response.status}.`);
    }

    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      throw new Error("Inference endpoint returned invalid JSON.");
    }

    if (
      typeof payload !== "object" ||
      payload === null ||
      !("content" in payload) ||
      typeof payload.content !== "string"
    ) {
      throw new Error("Inference payload missing string 'content' field.");
    }

    grid = payload.content;
    if (!grid.trim()) {
      error = "The AI returned an empty floor plan. Try generating again.";
    }
  } catch (cause) {
    if (cause instanceof Error && cause.name === "TimeoutError") {
      error = "Inference timed out before a floor plan was returned.";
    } else if (cause instanceof Error && cause.message) {
      error = workflow
        ? `n8n workflow error: ${cause.message}`
        : `Local model error: ${cause.message}`;
    } else {
      error = workflow
        ? "The n8n workflow could not finish. Check n8n and the local model."
        : "The local model could not finish. Try again after checking the model server.";
    }
  }

  return { grid, error, settings };
}
