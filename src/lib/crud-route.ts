import { NextResponse } from "next/server";
import { requireAdminUser } from "./api-auth";
import { getSupabaseAdmin, type AdminTable } from "./supabase-admin";

interface CrudConfig {
  tableName: string;
  label: string;
  updatableColumns: Set<string>;
  requiredFields: string[];
  buildInsertPayload: (body: Record<string, unknown>) => Record<string, unknown>;
}

export function createCrudCollectionHandlers<T>(config: CrudConfig) {
  async function GET() {
    const authError = await requireAdminUser();
    if (authError) return authError;

    try {
      const supabase = getSupabaseAdmin();
      const table = supabase.from(config.tableName) as unknown as AdminTable<T>;
      const { data, error } = await table
        .select("*")
        .order("created_at", { ascending: false });
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      return NextResponse.json(data ?? []);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : `Failed to fetch ${config.label}`;
      return NextResponse.json({ error: message }, { status: 500 });
    }
  }

  async function POST(req: Request) {
    const authError = await requireAdminUser();
    if (authError) return authError;

    let body: Record<string, unknown>;
    try {
      const parsed = (await req.json()) as unknown;
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
      }
      body = parsed as Record<string, unknown>;
    } catch {
      return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
    }

    for (const field of config.requiredFields) {
      const val = body[field];
      if (val === undefined || val === null || (typeof val === "string" && !val.trim())) {
        return NextResponse.json({ error: `${field} is required` }, { status: 400 });
      }
    }

    try {
      const supabase = getSupabaseAdmin();
      const table = supabase.from(config.tableName) as unknown as AdminTable<T>;
      const { data, error } = await table
        .insert(config.buildInsertPayload(body))
        .select("*")
        .single();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }

      return NextResponse.json(data, { status: 200 });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : `Failed to save ${config.label}`;
      return NextResponse.json({ error: message }, { status: 500 });
    }
  }

  return { GET, POST };
}

export function createCrudItemHandlers<T>(
  config: Pick<CrudConfig, "tableName" | "label" | "updatableColumns">,
) {
  type Params = { params: Promise<{ id: string }> };

  async function PATCH(req: Request, { params }: Params) {
    const authError = await requireAdminUser();
    if (authError) return authError;

    let body: Record<string, unknown>;
    try {
      const parsed = (await req.json()) as unknown;
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
      }
      body = parsed as Record<string, unknown>;
    } catch {
      return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
    }

    const patch = Object.fromEntries(
      Object.entries(body).filter(([k]) => config.updatableColumns.has(k)),
    );
    if (Object.keys(patch).length === 0) {
      return NextResponse.json({ error: "No updatable fields provided" }, { status: 400 });
    }

    try {
      const { id } = await params;
      if (!id) {
        return NextResponse.json({ error: "ID is required" }, { status: 400 });
      }
      const supabase = getSupabaseAdmin();
      const table = supabase.from(config.tableName) as unknown as AdminTable<T>;
      const { data, error } = await table.update(patch).eq("id", id).select("*").single();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }

      return NextResponse.json(data, { status: 200 });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : `Failed to update ${config.label}`;
      return NextResponse.json({ error: message }, { status: 500 });
    }
  }

  async function DELETE(_req: Request, { params }: Params) {
    const authError = await requireAdminUser();
    if (authError) return authError;

    try {
      const { id } = await params;
      if (!id) {
        return NextResponse.json({ error: "ID is required" }, { status: 400 });
      }
      const supabase = getSupabaseAdmin();
      const { error } = await supabase.from(config.tableName).delete().eq("id", id);

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }

      return NextResponse.json({ ok: true }, { status: 200 });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : `Failed to delete ${config.label}`;
      return NextResponse.json({ error: message }, { status: 500 });
    }
  }

  return { PATCH, DELETE };
}
