import { createCrudCollectionHandlers } from "@/lib/crud-route";
import type { Group } from "@/lib/types";

const GROUP_UPDATABLE = new Set([
  "name",
  "type",
  "status",
  "members",
  "started",
  "finished",
  "schedule_time",
  "journal_url",
  "telegram_url",
  "notes",
]);

export const { GET, POST } = createCrudCollectionHandlers<Group>({
  tableName: "groups",
  label: "group",
  updatableColumns: GROUP_UPDATABLE,
  requiredFields: ["name", "type", "started"],
  buildInsertPayload: (body) => ({
    id: (body.id as string | undefined) ?? crypto.randomUUID(),
    name: body.name,
    type: body.type,
    status: body.status ?? "Not started",
    members: body.members ?? null,
    started: body.started,
    finished: body.finished ?? null,
    schedule_time: body.schedule_time ?? null,
    journal_url: body.journal_url ?? null,
    telegram_url: body.telegram_url ?? null,
    notes: body.notes ?? null,
  }),
});
