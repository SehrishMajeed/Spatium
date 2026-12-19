import {
  createHash,
  randomBytes,
  scrypt as nodeScrypt,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { account, database } from "@/lib/database/app-store";
import { SignJWT } from "jose";

const scrypt = promisify(nodeScrypt);
const COOKIE = "spatium_session";
const SESSION_DAYS = 7;

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const derived = (await scrypt(password, salt, 64)) as Buffer;
  return `${salt}:${derived.toString("hex")}`;
}

export async function verifyPassword(
  password: string,
  stored: string,
): Promise<boolean> {
  const [salt, expected] = stored.split(":");
  if (!salt || !expected) return false;
  const actual = (await scrypt(password, salt, 64)) as Buffer;
  const expectedBuffer = Buffer.from(expected, "hex");
  return (
    expectedBuffer.length === actual.length &&
    timingSafeEqual(expectedBuffer, actual)
  );
}

function tokenHash(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(userId: string) {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32)
    throw new Error("Configure SESSION_SECRET");
  const token = randomBytes(32).toString("base64url");
  // The course JWT is a login receipt. Only the HttpOnly cookie authorizes requests.
  const receipt = await new SignJWT({ scope: "login-receipt" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime("15m")
    .setAudience("spatium-ui")
    .sign(new TextEncoder().encode(secret));
  await (await database()).collection("sessions").insertOne({
    userId,
    tokenHash: tokenHash(token),
    expiresAt: new Date(Date.now() + SESSION_DAYS * 86_400_000),
  });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 86_400,
  });
  return receipt;
}

export async function requireUser() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const session = await (await database()).collection("sessions").findOne({
    tokenHash: tokenHash(token),
    expiresAt: { $gt: new Date() },
  });
  const user = session && (await account(session.userId));
  return (
    user && {
      _id: user._id.toHexString(),
      name: String(user.name),
      email: String(user.email),
      contact: String(user.contact),
    }
  );
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (token)
    await (
      await database()
    )
      .collection("sessions")
      .deleteOne({ tokenHash: tokenHash(token) });
  store.delete(COOKIE);
}
