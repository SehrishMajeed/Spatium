import { records } from "@/lib/database/records";

export async function GET(request: Request) {
  return records("plans", request);
}

export const POST = GET;
