import { afterEach, expect, it, vi } from "vitest";

vi.mock("@/lib/database/generation-store", () => ({
  getMongoMirrorStatus: vi.fn(),
  listRecentGenerations: vi.fn().mockResolvedValue([]),
}));

import { GET as getHealth } from "@/app/api/health/route";
import { GET as getGenerations } from "@/app/api/generations/route";
import { getMongoMirrorStatus } from "@/lib/database/generation-store";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it("reports offline inference and local-only storage when services are absent", async () => {
  vi.mocked(getMongoMirrorStatus).mockResolvedValue("disabled");
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("ECONNREFUSED")));

  const response = await getHealth();
  expect(response.status).toBe(200);
  const body = await response.json();
  expect(body.inference).toBe("offline");
  expect(body.storage).toBe("local-only");
});

it("reports online inference and MongoDB when both services are reachable", async () => {
  vi.mocked(getMongoMirrorStatus).mockResolvedValue("online");
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("ok", { status: 200 })));

  const response = await getHealth();
  expect(response.status).toBe(200);
  const body = await response.json();
  expect(body.inference).toBe("online");
  expect(body.storage).toBe("mongodb-online");
});

it("guards /api/generations against cross-site requests or missing studio header", async () => {
  vi.stubEnv("NODE_ENV", "production");
  const prodRes = await getGenerations(
    new Request("http://localhost/api/generations", {
      headers: { "x-spatium-client": "studio", "sec-fetch-site": "cross-site" },
    }),
  );
  expect(prodRes.status).toBe(403);

  vi.stubEnv("NODE_ENV", "development");
  const missingHeaderRes = await getGenerations(
    new Request("http://localhost/api/generations"),
  );
  expect(missingHeaderRes.status).toBe(403);
});
