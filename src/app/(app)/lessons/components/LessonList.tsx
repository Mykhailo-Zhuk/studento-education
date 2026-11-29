import {
  Check,
  ClipboardList,
  FileSpreadsheet,
  MoreVertical,
  Users,
} from "lucide-react";
import type { Lesson, Group } from "@/lib/types";
import { formatDisplayDate, mapStatus } from "../types";
import { StatusBadge, LessonAction } from "./LessonBadges";

interface GroupedLesson {
  lesson: Lesson;
  showDate: boolean;
}

interface Props {
  grouped: GroupedLesson[];
  totalCount: number;
  visibleCount: number;
  onLoadMore: () => void;
  onMenuOpen: (id: string, top: number, right: number) => void;
  onPrepareContent: (lesson: Lesson) => void;
  openMenuId: string | null;
  groups: Group[];
}

export default function LessonList({
  grouped,
  totalCount,
  visibleCount,
  onLoadMore,
  onMenuOpen,
  onPrepareContent,
  openMenuId,
  groups,
}: Props) {
  const journalByGroup: Record<string, string | null> = {};
  for (const g of groups) journalByGroup[g.name] = g.journal_url;
  const hasMore = visibleCount < totalCount;

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-surface-gray-dark border border-border-light rounded-xl overflow-hidden divide-y divide-border-light">
        {grouped.length === 0 ? (
          <p className="px-6 py-12 text-center text-[14px] text-text-muted">
            No lessons match the current filters.
          </p>
        ) : (
          grouped.map(({ lesson, showDate }) => {
            const status = mapStatus(lesson.status);
            const journalUrl = journalByGroup[lesson.group_name] ?? null;

            return (
              <div key={lesson.id}>
                {showDate && (
                  <div className="px-5 sm:px-6 py-2 bg-surface-container-low border-b border-border-light flex items-center justify-between">
                    <span className="font-mono-tabular text-[12px] font-medium text-text-muted">
                      {formatDisplayDate(lesson.date)}
                    </span>
                  </div>
                )}

                <article className="px-5 sm:px-6 py-4 hover:bg-surface-container-low/70 transition-colors flex flex-col md:flex-row md:items-center gap-4 md:gap-6">
                  {/* Duration column */}
                  <div className="md:w-24 shrink-0 flex md:block items-baseline gap-2">
                    <span className="font-mono-tabular text-[18px] font-medium text-text-primary">
                      {lesson.hours}h
                    </span>
                    <span className="font-mono-tabular text-[12px] text-text-muted md:block">
                      {lesson.hours * 60} min
                    </span>
                  </div>

                  {/* Main title & metadata */}
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h3 className="text-[17px] sm:text-[18px] font-medium text-text-primary leading-snug">
                        {lesson.title}
                      </h3>
                      <StatusBadge status={status} />
                    </div>

                    <div className="flex items-center gap-3 sm:gap-5 text-text-secondary text-[13px] flex-wrap">
                      <span className="inline-flex items-center gap-1.5 font-medium text-text-primary">
                        <Users size={14} className="text-text-muted" />
                        {lesson.group_name}
                      </span>
                      <span className="px-2 py-0.5 bg-surface-container text-text-secondary rounded-md text-[12px] font-medium">
                        {lesson.type}
                      </span>
                      {lesson.has_homework && (
                        <span className="inline-flex items-center gap-1 text-[12px] font-medium text-warning">
                          <ClipboardList size={13} /> Homework
                        </span>
                      )}
                      {lesson.has_feedback && (
                        <span className="inline-flex items-center gap-1 text-[12px] font-medium text-success">
                          <Check size={13} /> Feedback
                        </span>
                      )}
                    </div>

                    {lesson.comment && (
                      <p className="text-[13px] text-text-muted">{lesson.comment}</p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    <LessonAction
                      status={status}
                      youtubeUrl={lesson.youtube_url}
                      onPrepareContent={() => onPrepareContent(lesson)}
                    />
                    {!lesson.has_feedback && journalUrl && (
                      <a
                        href={journalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Open journal"
                        className="w-9 h-9 inline-flex items-center justify-center border border-border-light rounded-lg text-success hover:bg-success-light transition-colors"
                      >
                        <FileSpreadsheet size={15} />
                      </a>
                    )}
                    {!lesson.has_homework && (
                      <span
                        title="Homework not assigned yet"
                        className="w-9 h-9 inline-flex items-center justify-center border border-border-light rounded-lg text-warning"
                      >
                        <ClipboardList size={15} />
                      </span>
                    )}
                    <button
                      onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        onMenuOpen(
                          lesson.id,
                          rect.bottom + 4,
                          window.innerWidth - rect.right,
                        );
                      }}
                      aria-label={`Actions for ${lesson.title}`}
                      className={`w-9 h-9 inline-flex items-center justify-center border border-border-light rounded-lg hover:bg-surface-container transition-colors cursor-pointer ${
                        openMenuId === lesson.id
                          ? "bg-surface-container border-primary text-primary"
                          : "text-text-secondary"
                      }`}
                    >
                      <MoreVertical size={15} />
                    </button>
                  </div>
                </article>
              </div>
            );
          })
        )}
      </div>

      {hasMore && (
        <div className="flex justify-center">
          <button
            onClick={onLoadMore}
            className="h-10 px-6 border border-border-light bg-white dark:bg-surface-gray-dark text-text-primary rounded-lg font-medium hover:bg-surface-container transition-colors text-[14px] cursor-pointer"
          >
            Load more ({totalCount - visibleCount} remaining)
          </button>
        </div>
      )}
    </div>
  );
}
