import { MongoServerError } from "mongodb";

export function fail(error: string, status = 400) {
  return Response.json({ error }, { status });
}

export async function handle(request: Request, work: () => Promise<Response>) {
  const origin = request.headers.get("origin");
  if (
    request.headers.get("sec-fetch-site") === "cross-site" ||
    (origin &&
      origin !==
        new URL(request.url).protocol + "//" + request.headers.get("host"))
  )
    return fail("Invalid origin.", 403);
  try {
    return await work();
  } catch (error) {
    if (error instanceof Response) return error;
    if (error instanceof MongoServerError && error.code === 11000)
      return fail("Email already registered.", 409);
    return fail("Service unavailable. Please try again shortly.", 503);
  }
}

export async function fields(
  request: Request,
): Promise<Record<string, string>> {
  const reader = request.body?.getReader();
  if (!reader) throw fail("Missing fields.");
  const chunks = [];
  let length = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > 16000) {
      await reader.cancel();
      throw fail("Request too large.", 413);
    }
    chunks.push(value);
  }
  try {
    const body = JSON.parse(Buffer.concat(chunks).toString());
    if (
      body &&
      typeof body === "object" &&
      !Array.isArray(body) &&
      Object.values(body).every((value) => typeof value === "string")
    )
      return body;
  } catch {}
  throw fail("Enter valid text fields.");
}
