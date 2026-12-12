import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/api-auth";
import {
  deleteGitHubFile,
  fetchGitHubHomeworkContent,
  isSafeGitHubPath,
  writeGitHubFile,
} from "@/lib/github-content";

export async function GET(req: Request) {
  const authError = await requireAdminUser();
  if (authError) return authError;

  const { searchParams } = new URL(req.url);
  const rawTitle = searchParams.get("title");
  const rawType = searchParams.get("type") ?? "";

  if (!rawTitle) {
    return NextResponse.json({ error: "Missing title" }, { status: 400 });
  }

  const result = await fetchGitHubHomeworkContent(rawTitle, rawType, { sanitize: true });
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({
    files: result.files,
    folder: result.folder,
    folderPath: result.folderPath,
  });
}

export async function PUT(req: Request) {
  const authError = await requireAdminUser();
  if (authError) return authError;

  const body = (await req.json().catch(() => null)) as {
    path?: string;
    content?: string;
    sha?: string;
  } | null;

  if (!body?.path || body.content === undefined) {
    return NextResponse.json({ error: "Missing path or content" }, { status: 400 });
  }
  if (!isSafeGitHubPath(body.path)) {
    return NextResponse.json({ error: "Forbidden path" }, { status: 403 });
  }

  const result = await writeGitHubFile(body.path.split("/"), body.content, body.sha);
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({ sha: result.sha });
}

export async function DELETE(req: Request) {
  const authError = await requireAdminUser();
  if (authError) return authError;

  const body = (await req.json().catch(() => null)) as {
    path?: string;
    sha?: string;
  } | null;

  if (!body?.path || !body.sha) {
    return NextResponse.json({ error: "Missing path or sha" }, { status: 400 });
  }
  if (!isSafeGitHubPath(body.path)) {
    return NextResponse.json({ error: "Forbidden path" }, { status: 403 });
  }

  const result = await deleteGitHubFile(body.path, body.sha);
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({ ok: true });
}
