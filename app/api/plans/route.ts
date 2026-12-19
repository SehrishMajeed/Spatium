import { insertOne, findMany, publicRecord } from "@/lib/database/app-store";
import { requireUser } from "@/lib/auth/session";

export async function GET() {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Authentication required." }, { status: 401 });
  return Response.json({ plans: (await findMany("plans", { ownerId: user._id })).map(publicRecord) });
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Authentication required." }, { status: 401 });
  const body = await request.json().catch(() => null) as { projectId?: unknown; title?: unknown; prompt?: unknown; grid?: unknown } | null;
  const title = typeof body?.title === "string" ? body.title.trim() : "Untitled plan";
  const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";
  const grid = typeof body?.grid === "string" ? body.grid : "";
  if (title.length > 120 || prompt.length > 2000 || grid.length > 12000) return Response.json({ error: "Plan fields exceed their limits." }, { status: 400 });
  const plan = await insertOne("plans", { ownerId: user._id, projectId: typeof body?.projectId === "string" ? body.projectId : null, title, prompt, grid });
  return Response.json({ plan: publicRecord(plan) }, { status: 201 });
}
