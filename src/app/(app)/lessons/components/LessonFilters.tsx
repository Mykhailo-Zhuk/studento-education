"use client";

import { Search, RotateCcw } from "lucide-react";
import { CustomSelect } from "@/components/ui/CustomSelect";

interface Props {
  search: string;
  onSearchChange: (v: string) => void;
  groupFilter: string;
  onGroupChange: (v: string) => void;
  typeFilter: string;
  onTypeChange: (v: string) => void;
  groups: string[];
  types: string[];
  onReset: () => void;
}

export default function LessonFilters({
  search,
  onSearchChange,
  groupFilter,
  onGroupChange,
  typeFilter,
  onTypeChange,
  groups,
  types,
  onReset,
}: Props) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
      <div className="flex w-full sm:flex-1 sm:min-w-60 items-center gap-2.5 px-3.5 h-10 bg-white dark:bg-surface-gray-dark border border-border-light rounded-lg">
        <Search size={15} className="text-text-muted shrink-0" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by title, group, or date…"
          className="bg-transparent border-none focus:ring-0 w-full text-[14px] text-text-primary outline-none placeholder:text-text-muted"
        />
      </div>
      <div className="grid grid-cols-2 gap-2.5 sm:flex sm:gap-2.5">
        <div className="min-w-40">
          <CustomSelect
            value={groupFilter}
            onChange={onGroupChange}
            options={[
              { value: "all", label: "All groups" },
              ...groups.map((g) => ({ value: g, label: g })),
            ]}
          />
        </div>
        <div className="min-w-36">
          <CustomSelect
            value={typeFilter}
            onChange={onTypeChange}
            options={[
              { value: "all", label: "All tracks" },
              ...types.map((t) => ({ value: t, label: t })),
            ]}
          />
        </div>
        <button
          onClick={onReset}
          title="Reset filters"
          aria-label="Reset filters"
          className="h-10 px-3 border border-border-light bg-white dark:bg-surface-gray-dark rounded-lg hover:bg-surface-container text-text-secondary w-full sm:w-auto flex items-center justify-center transition-colors cursor-pointer"
        >
          <RotateCcw size={15} />
        </button>
      </div>
    </div>
  );
}
