import { NextResponse } from "next/server";
import { loadPublicViewData } from "@/lib/view-data";

interface Params {
  params: Promise<{ token: string }>;
}

export async function GET(req: Request, { params }: Params) {
  try {
    const { token } = await params;
    const { searchParams } = new URL(req.url);
    const requestedStudentId = searchParams.get("student_id");

    const result = await loadPublicViewData(token, requestedStudentId);
    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    return NextResponse.json(result.data, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
