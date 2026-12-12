import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/api-auth";
import { getSupabaseAdmin, type AdminTable } from "@/lib/supabase-admin";
import type { Group, Student, StudentToken } from "@/lib/types";

interface CreateTokenPayload {
  student_id?: string;
  group_name?: string;
  expires_hours: number;
}

const HOST_PATTERN = /^[a-zA-Z0-9.-]+(:\d{1,5})?$/;

function resolveBaseUrl(req: Request): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");

  const rawProto = req.headers.get("x-forwarded-proto");
  const proto = rawProto === "https" || rawProto === "http" ? rawProto : "http";
  const rawHost = req.headers.get("host") ?? "";
  const host = HOST_PATTERN.test(rawHost) ? rawHost : "localhost:3000";
  return `${proto}://${host}`;
}

export async function POST(req: Request) {
  const authError = await requireAdminUser();
  if (authError) return authError;

  try {
    const body = (await req.json()) as CreateTokenPayload;

    if (
      typeof body.expires_hours !== "number" ||
      !Number.isFinite(body.expires_hours) ||
      body.expires_hours <= 0 ||
      body.expires_hours > 8760
    ) {
      return NextResponse.json({ error: "expires_hours is required" }, { status: 400 });
    }
    if (!body.student_id && !body.group_name) {
      return NextResponse.json(
        { error: "student_id or group_name is required" },
        { status: 400 },
      );
    }

    const supabase = getSupabaseAdmin();
    const tokenTable = supabase.from("student_tokens") as unknown as AdminTable<StudentToken>;

    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + body.expires_hours);

    let targetId: string;
    if (body.group_name) {
      const { data: group } = await (
        supabase.from("groups") as unknown as AdminTable<Group>
      )
        .select("*")
        .eq("name", body.group_name)
        .single();
      if (!group) return NextResponse.json({ error: "Group not found" }, { status: 404 });
      targetId = group.id;
    } else {
      const { data: student } = await (
        supabase.from("students") as unknown as AdminTable<Student>
      )
        .select("*")
        .eq("id", body.student_id!)
        .single();
      if (!student) return NextResponse.json({ error: "Student not found" }, { status: 404 });
      targetId = student.id;
    }

    const { data, error } = await tokenTable
      .insert({
        id: crypto.randomUUID(),
        student_id: targetId,
        expires_at: expiresAt.toISOString(),
        created_at: new Date().toISOString(),
      })
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message ?? "Failed to create token" },
        { status: 400 },
      );
    }

    const baseUrl = resolveBaseUrl(req);
    return NextResponse.json(
      {
        id: data.id,
        token: data.id,
        student_id: data.student_id,
        expires_at: data.expires_at,
        share_link: `${baseUrl}/view/${data.id}`,
        role: "student",
        scope: body.group_name ? "group" : "student",
      },
      { status: 201 },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create token";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
