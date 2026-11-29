import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/supabase-admin", () => ({
  getSupabaseAdmin: () => ({ from: vi.fn() }),
}));

import { POST as adminChatPost } from "@/app/api/ai/chat/route";
import { POST as studentAiPost } from "@/app/api/view/[token]/ai/route";

describe("OpenRouter AI routes integration", () => {
  const originalKey = process.env.OPENROUTER_API_KEY;

  beforeEach(() => {
    delete process.env.OPENROUTER_API_KEY;
  });

  afterEach(() => {
    if (originalKey === undefined) {
      delete process.env.OPENROUTER_API_KEY;
    } else {
      process.env.OPENROUTER_API_KEY = originalKey;
    }
    vi.restoreAllMocks();
  });

  it("returns CRUD instructions immediately on /crud shortcut without calling OpenRouter", async () => {
    const req = new Request("http://localhost/api/ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: [{ role: "user", content: "/crud" }] }),
    });

    const res = await adminChatPost(req);
    expect(res.status).toBe(200);
    const body = await res.text();
    expect(body).toContain('"type":"done"');
    expect(body).toContain("/lessons");
  });

  it("returns SSE error when OPENROUTER_API_KEY is missing on /api/ai/chat", async () => {
    const req = new Request("http://localhost/api/ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: [{ role: "user", content: "Hello" }] }),
    });

    const res = await adminChatPost(req);
    const body = await res.text();
    expect(body).toContain("OPENROUTER_API_KEY not configured");
  });

  it("calls OpenRouter endpoint with Bearer OPENROUTER_API_KEY on /api/ai/chat", async () => {
    process.env.OPENROUTER_API_KEY = "sk-or-test-key";
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          choices: [{ finish_reason: "stop", message: { role: "assistant", content: "Привіт!" } }],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    const req = new Request("http://localhost/api/ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: [{ role: "user", content: "Привіт" }] }),
    });

    const res = await adminChatPost(req);
    const body = await res.text();
    expect(body).toContain("Привіт!");
    expect(fetchSpy).toHaveBeenCalledWith(
      "https://openrouter.ai/api/v1/chat/completions",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          Authorization: "Bearer sk-or-test-key",
        }),
      }),
    );
  });

  it("returns SSE error when OPENROUTER_API_KEY is missing on /api/view/[token]/ai", async () => {
    const req = new Request("http://localhost/api/view/tok/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: [{ role: "user", content: "Help me" }] }),
    });

    const res = await studentAiPost(req, { params: Promise.resolve({ token: "tok" }) });
    const body = await res.text();
    expect(body).toContain("OPENROUTER_API_KEY not configured");
  });
});
