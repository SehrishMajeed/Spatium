import { getMongoMirrorStatus } from "@/lib/database/generation-store";

const DEFAULT_LLAMA_BASE = "http://127.0.0.1:8087";

export interface SystemHealthResponse {
  inference: "online" | "offline";
  storage: "mongodb-online" | "mongodb-offline" | "local-only";
}

async function checkLlamaReachable(): Promise<boolean> {
  const configured = process.env.LLAMA_CPP_URL || `${DEFAULT_LLAMA_BASE}/completion`;
  let healthUrl: string;

  try {
    const parsed = new URL(configured);
    healthUrl = `${parsed.origin}/health`;
  } catch {
    return false;
  }

  try {
    const response = await fetch(healthUrl, {
      method: "GET",
      signal: AbortSignal.timeout(800),
    });
    return response.ok;
  } catch {
    return false;
  }
}

export async function GET() {
  const [inferenceOnline, mongoStatus] = await Promise.all([
    checkLlamaReachable(),
    getMongoMirrorStatus(),
  ]);

  const payload: SystemHealthResponse = {
    inference: inferenceOnline ? "online" : "offline",
    storage:
      mongoStatus === "online"
        ? "mongodb-online"
        : mongoStatus === "offline"
          ? "mongodb-offline"
          : "local-only",
  };

  return Response.json(payload, {
    status: 200,
    headers: { "Cache-Control": "no-store" },
  });
}
