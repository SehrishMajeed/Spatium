import { findOne, insertOne, publicRecord } from "@/lib/database/app-store";
import { createSession, hashPassword } from "@/lib/auth/session";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as { name?: unknown; email?: unknown; password?: unknown } | null;
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (name.length < 2 || !/^\S+@\S+\.\S+$/.test(email) || password.length < 8) return Response.json({ error: "Enter a name, valid email, and password of at least 8 characters." }, { status: 400 });
  if (await findOne("users", { email })) return Response.json({ error: "An account with this email already exists." }, { status: 409 });
  const user = await insertOne("users", { name, email, passwordHash: await hashPassword(password), role: "user" });
  await createSession(String(user._id));
  return Response.json({ user: publicRecord(user) }, { status: 201 });
}
