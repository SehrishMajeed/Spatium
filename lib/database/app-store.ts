import { MongoClient, ObjectId } from "mongodb";

declare global {
  var __spatiumAccountConnection: Promise<MongoClient> | undefined;
}

async function connect() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("Configure MONGODB_URI for accounts.");
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 4000, connectTimeoutMS: 4000, maxPoolSize: 10, maxIdleTimeMS: 60000, waitQueueTimeoutMS: 5000 });
  try {
    await client.connect();
    const db = client.db(process.env.MONGODB_DB || "spatium");
    await Promise.all([
      db.collection("users").createIndex({ email: 1 }, { unique: true }),
      db
        .collection("sessions")
        .createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
      db.collection("sessions").createIndex({ tokenHash: 1 }, { unique: true }),
      ...["projects", "plans", "briefs", "notes"].map((name) =>
        db.collection(name).createIndex({ ownerId: 1, updatedAt: -1 }),
      ),
    ]);
    return client;
  } catch (error) {
    await client.close();
    throw error;
  }
}

export async function database() {
  globalThis.__spatiumAccountConnection ??= connect().catch((error) => {
    globalThis.__spatiumAccountConnection = undefined;
    throw error;
  });
  return (await globalThis.__spatiumAccountConnection).db(process.env.MONGODB_DB || "spatium");
}

export async function account(id: string) {
  return (await database())
    .collection("users")
    .findOne(
      { _id: new ObjectId(id) },
      { projection: { name: 1, email: 1, contact: 1 } },
    );
}
