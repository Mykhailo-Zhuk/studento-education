import { createCrudItemHandlers } from "@/lib/crud-route";
import type { Student } from "@/lib/types";

export const { PATCH, DELETE } = createCrudItemHandlers<Student>({
  tableName: "students",
  label: "student",
  updatableColumns: new Set([
    "name",
    "type",
    "status",
    "telegram",
    "group_name",
    "started",
    "finished",
    "github_username",
    "exam_project_url",
    "notes",
  ]),
});
