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

import { POST as createToken } from "@/app/api/student-tokens/route";
import { GET as viewByToken } from "@/app/api/view/[token]/route";

describe("API /api/student-tokens & /api/view/[token] integration", () => {
  beforeEach(() => {
    mockFrom.mockReset();
    mockRequireAdminUser.mockReset();
    mockRequireAdminUser.mockResolvedValue(null);
  });

  it("rejects token creation without expires_hours or target", async () => {
    const res1 = await createToken(
      new Request("http://localhost:3000/api/student-tokens", {
        method: "POST",
        body: JSON.stringify({ student_id: "s1", expires_hours: 0 }),
      }),
    );
    expect(res1.status).toBe(400);

    const res2 = await createToken(
      new Request("http://localhost:3000/api/student-tokens", {
        method: "POST",
        body: JSON.stringify({ expires_hours: 24 }),
      }),
    );
    expect(res2.status).toBe(400);
  });

  it("creates a group share token using groups.id in student_tokens.student_id", async () => {
    mockFrom.mockImplementation((table: string) => {
      if (table === "groups") {
        return {
          select: () => ({
            eq: () => ({
              single: async () => ({ data: { id: "grp-15", name: "Group 15" }, error: null }),
            }),
          }),
        };
      }
      if (table === "student_tokens") {
        return {
          insert: (payload: Record<string, unknown>) => ({
            select: () => ({
              single: async () => ({ data: payload, error: null }),
            }),
          }),
        };
      }
      throw new Error(`Unexpected table ${table}`);
    });

    const req = new Request("https://studento.example/api/student-tokens", {
      method: "POST",
      headers: {
        host: "studento.example",
        "x-forwarded-proto": "https",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ group_name: "Group 15", expires_hours: 48 }),
    });

    const res = await createToken(req);
    expect(res.status).toBe(201);
    const json = (await res.json()) as {
      student_id: string;
      scope: string;
      share_link: string;
      token: string;
    };
    expect(json.student_id).toBe("grp-15");
    expect(json.scope).toBe("group");
    expect(json.share_link).toBe(`https://studento.example/view/${json.token}`);
  });

  it("returns 401 for expired tokens on /api/view/[token]", async () => {
    mockFrom.mockReturnValue({
      select: () => ({
        eq: () => ({
          single: async () => ({
            data: {
              id: "tok-old",
              student_id: "grp-15",
              expires_at: "2020-01-01T00:00:00.000Z",
            },
            error: null,
          }),
        }),
      }),
    });

    const res = await viewByToken(new Request("http://localhost/api/view/tok-old"), {
      params: Promise.resolve({ token: "tok-old" }),
    });
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: "Token expired" });
  });

  it("returns group bundle with student completion metrics and optional private profile", async () => {
    const futureIso = new Date(Date.now() + 86_400_000).toISOString();
    mockFrom.mockImplementation((table: string) => {
      if (table === "student_tokens") {
        return {
          select: () => ({
            eq: () => ({
              single: async () => ({
                data: { id: "tok-1", student_id: "grp-15", expires_at: futureIso },
                error: null,
              }),
            }),
          }),
        };
      }
      if (table === "groups") {
        return {
          select: () => ({
            eq: () => ({
              single: async () => ({
                data: { id: "grp-15", name: "Group 15", type: "React", status: "In progress" },
                error: null,
              }),
            }),
          }),
        };
      }
      if (table === "students") {
        return {
          select: () => ({
            eq: () => ({
              order: async () => ({
                data: [
                  {
                    id: "st-1",
                    name: "Alice",
                    status: "In progress",
                    github_username: "alice-dev",
                    started: "2026-03-22",
                  },
                ],
                error: null,
              }),
            }),
          }),
        };
      }
      if (table === "lessons") {
        return {
          select: () => ({
            eq: () => ({
              order: async () => ({ data: [{ id: "l1", title: "Lesson 1" }], error: null }),
            }),
          }),
        };
      }
      if (table === "homework") {
        return {
          select: () => ({
            eq: () => ({
              order: async () => ({
                data: [
                  { id: "hw-1", title: "HW 1", date: "2026-03-22" },
                  { id: "hw-2", title: "HW 2", date: "2026-03-29" },
                ],
                error: null,
              }),
            }),
          }),
        };
      }
      if (table === "student_homework_records") {
        const rows = [
          { id: "r1", student_id: "st-1", homework_id: "hw-1", date: "2026-03-22", completed: true },
          { id: "r2", student_id: "st-1", homework_id: "hw-2", date: "2026-03-29", completed: false },
        ];
        return {
          select: () => ({
            in: () => ({
              range: async (from: number, to: number) => ({
                data: rows.slice(from, to + 1),
                error: null,
              }),
            }),
          }),
        };
      }
      throw new Error(`Unexpected table ${table}`);
    });

    const res = await viewByToken(
      new Request("http://localhost/api/view/tok-1?student_id=st-1"),
      { params: Promise.resolve({ token: "tok-1" }) },
    );
    expect(res.status).toBe(200);
    const json = (await res.json()) as {
      type: string;
      students: Array<{ completionPct: number; completedCount: number; totalCount: number }>;
      privateStudent: { github_username: string };
      studentHomeworkDetails: Array<{ homeworkId: string; completed: boolean }>;
    };
    expect(json.type).toBe("group");
    expect(json.students[0]).toMatchObject({
      completedCount: 1,
      totalCount: 2,
      completionPct: 50,
    });
    expect(json.privateStudent.github_username).toBe("alice-dev");
    expect(json.studentHomeworkDetails).toHaveLength(2);
  });

  it("paginates group homework records beyond 1000 rows without truncation", async () => {
    const futureIso = new Date(Date.now() + 86_400_000).toISOString();
    const totalRows = 1205;
    const allRows = Array.from({ length: totalRows }, (_, i) => ({
      id: `r-${i}`,
      student_id: "st-1",
      homework_id: i === 1204 ? "hw-late" : "hw-1",
      date: "2026-05-01",
      completed: true,
    }));

    mockFrom.mockImplementation((table: string) => {
      if (table === "student_tokens") {
        return {
          select: () => ({
            eq: () => ({
              single: async () => ({
                data: { id: "tok-big", student_id: "grp-15", expires_at: futureIso },
                error: null,
              }),
            }),
          }),
        };
      }
      if (table === "groups") {
        return {
          select: () => ({
            eq: () => ({
              single: async () => ({
                data: { id: "grp-15", name: "Group 15", type: "React", status: "In progress" },
                error: null,
              }),
            }),
          }),
        };
      }
      if (table === "students") {
        return {
          select: () => ({
            eq: () => ({
              order: async () => ({
                data: [{ id: "st-1", name: "Alice", status: "In progress", github_username: "a", started: "2026-01-01" }],
                error: null,
              }),
            }),
          }),
        };
      }
      if (table === "lessons") {
        return { select: () => ({ eq: () => ({ order: async () => ({ data: [], error: null }) }) }) };
      }
      if (table === "homework") {
        return {
          select: () => ({
            eq: () => ({
              order: async () => ({
                data: [
                  { id: "hw-1", title: "HW 1", date: "2026-03-22" },
                  { id: "hw-late", title: "HW Late", date: "2026-05-01" },
                ],
                error: null,
              }),
            }),
          }),
        };
      }
      if (table === "student_homework_records") {
        return {
          select: () => ({
            in: () => ({
              range: async (from: number, to: number) => ({
                data: allRows.slice(from, to + 1),
                error: null,
              }),
            }),
          }),
        };
      }
      throw new Error(`Unexpected table ${table}`);
    });

    const res = await viewByToken(
      new Request("http://localhost/api/view/tok-big"),
      { params: Promise.resolve({ token: "tok-big" }) },
    );
    expect(res.status).toBe(200);
    const json = (await res.json()) as {
      students: Array<{ totalCount: number; completedCount: number }>;
    };
    expect(json.students[0]).toMatchObject({ totalCount: 1205, completedCount: 1205 });
  });
});
