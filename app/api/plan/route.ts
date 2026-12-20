import { requireUser } from "@/lib/auth/session";
import {
  runLocalFloorPlanInference,
  type GenerationMode,
} from "@/lib/ai/llama-client";
import { persistGenerationAttempt } from "@/lib/database/generation-store";
import { roomListConcept } from "@/lib/spatial/room-brief";
import { validateFloorPlan } from "@/lib/spatial/validator";

const MAX_BODY_BYTES = 12_000;
const MAX_BRIEF_LENGTH = 2_000;

let activeGeneration = false;

type BodyReadResult =
  { ok: true; data: unknown } | { ok: false; status: number; error: string };

async function readBoundedJsonBody(request: Request): Promise<BodyReadResult> {
  const reader = request.body?.getReader();
  if (!reader) {
    return { ok: false, status: 400, error: "Enter a design brief." };
  }

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      totalBytes += value.byteLength;
      if (totalBytes > MAX_BODY_BYTES) {
        await reader.cancel();
        return { ok: false, status: 413, error: "The request is too large." };
      }
      chunks.push(value);
    }

    const raw = Buffer.concat(chunks).toString("utf8");
    return { ok: true, data: JSON.parse(raw) };
  } catch {
    return {
      ok: false,
      status: 400,
      error: "The request must contain valid JSON.",
    };
  }
}

function isAuthorizedDevStudioRequest(request: Request): boolean {
  return (
    process.env.NODE_ENV === "development" &&
    request.headers.get("x-spatium-client") === "studio" &&
    request.headers.get("sec-fetch-site") !== "cross-site"
  );
}

export async function POST(request: Request) {
  if (!isAuthorizedDevStudioRequest(request)) {
    return Response.json(
      { error: "Generation is available in the local studio." },
      { status: 403 },
    );
  }

  const bodyResult = await readBoundedJsonBody(request);
  if (!bodyResult.ok) {
    return Response.json(
      { error: bodyResult.error },
      { status: bodyResult.status },
    );
  }

  const payload = bodyResult.data as { brief?: unknown; mode?: unknown } | null;
  const brief = payload?.brief;
  const mode = (payload?.mode ?? "constrained") as GenerationMode;

  if (mode !== "normal" && mode !== "constrained") {
    return Response.json(
      { error: "Unknown generation mode." },
      { status: 400 },
    );
  }

  if (
    typeof brief !== "string" ||
    !brief.trim() ||
    brief.length > MAX_BRIEF_LENGTH
  ) {
    return Response.json(
      { error: "Enter a description of up to 2,000 characters." },
      { status: 400 },
    );
  }

  if (activeGeneration) {
    return Response.json(
      { error: "Another plan is being drawn. Try again shortly." },
      { status: 429 },
    );
  }

  activeGeneration = true;
  try {
    const user = await requireUser();
    if (!user)
      return Response.json({ error: "Sign in to generate." }, { status: 401 });
    const startedAt = Date.now();
    const { grid, error, settings } = await runLocalFloorPlanInference(
      brief,
      mode,
    );

    const alternative = roomListConcept(brief);
    const validation = error
      ? null
      : validateFloorPlan(grid, alternative?.counts);
    const useConcept =
      !error &&
      mode === "constrained" &&
      alternative !== null &&
      (!validation?.spatialValid || validation.requirementsMet === false) &&
      validateFloorPlan(alternative.grid, alternative.counts).spatialValid;
    const concept = useConcept ? alternative.grid : null;

    const attempt = {
      transport: process.env.SPATIUM_N8N_ENABLED === "1" ? "n8n" : "direct",
      ownerId: user._id,
      id: crypto.randomUUID(),
      mode,
      settings,
      brief,
      grid,
      error,
      concept,
      createdAt: new Date(),
      elapsedMs: Date.now() - startedAt,
      validation,
    };

    const { storageWarning } = await persistGenerationAttempt(attempt);

    return Response.json(
      { grid, concept, error, storageWarning, id: attempt.id },
      { status: error ? 503 : 200 },
    );
  } catch {
    return Response.json(
      {
        error: "Could not save this attempt. Check the local storage settings.",
      },
      { status: 500 },
    );
  } finally {
    activeGeneration = false;
  }
}
