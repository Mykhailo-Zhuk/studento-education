"use client";

import { Search, X } from "lucide-react";
import { GROUP_TYPES } from "../types";

interface Props {
  filterType: string | null;
  onChange: (value: string | null) => void;
  shownCount: number;
  search: string;
  onSearchChange: (v: string) => void;
}

export default function GroupFilters({
  filterType,
  onChange,
  shownCount,
  search,
  onSearchChange,
}: Props) {
  return (
    <div className="flex flex-wrap gap-2.5 items-center mb-6">
      <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-surface-container border border-border-light">
        <button
          type="button"
          onClick={() => onChange(null)}
          className={`px-3.5 py-1.5 rounded-md text-[13px] font-medium cursor-pointer transition-colors ${
            filterType === null
              ? "bg-white dark:bg-surface-gray-dark text-text-primary"
              : "text-text-secondary hover:text-text-primary"
          }`}
        >
          All tracks
        </button>

        {GROUP_TYPES.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => onChange(filterType === t ? null : t)}
            className={`px-3.5 py-1.5 rounded-md text-[13px] font-medium cursor-pointer transition-colors ${
              filterType === t
                ? "bg-white dark:bg-surface-gray-dark text-text-primary"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="ml-auto flex items-center gap-3 w-full sm:w-auto">
        <div className="flex-1 sm:w-60 flex items-center gap-2 px-3 h-10 bg-white dark:bg-surface-gray-dark border border-border-light rounded-lg">
          <Search size={14} className="text-text-muted shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search groups…"
            className="bg-transparent outline-none text-[14px] w-full text-text-primary placeholder:text-text-muted"
          />
          {search && (
            <button
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="text-text-muted hover:text-text-primary transition-colors shrink-0 cursor-pointer"
            >
              <X size={14} />
            </button>
          )}
        </div>
        <span className="font-mono-tabular text-[13px] text-text-muted whitespace-nowrap">
          {shownCount} shown
        </span>
      </div>
    </div>
  );
}
