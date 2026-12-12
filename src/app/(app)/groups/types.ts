import { BookOpen, Sparkles, Terminal } from "lucide-react";
import type { Group } from "@/lib/types";
export { formatDisplayDate as formatDate } from "@/lib/format";

export type LucideIcon = typeof Terminal;

export const TYPE_ICON: Record<
  string,
  { icon: LucideIcon; bg: string; color: string }
> = {
  "Front-End": { icon: Terminal, bg: "bg-primary/10", color: "text-primary" },
  React: {
    icon: Sparkles,
    bg: "bg-[#dbeafe] dark:bg-primary/10",
    color: "text-info dark:text-primary",
  },
  "Web Workshop": {
    icon: BookOpen,
    bg: "bg-success-light",
    color: "text-success",
  },
  Other: {
    icon: BookOpen,
    bg: "bg-blue-50 dark:bg-primary/10",
    color: "text-info dark:text-primary",
  },
};

export const TYPE_BADGE: Record<string, string> = {
  "Front-End":
    "bg-primary/10 text-primary border border-primary/20 dark:bg-primary/15 dark:border-primary/20 dark:text-primary",
  React:
    "bg-blue-50 text-info border border-blue-100 dark:bg-primary/15 dark:border-primary/20 dark:text-primary",
  "Web Workshop":
    "bg-success-light text-success border border-green-200 dark:bg-primary/15 dark:border-primary/20 dark:text-primary",
  Other:
    "bg-blue-50 text-info border border-blue-100 dark:bg-primary/15 dark:border-primary/20 dark:text-primary",
};

export const GROUP_TYPES = ["Front-End", "React", "Web Workshop"] as const;
export const GROUP_STATUSES = [
  "Not started",
  "In progress",
  "Finished",
] as const;

export type CellTooltip = {
  label: string;
  value: string;
  top: number;
  left: number;
};

export type MenuAnchor = {
  group: Group;
  top: number;
  right: number;
};

export type GroupRow = {
  group: Group;
  id: string;
  name: string;
  members: string;
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
  type: string;
  typeClasses: string;
  started: string;
  finished: string;
  schedule: string;
  journalUrl: string | null;
  telegramUrl: string | null;
  notes: string;
  status: string;
  isActive: boolean;
};

export interface GroupFormState {
  name: string;
  type: string;
  status: string;
  started: string;
  finished: string;
  schedule_time: string;
  journal_url: string;
  telegram_url: string;
  notes: string;
}
