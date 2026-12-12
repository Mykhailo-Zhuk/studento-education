import { createCrudItemHandlers } from "@/lib/crud-route";
import type { Homework } from "@/lib/types";

export const { PATCH, DELETE } = createCrudItemHandlers<Homework>({
  tableName: "homework",
  label: "homework",
  updatableColumns: new Set(["date", "group_name", "type", "status", "title", "notes"]),
});
