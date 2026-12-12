import { createCrudCollectionHandlers } from "@/lib/crud-route";
import type { Student } from "@/lib/types";

const { POST } = createCrudCollectionHandlers<Student>({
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
  requiredFields: ["name", "group_name", "type", "started"],
  buildInsertPayload: (body) => ({
    id: (body.id as string | undefined) ?? crypto.randomUUID(),
    name: body.name,
    telegram: body.telegram ?? null,
    group_name: body.group_name,
    type: body.type,
    status: body.status ?? "In progress",
    started: body.started,
    finished: body.finished ?? null,
    github_username: body.github_username ?? null,
    exam_project_url: body.exam_project_url ?? null,
    notes: body.notes ?? null,
  }),
});

export { POST };
