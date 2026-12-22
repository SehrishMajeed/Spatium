import { requireUser } from "@/lib/auth/session";
import { listRecentGenerations } from "@/lib/database/generation-store";

export async function GET(request: Request) {
  if (request.headers.get("x-spatium-client") !== "studio" ||
      request.headers.get("sec-fetch-site") === "cross-site") {
    return Response.json({ error: "Open history from Studio." }, { status: 403 });
  }
  try {
    const user = await requireUser();
    if (!user) return Response.json({ error: "Sign in to view runs." }, { status: 401 });
    const generations = await listRecentGenerations(user._id, 20);
    return Response.json({ generations }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json(
      { error: "History is temporarily unavailable. Please try again shortly." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
