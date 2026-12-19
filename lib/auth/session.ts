import { createHash, randomBytes, scrypt as nodeScrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { findOne, insertOne, deleteOne, publicRecord } from "@/lib/database/app-store";

const scrypt = promisify(nodeScrypt);
const COOKIE = "spatium_session";
const SESSION_DAYS = 7;

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const derived = (await scrypt(password, salt, 64)) as Buffer;
  return `${salt}:${derived.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [salt, expected] = stored.split(":");
  if (!salt || !expected) return false;
  const actual = (await scrypt(password, salt, 64)) as Buffer;
  const expectedBuffer = Buffer.from(expected, "hex");
  return expectedBuffer.length === actual.length && timingSafeEqual(expectedBuffer, actual);
}

function tokenHash(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(userId: string): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  await insertOne("sessions", {
    userId,
    tokenHash: tokenHash(token),
    expiresAt: new Date(Date.now() + SESSION_DAYS * 86_400_000).toISOString(),
  });
  const store = await cookies();
  store.set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: SESSION_DAYS * 86_400 });
  return token;
}

export async function getCurrentUser() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const session = await findOne("sessions", { tokenHash: tokenHash(token) });
  if (!session || typeof session.expiresAt !== "string" || Date.parse(session.expiresAt) <= Date.now()) return null;
  return publicRecord(await findOne("users", { _id: session.userId }));
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  const session = token ? await findOne("sessions", { tokenHash: tokenHash(token) }) : null;
  if (session && typeof session.userId === "string") await deleteOne("sessions", String(session._id), session.userId);
  store.delete(COOKIE);
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user || typeof user._id !== "string") return null;
  return user as { _id: string; name: string; email: string; role: string };
}
