"use client";

import { useState, useEffect } from "react";
import { X, ChevronLeft, Loader2, AlertTriangle, CheckCircle2 } from "lucide-react";
import type {
  Homework,
  Lesson,
  Group,
  Student,
  StudentHomeworkRecord,
} from "@/lib/types";

type GitHubFile = { name: string; content: string; sha: string };

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function formatDate(value: string): string {
  const d = new Date(value);
  return `${String(d.getDate()).padStart(2, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${d.getFullYear()}`;
}

function fileTabLabel(name: string): string {
  const base = name.replace(/\.md$/, "").toLowerCase();
  if (base === "what-to-read") return "What to Read";
  if (base === "what-to-write") return "What to Write";
  return base.replace(/-/g, " ");
}

function extractTopic(title: string): string | null {
  const paren = title.match(/\(([^)]+)\)/);
  if (paren) return paren[1].trim();
  const dash = title.match(/[-–]\s*(.+)$/);
  if (dash) return dash[1].trim();
  return null;
}

function parseInline(text: string): React.ReactNode {
  const parts = text.split(
    /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g,
  );
  return parts.map((part, i) => {
    if (part.startsWith("`") && part.endsWith("`"))
      return (
        <code
          key={i}
          className="bg-surface-container text-primary px-1.5 py-0.5 rounded text-[12px] font-mono"
        >
          {part.slice(1, -1)}
        </code>
      );
    if (part.startsWith("**") && part.endsWith("**"))
      return (
        <strong key={i} className="font-semibold text-text-primary">
          {part.slice(2, -2)}
        </strong>
      );
    if (part.startsWith("*") && part.endsWith("*"))
      return <em key={i}>{part.slice(1, -1)}</em>;
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link)
      return (
        <a
          key={i}
          href={link[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary underline underline-offset-2 hover:opacity-75 transition-opacity"
        >
          {link[1]}
        </a>
      );
    return <span key={i}>{part}</span>;
  });
}

function MarkdownContent({ text }: { text: string }) {
  let inCodeBlock = false;
  const codeLines: string[] = [];
  const nodes: React.ReactNode[] = [];

  for (const [i, line] of text.split("\n").entries()) {
    const t = line.trim();

    if (t.startsWith("```")) {
      if (inCodeBlock) {
        nodes.push(
          <pre
            key={`code-${i}`}
            className="bg-surface-container border border-border-light rounded-lg p-3 text-[12px] font-mono overflow-x-auto my-2 whitespace-pre-wrap text-text-primary"
          >
            {codeLines.join("\n")}
          </pre>,
        );
        codeLines.length = 0;
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
      }
      continue;
    }
    if (inCodeBlock) {
      codeLines.push(line);
      continue;
    }

    if (!t) {
      nodes.push(<div key={i} className="h-1" />);
    } else if (t.startsWith("### ")) {
      nodes.push(
        <h3 key={i} className="text-[15px] font-semibold text-text-primary mt-4 mb-1">
          {t.slice(4)}
        </h3>,
      );
    } else if (t.startsWith("## ")) {
      nodes.push(
        <h2 key={i} className="text-[16px] font-semibold text-text-primary mt-5 mb-1.5">
          {t.slice(3)}
        </h2>,
      );
    } else if (t.startsWith("# ")) {
      nodes.push(
        <h1 key={i} className="text-[18px] font-semibold text-text-primary mt-5 mb-2">
          {t.slice(2)}
        </h1>,
      );
    } else if (/^[-*] /.test(t)) {
      nodes.push(
        <div key={i} className="flex gap-2 pl-2 text-[14px] text-text-secondary">
          <span className="text-text-muted shrink-0 mt-0.5">•</span>
          <span>{parseInline(t.slice(2))}</span>
        </div>,
      );
    } else if (/^\d+\. /.test(t)) {
      const m = t.match(/^(\d+)\. (.*)/);
      if (m)
        nodes.push(
          <div key={i} className="flex gap-2 pl-2 text-[14px] text-text-secondary">
            <span className="font-mono-tabular text-text-muted shrink-0 min-w-6">
              {m[1]}.
            </span>
            <span>{parseInline(m[2])}</span>
          </div>,
        );
    } else {
      nodes.push(
        <p key={i} className="text-[14px] leading-relaxed text-text-secondary">
          {parseInline(t)}
        </p>,
      );
    }
  }

  return <div className="space-y-1">{nodes}</div>;
}

function HomeworkDetailView({
  homework,
  shareToken,
  onBack,
}: {
  homework: Homework;
  shareToken?: string;
  onBack: () => void;
}) {
  const [fetchStatus, setFetchStatus] = useState<
    "loading" | "loaded" | "error"
  >("loading");
  const [files, setFiles] = useState<GitHubFile[]>([]);
  const [activeFile, setActiveFile] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    async function load() {
      setFetchStatus("loading");
      setFiles([]);
      setActiveFile("");
      setErrorMsg("");

      const base = shareToken
        ? `/api/view/${encodeURIComponent(shareToken)}/homework`
        : "/api/homework/github-content";
      const res = await fetch(
        `${base}?title=${slugify(homework.title)}&type=${slugify(homework.type)}`,
      );
      const data = (await res.json()) as
        | { files: GitHubFile[]; folderPath: string }
        | { error: string };
      if (!res.ok || "error" in data) {
        setErrorMsg("error" in data ? data.error : "Failed to load content");
        setFetchStatus("error");
        return;
      }
      const filtered = data.files.filter(
        (f) => !f.name.toLowerCase().replace(/\.md$/, "").includes("youtube"),
      );
      setFiles(filtered);
      setActiveFile(filtered[0]?.name ?? "");
      setFetchStatus("loaded");
    }
    load().catch(() => {
      setErrorMsg("Network error");
      setFetchStatus("error");
    });
  }, [homework.id, homework.group_name, homework.title, homework.type, shareToken]);

  const activeContent = files.find((f) => f.name === activeFile)?.content ?? "";

  return (
    <>
      <div className="flex items-center gap-3 px-6 pt-5 pb-4 border-b border-border-light shrink-0">
        <button
          onClick={onBack}
          aria-label="Back"
          className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-container transition-colors cursor-pointer"
        >
          <ChevronLeft size={18} />
        </button>
        <div className="flex-1 min-w-0">
          <h3 className="text-text-primary text-[16px] font-semibold truncate">
            {homework.title}
          </h3>
          <p className="font-mono-tabular text-text-muted text-[12px] mt-0.5">
            {new Date(homework.date).toLocaleDateString()} · {homework.type}
          </p>
        </div>
      </div>

      {fetchStatus === "loaded" && files.length > 0 && (
        <div className="flex border-b border-border-light px-3 shrink-0 bg-surface-container-low">
          {files.map((f) => (
            <button
              key={f.name}
              onClick={() => setActiveFile(f.name)}
              className={`px-4 py-2.5 text-[14px] font-medium border-b-2 transition-colors cursor-pointer ${
                activeFile === f.name
                  ? "border-primary text-primary"
                  : "border-transparent text-text-muted hover:text-text-primary"
              }`}
            >
              {fileTabLabel(f.name)}
            </button>
          ))}
        </div>
      )}

      <div className="flex-1 overflow-y-auto min-h-0 px-6 py-4">
        {fetchStatus === "loading" && (
          <div className="flex items-center justify-center h-32 gap-2 text-text-muted">
            <Loader2 size={18} className="animate-spin" />
            <span className="text-[14px]">Loading from GitHub…</span>
          </div>
        )}
        {fetchStatus === "error" && (
          <div className="flex flex-col items-center py-10 gap-3 text-center">
            <AlertTriangle size={24} className="text-warning" />
            <p className="text-[14px] font-semibold text-text-primary">
              Content not found
            </p>
            <p className="text-[12px] text-text-muted max-w-xs">{errorMsg}</p>
          </div>
        )}
        {fetchStatus === "loaded" &&
          (activeContent ? (
            <MarkdownContent text={activeContent} />
          ) : (
            <p className="text-text-muted text-[14px] italic">
              This file is empty.
            </p>
          ))}
      </div>
    </>
  );
}

