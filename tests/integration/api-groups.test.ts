import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockFrom, mockRequireAdminUser } = vi.hoisted(() => ({
  mockFrom: vi.fn(),
  mockRequireAdminUser: vi.fn<() => Promise<Response | null>>(async () => null),
}));

vi.mock("@/lib/api-auth", () => ({
  requireAdminUser: mockRequireAdminUser,
}));

vi.mock("@/lib/supabase-admin", () => ({
  getSupabaseAdmin: () => ({ from: mockFrom }),
}));

import { GET, POST } from "@/app/api/groups/route";
import { DELETE, PATCH } from "@/app/api/groups/[id]/route";

describe("API /api/groups integration", () => {
  beforeEach(() => {
    mockFrom.mockReset();
    mockRequireAdminUser.mockReset();
    mockRequireAdminUser.mockResolvedValue(null);
  });

  it("returns 401 when handler auth check fails", async () => {
    mockRequireAdminUser.mockResolvedValueOnce(
      Response.json({ error: "Unauthorized" }, { status: 401 }),
    );
    const res = await GET();
    expect(res.status).toBe(401);
  });

  it("GET returns ordered list of groups", async () => {
    const groups = [{ id: "g1", name: "Group 15", type: "React", status: "In progress" }];
    mockFrom.mockReturnValue({
      select: () => ({
        order: async () => ({ data: groups, error: null }),
      }),
    });

    const res = await GET();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(groups);
  });

  it("POST inserts a group with nullable optional fields", async () => {
    const inserted = {
      id: "g-new",
      name: "Group 16",
      type: "React",
      status: "Not started",
      members: null,
      started: "2026-09-01",
      finished: null,
      schedule_time: null,
      journal_url: null,
      telegram_url: null,
      notes: null,
    };
    const insertSpy = vi.fn().mockReturnValue({
      select: () => ({
        single: async () => ({ data: inserted, error: null }),
      }),
    });
    mockFrom.mockReturnValue({ insert: insertSpy });

    const req = new Request("http://localhost/api/groups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: "g-new",
        name: "Group 16",
        type: "React",
        status: "Not started",
        started: "2026-09-01",
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    expect(insertSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        id: "g-new",
        name: "Group 16",
        members: null,
        finished: null,
      }),
    );
  });

  it("PATCH whitelists only updatable columns and strips forbidden fields", async () => {
    const updateSpy = vi.fn().mockReturnValue({
      eq: () => ({
        select: () => ({
          single: async () => ({ data: { id: "g1", status: "Finished" }, error: null }),
        }),
      }),
    });
    mockFrom.mockReturnValue({ update: updateSpy });

    const req = new Request("http://localhost/api/groups/g1", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: "Finished",
        id: "hacked-id",
        created_at: "1999-01-01",
      }),
    });

    const res = await PATCH(req, { params: Promise.resolve({ id: "g1" }) });
    expect(res.status).toBe(200);
    expect(updateSpy).toHaveBeenCalledWith({ status: "Finished" });
  });

  it("DELETE returns 200 ok on success and 400 on Supabase error", async () => {
    mockFrom.mockReturnValueOnce({
      delete: () => ({
        eq: async () => ({ error: null }),
      }),
    });
    const okRes = await DELETE(new Request("http://localhost/api/groups/g1"), {
      params: Promise.resolve({ id: "g1" }),
    });
    expect(okRes.status).toBe(200);
    expect(await okRes.json()).toEqual({ ok: true });

    mockFrom.mockReturnValueOnce({
      delete: () => ({
        eq: async () => ({ error: { message: "Delete failed" } }),
      }),
    });
    const errRes = await DELETE(new Request("http://localhost/api/groups/g1"), {
      params: Promise.resolve({ id: "g1" }),
    });
    expect(errRes.status).toBe(400);
  });
});
