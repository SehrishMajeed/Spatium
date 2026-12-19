import { destroySession } from "@/lib/auth/session";
import { handle } from "@/lib/auth/http";
export function POST(request: Request) {
  return handle(request, async () => {
    await destroySession();
    return Response.json({ ok: true });
  });
}
