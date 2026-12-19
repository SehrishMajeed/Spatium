import { listRecentGenerations } from "@/lib/database/generation-store";

function isAuthorizedDevStudioRequest(request: Request): boolean {
  return (
    process.env.NODE_ENV === "development" &&
    request.headers.get("x-spatium-client") === "studio" &&
    request.headers.get("sec-fetch-site") !== "cross-site"
  );
}

export async function GET(request: Request) {
  if (!isAuthorizedDevStudioRequest(request)) {
    return Response.json(
      { error: "Generation history is available in the local studio." },
      { status: 403 },
    );
  }

  const generations = await listRecentGenerations(20);
  return Response.json(
    { generations },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
