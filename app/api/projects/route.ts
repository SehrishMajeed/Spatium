import { insertOne, findMany, publicRecord } from "@/lib/database/app-store";
import { requireUser } from "@/lib/auth/session";

export async function GET() {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Authentication required." }, { status: 401 });
  return Response.json({ projects: (await findMany("projects", { ownerId: user._id })).map(publicRecord) });
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Authentication required." }, { status: 401 });
  const body = await request.json().catch(() => null) as { title?: unknown; description?: unknown } | null;
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  if (title.length < 2 || title.length > 120) return Response.json({ error: "Project title must be 2–120 characters." }, { status: 400 });
  const project = await insertOne("projects", { ownerId: user._id, title, description: typeof body?.description === "string" ? body.description.trim().slice(0, 500) : "" });
  return Response.json({ project: publicRecord(project) }, { status: 201 });
}
