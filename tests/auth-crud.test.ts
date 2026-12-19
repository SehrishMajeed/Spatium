import { afterEach, expect, it, vi } from "vitest";

vi.mock("next/headers", () => ({ cookies: vi.fn(async () => ({ get: () => undefined, set: vi.fn(), delete: vi.fn() })) }));

import { POST as register } from "@/app/api/auth/register/route";
import { GET as projects } from "@/app/api/projects/route";
import { POST as createPlan } from "@/app/api/plans/route";

afterEach(() => { vi.unstubAllEnvs(); });

it("rejects weak registration input before touching persistence", async () => {
  const response = await register(new Request("http://localhost/api/auth/register", { method: "POST", body: JSON.stringify({ name: "A", email: "bad", password: "short" }) }));
  expect(response.status).toBe(400);
});

it("protects project and plan CRUD routes without a session", async () => {
  expect((await projects(new Request("http://localhost/api/projects"))).status).toBe(401);
  expect((await createPlan(new Request("http://localhost/api/plans", { method: "POST", body: "{}" }))).status).toBe(401);
});