interface StudentDataPopupProps {
  onClose: () => void;
  type: "homework" | "lessons" | "group" | "students" | "report";
  shareToken?: string;
  data: {
    student: Student;
    group: Group | null;
    lessons: Lesson[];
    homework: Homework[];
    studentHomeworkRecords: StudentHomeworkRecord[];
  };
}

export default function StudentDataPopup({
  onClose,
  type,
  shareToken,
  data,
}: StudentDataPopupProps) {
  const [selectedHomework, setSelectedHomework] = useState<Homework | null>(
    null,
  );

  const getHomeworkStatus = (homeworkId: string | null) => {
    if (!homeworkId) return false;
    return (
      data.studentHomeworkRecords.find((rec) => rec.homework_id === homeworkId)
        ?.completed ?? false
    );
  };

  const isDrillDown = selectedHomework !== null;
  const maxW = isDrillDown
    ? "max-w-2xl"
    : type === "homework" || type === "report" || type === "lessons"
      ? "max-w-lg"
      : "max-w-sm";

  let content: React.ReactNode = null;
  let title = "";

  if (type === "homework") {
    title = `Homework (${data.homework.length})`;
    content =
      data.homework.length > 0 ? (
        <div className="divide-y divide-border-light border border-border-light rounded-xl overflow-hidden bg-white dark:bg-surface-gray-dark">
          {[...data.homework]
            .sort(
              (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
            )
            .map((hw) => {
              const isCompleted = getHomeworkStatus(hw.id);
              return (
                <button
                  key={hw.id}
                  onClick={() => setSelectedHomework(hw)}
                  className="w-full text-left p-3.5 hover:bg-surface-container-low transition-colors group cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h4 className="text-text-primary font-medium text-[15px]">
                      {hw.title}
                    </h4>
                    <span
                      className={`text-[12px] font-medium px-2.5 py-0.5 rounded-full shrink-0 ${
                        isCompleted
                          ? "bg-success-light text-success"
                          : "bg-error-light text-error"
                      }`}
                    >
                      {isCompleted ? "Done" : "Missing"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="font-mono-tabular text-text-muted text-[13px]">
                      {new Date(hw.date).toLocaleDateString()} · {hw.type}
                    </p>
                    <span className="text-primary text-[13px] font-medium opacity-0 group-hover:opacity-100 transition-opacity shrink-0 ml-2">
                      View →
                    </span>
                  </div>
                </button>
              );
            })}
        </div>
      ) : (
        <p className="text-text-muted text-[14px]">No homework assigned</p>
      );
  } else if (type === "lessons") {
    title = `Lessons (${data.lessons.length})`;
    content =
      data.lessons.length > 0 ? (
        <div className="divide-y divide-border-light border border-border-light rounded-xl overflow-hidden bg-white dark:bg-surface-gray-dark">
          {[...data.lessons]
            .sort(
              (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
            )
            .map((lesson) => (
              <div key={lesson.id} className="p-3.5">
                <h4 className="text-text-primary font-medium text-[15px] mb-1">
                  {lesson.title}
                </h4>
                <p className="font-mono-tabular text-text-muted text-[13px]">
                  {new Date(lesson.date).toLocaleDateString()} · {lesson.hours}h
                  · {lesson.type}
                </p>
                <div className="flex items-center justify-between mt-1.5">
                  <span className="text-[12px] font-medium px-2 py-0.5 rounded-md bg-surface-container text-text-secondary">
                    {lesson.status}
                  </span>
                  {lesson.youtube_url && (
                    <a
                      href={lesson.youtube_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      aria-label={`Watch ${lesson.title} on YouTube`}
                      className="text-error hover:opacity-80 transition-opacity"
                    >
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                      >
                        <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.8 15.5V8.5l6.3 3.5-6.3 3.5z" />
                      </svg>
                    </a>
                  )}
                </div>
              </div>
            ))}
        </div>
      ) : (
        <p className="text-text-muted text-[14px]">No lessons yet</p>
      );
  } else if (type === "group") {
    title = "Cohort details";
    content = data.group ? (
      <dl className="divide-y divide-border-light border border-border-light rounded-xl bg-white dark:bg-surface-gray-dark overflow-hidden">
        <div className="px-4 py-3">
          <dt className="text-text-muted text-[12px]">Cohort name</dt>
          <dd className="text-text-primary font-semibold text-[15px] mt-0.5">
            {data.group.name}
          </dd>
        </div>
        <div className="px-4 py-3">
          <dt className="text-text-muted text-[12px]">Track</dt>
          <dd className="text-text-primary text-[14px] mt-0.5">{data.group.type}</dd>
        </div>
        <div className="px-4 py-3">
          <dt className="text-text-muted text-[12px]">Status</dt>
          <dd className="text-text-primary text-[14px] capitalize mt-0.5">
            {data.group.status}
          </dd>
        </div>
        {data.group.schedule_time && (
          <div className="px-4 py-3">
            <dt className="text-text-muted text-[12px]">Schedule</dt>
            <dd className="text-text-primary text-[14px] mt-0.5">
              {data.group.schedule_time}
            </dd>
          </div>
        )}
      </dl>
    ) : (
      <p className="text-text-muted text-[14px]">No cohort information</p>
    );
  } else if (type === "students") {
    title = "Student profile";
    content = (
      <dl className="divide-y divide-border-light border border-border-light rounded-xl bg-white dark:bg-surface-gray-dark overflow-hidden">
        <div className="px-4 py-3">
          <dt className="text-text-muted text-[12px]">Name</dt>
          <dd className="text-text-primary font-semibold text-[15px] mt-0.5">
            {data.student.name}
          </dd>
        </div>
        <div className="px-4 py-3">
          <dt className="text-text-muted text-[12px]">Track</dt>
          <dd className="text-text-primary text-[14px] mt-0.5">{data.student.type}</dd>
        </div>
        <div className="px-4 py-3">
          <dt className="text-text-muted text-[12px]">Status</dt>
          <dd className="text-text-primary text-[14px] capitalize mt-0.5">
            {data.student.status}
          </dd>
        </div>
        <div className="px-4 py-3">
          <dt className="text-text-muted text-[12px]">Group</dt>
          <dd className="text-text-primary text-[14px] mt-0.5">
            {data.student.group_name}
          </dd>
        </div>
        <div className="px-4 py-3">
          <dt className="text-text-muted text-[12px]">Started</dt>
          <dd className="font-mono-tabular text-text-primary text-[14px] mt-0.5">
            {formatDate(data.student.started)}
          </dd>
        </div>
      </dl>
    );
  } else if (type === "report") {
    title = "Learning report";

    const failedRecords = data.studentHomeworkRecords.filter(
      (r) => !r.completed,
    );
    const completedRecords = data.studentHomeworkRecords.filter(
      (r) => r.completed,
    );
    const failedHomework = failedRecords
      .map((r) => data.homework.find((hw) => hw.id === r.homework_id))
      .filter((hw): hw is Homework => hw !== undefined);
    const topics = [
      ...new Set(
        failedHomework
          .map((hw) => extractTopic(hw.title))
          .filter((t): t is string => t !== null),
      ),
    ];

    content = (
      <div className="space-y-5">
        <div className="grid grid-cols-3 border border-border-light rounded-xl bg-white dark:bg-surface-gray-dark divide-x divide-border-light overflow-hidden">
          <div className="p-3.5 text-center">
            <p className="font-mono-tabular text-[24px] font-semibold text-success">
              {completedRecords.length}
            </p>
            <p className="text-text-muted text-[12px] mt-0.5">Done</p>
          </div>
          <div className="p-3.5 text-center">
            <p className="font-mono-tabular text-[24px] font-semibold text-error">
              {failedRecords.length}
            </p>
            <p className="text-text-muted text-[12px] mt-0.5">Missing</p>
          </div>
          <div className="p-3.5 text-center">
            <p className="font-mono-tabular text-[24px] font-semibold text-text-primary">
              {data.lessons.length}
            </p>
            <p className="text-text-muted text-[12px] mt-0.5">Lessons</p>
          </div>
        </div>

        {failedHomework.length > 0 ? (
          <>
            <div>
              <p className="text-text-muted text-[13px] font-medium mb-2">
                Homework to complete
              </p>
              <div className="divide-y divide-border-light border border-border-light rounded-xl bg-white dark:bg-surface-gray-dark overflow-hidden">
                {failedHomework.map((hw) => (
                  <button
                    key={hw.id}
                    onClick={() => setSelectedHomework(hw)}
                    className="w-full text-left p-3.5 hover:bg-surface-container-low transition-colors group cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-text-primary text-[14px] font-medium">
                        {hw.title}
                      </p>
                      <span className="text-primary text-[12px] font-medium opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                        View →
                      </span>
                    </div>
                    <p className="font-mono-tabular text-text-muted text-[12px] mt-0.5">
                      {new Date(hw.date).toLocaleDateString()} · {hw.type}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {topics.length > 0 && (
              <div>
                <p className="text-text-muted text-[13px] font-medium mb-2">
                  Focus topics
                </p>
                <div className="flex flex-wrap gap-2">
                  {topics.map((topic) => (
                    <span
                      key={topic}
                      className="px-3 py-1 bg-primary-container text-primary rounded-full text-[12px] font-medium border border-primary/20"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-8 flex flex-col items-center">
            <CheckCircle2 size={32} className="text-success mb-2.5" />
            <p className="text-text-primary text-[17px] font-semibold">
              All caught up
            </p>
            <p className="text-text-muted text-[14px] mt-1">
              All assigned homework is completed.
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center modal-overlay p-4"
      onClick={onClose}
    >
      <div
        className={`modal-panel rounded-2xl w-full ${maxW} flex flex-col max-h-[82vh] overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        {isDrillDown ? (
          <HomeworkDetailView
            homework={selectedHomework!}
            shareToken={shareToken}
            onBack={() => setSelectedHomework(null)}
          />
        ) : (
          <>
            <div className="flex items-center justify-between px-6 py-4 border-b border-border-light shrink-0">
              <h3 className="text-text-primary text-[17px] font-semibold">
                {title}
              </h3>
              <button
                onClick={onClose}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-container transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto min-h-0 px-6 py-4">
              {content}
            </div>
          </>
        )}

        <div className="flex gap-3 px-6 py-4 shrink-0 border-t border-border-light">
          <button
            onClick={isDrillDown ? () => setSelectedHomework(null) : onClose}
            className="flex-1 h-10 px-4 bg-primary text-white rounded-lg hover:bg-primary-hover transition-colors text-[14px] font-medium cursor-pointer"
          >
            {isDrillDown ? "← Back" : "Close"}
          </button>
        </div>
      </div>
    </div>
  );
}
