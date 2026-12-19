import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { MongoClient, ObjectId, type Document } from "mongodb";

export type AppCollection = "users" | "sessions" | "projects" | "plans";
const LOCAL_DB = ".local-ai/app-db.json";
const DB_NAME = process.env.MONGODB_DB?.trim() || "spatium";

declare global {
  var __spatiumAppMongo: { uri: string; promise: Promise<MongoClient> } | undefined;
}

async function mongo(): Promise<MongoClient | null> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) return null;
  if (!globalThis.__spatiumAppMongo || globalThis.__spatiumAppMongo.uri !== uri) {
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
    globalThis.__spatiumAppMongo = { uri, promise: client.connect() };
  }
  return globalThis.__spatiumAppMongo.promise;
}

async function localDb(): Promise<Record<AppCollection, Document[]>> {
  try {
    return JSON.parse(await readFile(LOCAL_DB, "utf8")) as Record<AppCollection, Document[]>;
  } catch {
    return { users: [], sessions: [], projects: [], plans: [] };
  }
}

async function saveLocal(db: Record<AppCollection, Document[]>) {
  await mkdir(path.dirname(LOCAL_DB), { recursive: true });
  await writeFile(LOCAL_DB, JSON.stringify(db, null, 2), { encoding: "utf8" });
}

function idOf(value: unknown): string {
  return typeof value === "string" ? value : value instanceof ObjectId ? value.toHexString() : String(value);
}

function mongoQuery(query: Document): Document {
  if (typeof query._id === "string" && ObjectId.isValid(query._id)) return { ...query, _id: new ObjectId(query._id) };
  return query;
}

export async function findOne(collection: AppCollection, query: Document): Promise<Document | null> {
  const client = await mongo();
  if (client) return client.db(DB_NAME).collection(collection).findOne(mongoQuery(query));
  const db = await localDb();
  return db[collection].find((item) => Object.entries(query).every(([key, value]) => item[key] === value)) ?? null;
}

export async function findMany(collection: AppCollection, query: Document = {}): Promise<Document[]> {
  const client = await mongo();
  if (client) return client.db(DB_NAME).collection(collection).find(mongoQuery(query)).sort({ createdAt: -1 }).toArray();
  const db = await localDb();
  return db[collection].filter((item) => Object.entries(query).every(([key, value]) => item[key] === value));
}

export async function insertOne(collection: AppCollection, value: Document): Promise<Document> {
  const now = new Date().toISOString();
  const client = await mongo();
  if (client) {
    const record = { ...value, createdAt: value.createdAt ?? now, updatedAt: now };
    const result = await client.db(DB_NAME).collection(collection).insertOne(record);
    return { ...record, _id: idOf(result.insertedId) };
  }
  const record = { ...value, _id: value._id ?? new ObjectId().toHexString(), createdAt: value.createdAt ?? now, updatedAt: now };
  const db = await localDb();
  db[collection].push(record);
  await saveLocal(db);
  return record;
}

export async function updateOne(collection: AppCollection, id: string, ownerId: string, patch: Document): Promise<Document | null> {
  const client = await mongo();
  if (client) {
    const result = await client.db(DB_NAME).collection(collection).findOneAndUpdate(
      { _id: ObjectId.isValid(id) ? new ObjectId(id) : id, ownerId } as Document,
      { $set: { ...patch, updatedAt: new Date() } },
      { returnDocument: "after" },
    );
    return result ? { ...result, _id: idOf(result._id) } : null;
  }
  const db = await localDb();
  const index = db[collection].findIndex((item) => idOf(item._id) === id && item.ownerId === ownerId);
  if (index < 0) return null;
  db[collection][index] = { ...db[collection][index], ...patch, updatedAt: new Date().toISOString() };
  await saveLocal(db);
  return db[collection][index];
}

export async function deleteOne(collection: AppCollection, id: string, ownerId: string): Promise<boolean> {
  const client = await mongo();
  if (client) {
    const result = await client.db(DB_NAME).collection(collection).deleteOne({ _id: ObjectId.isValid(id) ? new ObjectId(id) : id, ownerId } as Document);
    return result.deletedCount === 1;
  }
  const db = await localDb();
  const before = db[collection].length;
  db[collection] = db[collection].filter((item) => !(idOf(item._id) === id && item.ownerId === ownerId));
  if (db[collection].length === before) return false;
  await saveLocal(db);
  return true;
}

export function publicRecord(record: Document | null): Record<string, unknown> | null {
  if (!record) return null;
  const copy: Record<string, unknown> = { ...record, _id: idOf(record._id) };
  delete copy.passwordHash;
  delete copy.tokenHash;
  return copy;
}
