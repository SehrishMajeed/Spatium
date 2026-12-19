import { requireUser } from "@/lib/auth/session";

export async function GET() {
  const user = await requireUser();
  return Response.json(
    { user },
    { status: user ? 200 : 401, headers: { "Cache-Control": "no-store" } },
  );
}
