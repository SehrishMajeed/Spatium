import { mkdir, writeFile } from "node:fs/promises";
import { MongoClient } from "mongodb";
import type { GenerationMode, LlamaCompletionSettings } from "@/lib/ai/llama-client";
import type { ValidationResult } from "@/lib/spatial/validator";

export interface GenerationAttemptRecord {
  id: string;
  mode: GenerationMode;
  settings: LlamaCompletionSettings;
  brief: string;
  grid: string;
  error: string | null;
  concept: string | null;
  createdAt: Date;
  elapsedMs: number;
  validation: ValidationResult | null;
}

const LOCAL_GENERATIONS_DIR = ".local-ai/generations";

/**
 * Persists an immutable generation attempt to local disk (write-exclusive) and,
 * when MONGODB_URI is configured, mirrors it to MongoDB without blocking local capture.
 */
export async function persistGenerationAttempt(
  attempt: GenerationAttemptRecord,
): Promise<{ storageWarning?: string }> {
  await mkdir(LOCAL_GENERATIONS_DIR, { recursive: true });
  await writeFile(
    `${LOCAL_GENERATIONS_DIR}/${attempt.id}.json`,
    JSON.stringify(attempt),
    { flag: "wx" },
  );

  const mongoUri = process.env.MONGODB_URI?.trim();
  if (!mongoUri) {
    return {};
  }

  const client = new MongoClient(mongoUri, { serverSelectionTimeoutMS: 5000 });
  try {
    const databaseName = process.env.MONGODB_DB?.trim() || "spatium";
    await client.db(databaseName).collection("generations").insertOne({ ...attempt });
    return {};
  } catch {
    console.error("MongoDB generation insert failed", attempt.id);
    return { storageWarning: "Saved locally. MongoDB sync failed." };
  } finally {
    await client.close();
  }
}
