import { NextResponse } from "next/server";
import { fetchGitHubHomeworkContent } from "@/lib/github-content";
import { validateShareToken } from "@/lib/view-data";

interface Params {
  params: Promise<{ token: string }>;
}

export async function GET(req: Request, { params }: Params) {
  const { token } = await params;
  const validated = await validateShareToken(token);
  if ("error" in validated) {
    return NextResponse.json({ error: validated.error }, { status: validated.status });
  }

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
