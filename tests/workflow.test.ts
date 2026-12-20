import { afterEach, expect, it, vi } from "vitest";
import { runLocalFloorPlanInference } from "@/lib/ai/llama-client";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it("routes only authenticated workflow calls and preserves whitespace", async () => {
  vi.stubEnv("SPATIUM_N8N_ENABLED", "1");
  vi.stubEnv("SPATIUM_N8N_KEY", "");
  const send = vi
    .fn()
    .mockImplementation(async () => Response.json({ content: "  x  \n" }));
  vi.stubGlobal("fetch", send);
  expect(
    (await runLocalFloorPlanInference("test", "normal")).error,
  ).toBeTruthy();
  expect(send).not.toHaveBeenCalled();
  vi.stubEnv("SPATIUM_N8N_KEY", "test-only");
  for (const channel of ["studio", "benchmark"] as const) {
    const result = await runLocalFloorPlanInference(
      "test",
      "constrained",
      channel,
    );
    expect(result.grid).toBe("  x  \n");
    const [url, options] = send.mock.lastCall!;
    expect(url).toBe("http://127.0.0.1:5678/webhook/spatium-" + channel);
    expect(options.headers["X-Spatium-Key"]).toBe("test-only");
    expect(JSON.parse(options.body)).toEqual({
      ...result.settings,
      mode: "constrained",
    });
  }
});

it("reports timeout and workflow errors without retries or fallback", async () => {
  vi.stubEnv("SPATIUM_N8N_ENABLED", "1");
  vi.stubEnv("SPATIUM_N8N_KEY", "test-only");
  const send = vi
    .fn()
    .mockRejectedValueOnce(new DOMException("timeout", "TimeoutError"))
    .mockResolvedValueOnce(new Response(null, { status: 503 }));
  vi.stubGlobal("fetch", send);
  expect((await runLocalFloorPlanInference("test", "normal")).error).toMatch(
    /timed out/,
  );
  expect((await runLocalFloorPlanInference("test", "normal")).error).toMatch(
    /n8n/,
  );
  expect(send).toHaveBeenCalledTimes(2);
});
