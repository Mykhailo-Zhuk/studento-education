import { createCrudItemHandlers } from "@/lib/crud-route";
import type { Group } from "@/lib/types";

export const { PATCH, DELETE } = createCrudItemHandlers<Group>({
  tableName: "groups",
  label: "group",
  updatableColumns: new Set([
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
  ]),
});
