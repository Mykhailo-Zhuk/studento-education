"use client";

import { ExternalLink, FileSpreadsheet, MoreVertical, Send } from "lucide-react";
import type { GroupRow } from "../types";

interface Props {
  rows: GroupRow[];
  loading: boolean;
  onOpenMenu: (
    event: React.MouseEvent<HTMLButtonElement>,
    group: GroupRow["group"],
  ) => void;
  onShowTooltip: (
    event: React.MouseEvent<HTMLElement>,
    label: string,
    value: string,
  ) => void;
  onHideTooltip: () => void;
}

export default function GroupsTable({
  rows,
  loading,
  onOpenMenu,
  onShowTooltip,
  onHideTooltip,
}: Props) {
  return (
    <>
      {/* Mobile flat editorial cards */}
      <div className="md:hidden space-y-3">
        {loading && (
          <p className="text-center text-[14px] text-text-muted py-10">
            Loading…
          </p>
        )}
        {!loading && rows.length === 0 && (
          <p className="text-center text-[14px] text-text-muted py-10">
            No groups found.
          </p>
        )}
        {rows.map((g) => (
          <article
            key={g.id}
            className="bg-white dark:bg-surface-gray-dark border border-border-light rounded-xl overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border-light">
              <div
                className={`w-9 h-9 rounded-lg ${g.iconBg} flex items-center justify-center ${g.iconColor} shrink-0`}
              >
                <g.icon size={17} />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-[15px] font-semibold text-text-primary truncate">
                  {g.name}
                </h3>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className={`text-[12px] px-2 py-0.5 rounded-md font-medium ${g.typeClasses}`}>
                    {g.type}
                  </span>
                  <span
                    className={`text-[12px] px-2 py-0.5 rounded-md font-medium ${
                      g.isActive
                        ? "bg-success-light text-success"
                        : "bg-surface-container text-text-muted"
                    }`}
                  >
                    {g.status}
                  </span>
                </div>
              </div>
              <button
                onClick={(e) => onOpenMenu(e, g.group)}
                aria-label={`Actions for ${g.name}`}
                className="p-2 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-container transition-colors shrink-0 cursor-pointer"
              >
                <MoreVertical size={16} />
              </button>
            </div>
            <div className="px-4 py-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-[13px]">
              <div>
                <span className="text-text-muted text-[12px]">Members</span>
                <p className="text-text-primary truncate">{g.members}</p>
              </div>
              <div>
                <span className="text-text-muted text-[12px]">Schedule</span>
                <p className="text-text-primary truncate">{g.schedule}</p>
              </div>
              <div>
                <span className="text-text-muted text-[12px]">Started</span>
                <p className="font-mono-tabular text-text-primary">{g.started}</p>
              </div>
              <div>
                <span className="text-text-muted text-[12px]">Finished</span>
                <p className="font-mono-tabular text-text-primary">{g.finished}</p>
              </div>
            </div>
            {(g.journalUrl || g.telegramUrl || (g.notes && g.notes !== "—")) && (
              <div className="px-4 py-2.5 border-t border-border-light flex flex-wrap gap-4 text-[13px]">
                {g.journalUrl && (
                  <a
                    href={g.journalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline inline-flex items-center gap-1.5 font-medium"
                  >
                    <FileSpreadsheet size={14} /> Journal
                  </a>
                )}
                {g.telegramUrl && (
                  <a
                    href={g.telegramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline inline-flex items-center gap-1.5 font-medium"
                  >
                    <Send size={14} /> Telegram
                  </a>
                )}
                {g.notes && g.notes !== "—" && (
                  <span className="text-text-secondary truncate">{g.notes}</span>
                )}
              </div>
            )}
          </article>
        ))}
      </div>

      {/* Desktop 1px-ruled editorial table */}
      <div className="hidden md:block bg-white dark:bg-surface-gray-dark border border-border-light rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-[1160px] w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low border-b border-border-light h-11">
                {[
                  "Group",
                  "Track",
                  "Status",
                  "Members",
                  "Started",
                  "Finished",
                  "Schedule",
                  "Links",
                  "Notes",
                  "",
                ].map((h) => (
                  <th
                    key={h}
                    className={`px-4 text-[13px] font-medium text-text-muted whitespace-nowrap ${
                      h === "" ? "text-right w-14" : ""
                    }`}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border-light">
              {loading && (
                <tr>
                  <td colSpan={10} className="px-4 py-10 text-center text-[14px] text-text-muted">
                    Loading…
                  </td>
                </tr>
              )}
              {!loading && rows.length === 0 && (
                <tr>
                  <td colSpan={10} className="px-4 py-10 text-center text-[14px] text-text-muted">
                    No groups found.
                  </td>
                </tr>
              )}
              {rows.map((g) => (
                <tr
                  key={g.id}
                  className="hover:bg-surface-container-low transition-colors h-14"
                >
                  <td className="px-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-8 h-8 rounded-lg ${g.iconBg} flex items-center justify-center ${g.iconColor} shrink-0`}
                      >
                        <g.icon size={16} />
                      </div>
                      <span className="text-[14px] font-semibold text-text-primary">
                        {g.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 whitespace-nowrap">
                    <span className={`text-[12px] px-2.5 py-1 rounded-md font-medium ${g.typeClasses}`}>
                      {g.type}
                    </span>
                  </td>
                  <td className="px-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1.5 text-[12px] px-2.5 py-1 rounded-md font-medium ${
                        g.isActive
                          ? "bg-success-light text-success"
                          : "bg-surface-container text-text-muted"
                      }`}
                    >
                      {g.isActive && <span className="w-1.5 h-1.5 rounded-full bg-success" />}
                      {g.status}
                    </span>
                  </td>
                  <td className="px-4 max-w-[200px]">
                    <span
                      className="block truncate text-[14px] text-text-secondary"
                      onMouseEnter={(e) => onShowTooltip(e, "Members", g.members)}
                      onMouseLeave={onHideTooltip}
                    >
                      {g.members}
                    </span>
                  </td>
                  <td className="px-4 whitespace-nowrap font-mono-tabular text-[13px] text-text-secondary">
                    {g.started}
                  </td>
                  <td className="px-4 whitespace-nowrap font-mono-tabular text-[13px] text-text-secondary">
                    {g.finished}
                  </td>
                  <td className="px-4 whitespace-nowrap text-[13px] text-text-secondary">
                    {g.schedule}
                  </td>
                  <td className="px-4 whitespace-nowrap">
                    <div className="flex items-center gap-3 text-[13px]">
                      {g.journalUrl ? (
                        <a
                          href={g.journalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary hover:underline inline-flex items-center gap-1 font-medium"
                          onMouseEnter={(e) =>
                            onShowTooltip(e, "Journal URL", g.journalUrl ?? "")
                          }
                          onMouseLeave={onHideTooltip}
                        >
                          Journal <ExternalLink size={12} />
                        </a>
                      ) : null}
                      {g.telegramUrl ? (
                        <a
                          href={g.telegramUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-text-secondary hover:text-primary inline-flex items-center gap-1 font-medium"
                          onMouseEnter={(e) =>
                            onShowTooltip(e, "Telegram URL", g.telegramUrl ?? "")
                          }
                          onMouseLeave={onHideTooltip}
                        >
                          Telegram <ExternalLink size={12} />
                        </a>
                      ) : null}
                      {!g.journalUrl && !g.telegramUrl && (
                        <span className="text-text-muted">—</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 max-w-[220px]">
                    <span
                      className="block truncate text-[13px] text-text-secondary"
                      onMouseEnter={(e) => onShowTooltip(e, "Notes", g.notes)}
                      onMouseLeave={onHideTooltip}
                    >
                      {g.notes}
                    </span>
                  </td>
                  <td className="px-4 text-right whitespace-nowrap">
                    <button
                      onClick={(e) => onOpenMenu(e, g.group)}
                      aria-label={`Actions for ${g.name}`}
                      className="p-2 hover:bg-surface-container rounded-lg text-text-muted hover:text-text-primary transition-colors cursor-pointer"
                    >
                      <MoreVertical size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
