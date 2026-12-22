import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { MongoClient, type Document } from "mongodb";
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

export interface GenerationSummary {
  id: string;
  mode: GenerationMode;
  brief: string;
  grid: string;
  error: string | null;
  concept: string | null;
  createdAt: string;
  elapsedMs: number;
}

const LOCAL_GENERATIONS_DIR = ".local-ai/generations";
const DEFAULT_MONGO_DB = "spatium";

declare global {
  var __spatiumMongoClient:
    | { uri: string; promise: Promise<MongoClient> }
    | undefined;
  var __spatiumMongoIndexPromise: Promise<void> | undefined;
}

async function getMongoClient(uri: string): Promise<MongoClient> {
  if (!globalThis.__spatiumMongoClient || globalThis.__spatiumMongoClient.uri !== uri) {
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000, connectTimeoutMS: 5000, maxPoolSize: 10, maxIdleTimeMS: 60000, waitQueueTimeoutMS: 5000 });
    const promise = client.connect().catch(async (err) => {
      await client.close();
      globalThis.__spatiumMongoClient = undefined;
      throw err;
    });
    globalThis.__spatiumMongoClient = { uri, promise };
  }
  return globalThis.__spatiumMongoClient.promise;
}

function getMongoDatabaseName(): string {
  return process.env.MONGODB_DB?.trim() || DEFAULT_MONGO_DB;
}

function toGenerationSummary(record: Document): GenerationSummary | null {
  if (
    typeof record.id !== "string" ||
    typeof record.brief !== "string" ||
    typeof record.grid !== "string" ||
    (record.mode !== "normal" && record.mode !== "constrained")
  ) {
    return null;
  }

  const createdAt = new Date(record.createdAt ?? 0);
  if (Number.isNaN(createdAt.getTime())) return null;

  return {
    id: record.id,
    mode: record.mode,
    brief: record.brief,
    grid: record.grid,
    error: typeof record.error === "string" ? record.error : null,
    concept: typeof record.concept === "string" ? record.concept : null,
    createdAt: createdAt.toISOString(),
    elapsedMs: typeof record.elapsedMs === "number" ? record.elapsedMs : 0,
  };
}

/**
 * Ensures indexes exist on the MongoDB generations collection.
 */
export async function ensureGenerationIndexes(uri: string): Promise<void> {
  if (!globalThis.__spatiumMongoIndexPromise) {
    globalThis.__spatiumMongoIndexPromise = (async () => {
      const client = await getMongoClient(uri);
      const collection = client
        .db(getMongoDatabaseName())
        .collection("generations");

      await Promise.all([
        collection.createIndex({ id: 1 }, { unique: true }),
        collection.createIndex({ createdAt: -1 }),
        collection.createIndex({ mode: 1, createdAt: -1 }),
      ]);
    })().catch((error) => {
      globalThis.__spatiumMongoIndexPromise = undefined;
      throw error;
    });
  }

  await globalThis.__spatiumMongoIndexPromise;
}

/**
 * Preserves local research evidence during development.
 * Production saves directly to MongoDB.
 */
export async function persistGenerationAttempt(
  attempt: GenerationAttemptRecord,
): Promise<{ storageWarning?: string }> {
  const isProduction = process.env.NODE_ENV === "production";
  const mongoUri = process.env.MONGODB_URI?.trim();

  if (!isProduction) {
    await mkdir(LOCAL_GENERATIONS_DIR, { recursive: true });
    await writeFile(
      `${LOCAL_GENERATIONS_DIR}/${attempt.id}.json`,
      JSON.stringify(attempt),
      { flag: "wx" },
    );
  }

  if (!mongoUri) {
    if (isProduction) {
      throw new Error("MongoDB is required in production.");
    }
    return {};
  }

  try {
    await ensureGenerationIndexes(mongoUri);
    const client = await getMongoClient(mongoUri);

    await client
      .db(getMongoDatabaseName())
      .collection("generations")
      .insertOne({ ...attempt });

    return {};
  } catch (error) {
    if (isProduction) throw error;

    console.error("MongoDB generation insert failed", attempt.id);
    return { storageWarning: "Saved locally. MongoDB sync failed." };
  }
}

/**
 * Lists recent immutable generation summaries from MongoDB.
 * Local development can fall back to the local evidence store.
 */
export async function listRecentGenerations(
  ownerId: string,
  limit = 20,
): Promise<GenerationSummary[]> {
  const boundedLimit = Math.min(Math.max(1, limit), 40);
  const mongoUri = process.env.MONGODB_URI?.trim();
  const isProduction = process.env.NODE_ENV === "production";

  if (mongoUri) {
    try {
      const client = await getMongoClient(mongoUri);

      const documents = await client
        .db(getMongoDatabaseName())
        .collection("generations")
        .find({ ownerId }, { projection: { _id: 0 } })
        .sort({ createdAt: -1 })
        .limit(boundedLimit)
        .toArray();

      return documents
        .map(toGenerationSummary)
        .filter((record): record is GenerationSummary => record !== null);
    } catch (error) {
      if (isProduction) throw error;

      console.error("MongoDB generation history read failed; using local evidence.");
    }
  }

  if (isProduction) {
    throw new Error("MongoDB is required in production.");
  }

  try {
    const entries = await readdir(LOCAL_GENERATIONS_DIR);
    const jsonFiles = entries.filter((name) => name.endsWith(".json"));
    const records: GenerationSummary[] = [];

    for (const fileName of jsonFiles) {
      try {
        const raw = await readFile(
          path.join(LOCAL_GENERATIONS_DIR, fileName),
          "utf8",
        );

        const parsed = JSON.parse(raw) as Document;

        if (parsed.ownerId !== ownerId) continue;

        const record = toGenerationSummary(parsed);

        if (record) records.push(record);
      } catch {
        // Skip malformed local JSON files without crashing listing.
      }
    }

    return records
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, boundedLimit);
  } catch {
    return [];
  }
}

export async function getMongoMirrorStatus(): Promise<
  "online" | "offline" | "disabled"
> {
  const mongoUri = process.env.MONGODB_URI?.trim();

  if (!mongoUri) return "disabled";

  try {
    const client = await getMongoClient(mongoUri);
    await client.db(getMongoDatabaseName()).command({ ping: 1 });

    return "online";
  } catch {
    return "offline";
  }
}
