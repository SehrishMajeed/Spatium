import { records } from "@/lib/database/records";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  return records("projects", request, (await context.params).id);
}

export const PATCH = GET;
export const DELETE = GET;
