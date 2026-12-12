import { createCrudCollectionHandlers } from "@/lib/crud-route";
import type { Homework } from "@/lib/types";

export const { GET, POST } = createCrudCollectionHandlers<Homework>({
  tableName: "homework",
  label: "homework",
  updatableColumns: new Set(["date", "group_name", "type", "status", "title", "notes"]),
  requiredFields: ["title", "date", "group_name", "type"],
  buildInsertPayload: (body) => ({
    id: (body.id as string | undefined) ?? crypto.randomUUID(),
    title: body.title,
    date: body.date,
    group_name: body.group_name,
    type: body.type,
    status: body.status ?? "planning",
    notes: body.notes ?? null,
  }),
});
