import { records } from "@/lib/database/records";

export async function GET(request: Request) {
  return records("notes", request);
}

export const POST = GET;
