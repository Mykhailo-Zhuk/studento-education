import { createCrudItemHandlers } from "@/lib/crud-route";
import type { Lesson } from "@/lib/types";

export const { PATCH, DELETE } = createCrudItemHandlers<Lesson>({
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
});
