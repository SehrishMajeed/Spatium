import { credentials } from "@/lib/auth/credentials";
export function POST(request: Request) {
  return credentials(request, false);
}
