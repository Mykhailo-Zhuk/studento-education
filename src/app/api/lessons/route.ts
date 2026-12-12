import { createCrudCollectionHandlers } from "@/lib/crud-route";
import type { Lesson } from "@/lib/types";

export const { GET, POST } = createCrudCollectionHandlers<Lesson>({
  tableName: "lessons",
  label: "lesson",
  updatableColumns: new Set([
    "title",
    "group_name",
    "type",
    "date",
    "status",
    "hours",
    "youtube_url",
    "has_homework",
    "has_feedback",
    "comment",
  ]),
  requiredFields: ["title", "group_name", "type", "date"],
  buildInsertPayload: (body) => ({
    id: (body.id as string | undefined) ?? crypto.randomUUID(),
    title: body.title,
    group_name: body.group_name,
    type: body.type,
    date: body.date,
    status: body.status ?? "planning",
    hours: body.hours ?? 2,
    youtube_url: body.youtube_url ?? null,
    has_homework: Boolean(body.has_homework),
    has_feedback: Boolean(body.has_feedback),
    comment: body.comment ?? null,
  }),
});
