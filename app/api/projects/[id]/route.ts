import { deleteOne, updateOne, publicRecord } from "@/lib/database/app-store";
import { requireUser } from "@/lib/auth/session";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Authentication required." }, { status: 401 });
  const body = await request.json().catch(() => null) as { title?: unknown; description?: unknown } | null;
  const patch: Record<string, string> = {};
  if (typeof body?.title === "string" && body.title.trim().length >= 2) patch.title = body.title.trim().slice(0, 120);
  if (typeof body?.description === "string") patch.description = body.description.trim().slice(0, 500);
  const project = await updateOne("projects", (await context.params).id, user._id, patch);
  return project ? Response.json({ project: publicRecord(project) }) : Response.json({ error: "Project not found." }, { status: 404 });
}

export async function DELETE(_request: Request, context: Context) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Authentication required." }, { status: 401 });
  const deleted = await deleteOne("projects", (await context.params).id, user._id);
  return deleted ? Response.json({ ok: true }) : Response.json({ error: "Project not found." }, { status: 404 });
}
