import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/api-auth";
import { getSupabaseAdmin, type AdminTable } from "@/lib/supabase-admin";
import type { StudentHomeworkRecord } from "@/lib/types";

interface Params {
  params: Promise<{ id: string }>;
}

export async function GET(_req: Request, { params }: Params) {
  const authError = await requireAdminUser();
  if (authError) return authError;

  try {
    const { id } = await params;
    const supabase = getSupabaseAdmin();
    const table = supabase.from(
      "student_homework_records",
    ) as unknown as AdminTable<StudentHomeworkRecord>;
    const { data, error } = await table.select("*").eq("student_id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json(data ?? []);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch homework records";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request, { params }: Params) {
  const authError = await requireAdminUser();
  if (authError) return authError;

  try {
    const { id } = await params;
    const body = (await req.json()) as {
      date?: string;
      completed?: boolean;
      homework_id?: string | null;
    };

    if (!body.date || typeof body.completed !== "boolean") {
      return NextResponse.json(
        { error: "date and completed boolean are required" },
        { status: 400 },
      );
    }

    const supabase = getSupabaseAdmin();
    const table = supabase.from(
      "student_homework_records",
    ) as unknown as AdminTable<StudentHomeworkRecord>;
    const { data, error } = await table
      .insert({
        student_id: id,
        homework_id: body.homework_id ?? null,
        date: body.date,
        completed: body.completed,
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json(data as StudentHomeworkRecord, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to add homework record";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
