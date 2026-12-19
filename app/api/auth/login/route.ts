import { findOne, publicRecord } from "@/lib/database/app-store";
import { createSession, verifyPassword } from "@/lib/auth/session";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as { email?: unknown; password?: unknown } | null;
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const user = await findOne("users", { email });
  if (!user || typeof user.passwordHash !== "string" || !(await verifyPassword(password, user.passwordHash))) return Response.json({ error: "Email or password is incorrect." }, { status: 401 });
  await createSession(String(user._id));
  return Response.json({ user: publicRecord(user) });
}
