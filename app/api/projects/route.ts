import { records } from "@/lib/database/records";

export async function GET(request: Request) {
  return records("projects", request);
}

export const POST = GET;
