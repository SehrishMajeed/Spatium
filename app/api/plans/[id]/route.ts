import { deleteOne, updateOne, publicRecord } from "@/lib/database/app-store";
import { requireUser } from "@/lib/auth/session";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Authentication required." }, { status: 401 });
  const body = await request.json().catch(() => null) as { title?: unknown; prompt?: unknown } | null;
  const patch: Record<string, string> = {};
  if (typeof body?.title === "string" && body.title.trim()) patch.title = body.title.trim().slice(0, 120);
  if (typeof body?.prompt === "string") patch.prompt = body.prompt.trim().slice(0, 2000);
  const plan = await updateOne("plans", (await context.params).id, user._id, patch);
  return plan ? Response.json({ plan: publicRecord(plan) }) : Response.json({ error: "Plan not found." }, { status: 404 });
}

export async function DELETE(_request: Request, context: Context) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Authentication required." }, { status: 401 });
  const deleted = await deleteOne("plans", (await context.params).id, user._id);
  return deleted ? Response.json({ ok: true }) : Response.json({ error: "Plan not found." }, { status: 404 });
}
