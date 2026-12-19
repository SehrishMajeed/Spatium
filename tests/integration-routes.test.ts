vi.mock("@/lib/auth/session", () => ({requireUser: async () => ({_id:"test-owner"})}));
import { afterEach, expect, it, vi } from "vitest";

vi.mock("@/lib/database/generation-store", () => ({
  getMongoMirrorStatus: vi.fn(),
  listRecentGenerations: vi.fn(),
}));

import { GET as getGenerations } from "@/app/api/generations/route";
import { GET as getHealth } from "@/app/api/health/route";
import {
  getMongoMirrorStatus,
  listRecentGenerations,
} from "@/lib/database/generation-store";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it("keeps generation history limited to the local development studio", async () => {
  vi.stubEnv("NODE_ENV", "production");
  const denied = await getGenerations(
    new Request("http://localhost/api/generations", {
      headers: { "x-spatium-client": "studio" },
    }),
  );
  expect(denied.status).toBe(403);

  vi.stubEnv("NODE_ENV", "development");
  vi.mocked(listRecentGenerations).mockResolvedValue([]);
  const allowed = await getGenerations(
    new Request("http://localhost/api/generations", {
      headers: {
        "x-spatium-client": "studio",
        "sec-fetch-site": "same-origin",
      },
    }),
  );
  expect(allowed.status).toBe(200);
  expect(allowed.headers.get("Cache-Control")).toBe("no-store");
  await expect(allowed.json()).resolves.toEqual({ generations: [] });
});

it("reports measured local service status without exposing credentials", async () => {
  vi.mocked(getMongoMirrorStatus).mockResolvedValue("online");
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 200 })));

  const response = await getHealth();
  expect(response.headers.get("Cache-Control")).toBe("no-store");
  await expect(response.json()).resolves.toEqual({
    inference: "online",
    storage: "mongodb-online",
  });
});
