// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { mockGetUser } = vi.hoisted(() => ({ mockGetUser: vi.fn() }));

vi.mock("@supabase/ssr", () => ({
  createServerClient: () => ({
    auth: { getUser: mockGetUser },
  }),
}));

import { middleware } from "@/middleware";

describe("auth middleware integration", () => {
  beforeEach(() => {
    mockGetUser.mockReset();
  });

  it("blocks unauthenticated API calls with 401 JSON", async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } });
    const req = new NextRequest("http://localhost:3000/api/groups");
    const res = await middleware(req);
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: "Unauthorized" });
  });

  it("redirects unauthenticated page visits to /login", async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } });
    const req = new NextRequest("http://localhost:3000/students");
    const res = await middleware(req);
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("http://localhost:3000/login");
  });

  it("allows public routes /login, /view/*, and /api/view/* without auth", async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } });
    for (const path of ["/login", "/view/abc", "/api/view/abc"]) {
      const res = await middleware(new NextRequest(`http://localhost:3000${path}`));
      expect(res.status).toBe(200);
    }
  });

  it("redirects authenticated users away from /login to /", async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: "u1" } } });
    const res = await middleware(new NextRequest("http://localhost:3000/login"));
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("http://localhost:3000/");
  });
});
