"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Calendar,
  ClipboardList,
  GraduationCap,
  Link2,
  Search,
  UserSearch,
  Users,
} from "lucide-react";
import TopBar from "@/components/layout/TopBar";
import StudentSelectorModal from "@/components/dashboard/StudentSelectorModal";
import GenerateLinkModal from "@/components/dashboard/GenerateLinkModal";
import StudentDataPopup from "@/components/dashboard/StudentDataPopup";
import type {
  Student,
  StudentBundle,
  Group,
  Lesson,
  Homework,
  StudentHomeworkRecord,
} from "@/lib/types";

interface DashboardClientProps {
  students: Student[];
  groups?: Group[];
  lessons?: Lesson[];
  homework?: Homework[];
  totalLessons?: number;
  totalHomework?: number;
  recentLessons?: Lesson[];
}

export default function DashboardClient({
  students,
  groups = [],
  lessons = [],
  homework = [],
  totalLessons = lessons.length,
  totalHomework = homework.length,
  recentLessons = lessons.slice(0, 6),
}: DashboardClientProps) {
  const [showSelectorModal, setShowSelectorModal] = useState(false);
  const [showGenerateLinkModal, setShowGenerateLinkModal] = useState(false);
  const [showDataPopup, setShowDataPopup] = useState(false);
  const [dataPopupType, setDataPopupType] = useState<
    "homework" | "lessons" | "group" | "students" | "report"
  >("homework");
  const [rosterQuery, setRosterQuery] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [selectedStudent, setSelectedStudent] = useState<Student | null>(
    () =>
      students.find((s) => s.status.toLowerCase() === "in progress") ??
      students[0] ??
      null,
  );
  const [selectedStudentData, setSelectedStudentData] =
    useState<StudentBundle | null>(null);
  const [loadingData, setLoadingData] = useState(false);

  useEffect(() => {
    if (!selectedStudent) return;
    const student = selectedStudent;
    const controller = new AbortController();

    async function fetchStudentData() {
      setLoadingData(true);
      setFetchError(null);
      try {
        const res = await fetch(`/api/students/${student.id}/homework`, {
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const raw = (await res.json()) as unknown;
        if (controller.signal.aborted) return;

        const records = Array.isArray(raw) ? (raw as StudentHomeworkRecord[]) : [];
        const group = groups.find((g) => g.name === student.group_name) ?? null;
        const studentLessons = lessons.filter(
          (l) => l.group_name === student.group_name,
        );
        const studentRecords = records.filter(
          (r) => r.student_id === student.id,
        );
        const studentHomework = homework.filter((hw) =>
          studentRecords.some((r) => r.homework_id === hw.id),
        );

        setSelectedStudentData({
          student,
          group,
          lessons: studentLessons,
          homework: studentHomework,
          studentHomeworkRecords: studentRecords,
        });
      } catch (error) {
        if (controller.signal.aborted) return;
        const message =
          error instanceof Error ? error.message : "Could not load student records";
        setFetchError(message);
      } finally {
        if (!controller.signal.aborted) setLoadingData(false);
      }
    }

    fetchStudentData();
    return () => {
      controller.abort();
    };
  }, [selectedStudent, groups, lessons, homework, retryCount]);

  const handleSelectStudent = (student: Student) => {
    setSelectedStudent(student);
    setShowSelectorModal(false);
  };

  const handleShowDataPopup = (
    type: "homework" | "lessons" | "group" | "students" | "report",
  ) => {
    setDataPopupType(type);
    setShowDataPopup(true);
  };

  const activeGroupsCount = groups.filter(
    (g) => g.status.toLowerCase() !== "finished",
  ).length;
  const activeStudentsCount = students.filter(
    (s) => s.status.toLowerCase() === "in progress",
  ).length;

  const filteredRoster = useMemo(() => {
    const q = rosterQuery.trim().toLowerCase();
    const list = q
      ? students.filter(
          (s) =>
            s.name.toLowerCase().includes(q) ||
            s.group_name.toLowerCase().includes(q) ||
            s.type.toLowerCase().includes(q),
        )
      : students;
    return list.slice(0, 10);
  }, [rosterQuery, students]);

  const completedHwCount = (
    selectedStudentData?.studentHomeworkRecords ?? []
  ).filter((r) => r.completed).length;
  const totalStudentHwCount =
    selectedStudentData?.studentHomeworkRecords.length ?? 0;
  const hwPct =
    totalStudentHwCount > 0
      ? Math.round((completedHwCount / totalStudentHwCount) * 100)
      : 0;

  const inspectorRows = [
    {
      label: "Homework submissions",
      meta:
        totalStudentHwCount > 0
          ? `${completedHwCount} of ${totalStudentHwCount} completed (${hwPct}%)`
          : "View assigned homework",
      count: selectedStudentData?.homework.length ?? 0,
      Icon: ClipboardList,
      onClick: () => handleShowDataPopup("homework"),
    },
    {
      label: "Cohort details",
      meta: selectedStudentData?.group?.schedule_time ?? selectedStudent?.group_name ?? "—",
      count: selectedStudentData?.group ? 1 : 0,
      Icon: Users,
      onClick: () => handleShowDataPopup("group"),
    },
    {
      label: "Recorded lessons",
      meta: "All cohort sessions & YouTube links",
      count: selectedStudentData?.lessons.length ?? 0,
      Icon: Calendar,
      onClick: () => handleShowDataPopup("lessons"),
    },
    {
      label: "Student profile",
      meta: selectedStudent?.github_username
        ? `github.com/${selectedStudent.github_username}`
        : selectedStudent?.telegram ?? "Contact & enrollment details",
      count: 1,
      Icon: GraduationCap,
      onClick: () => handleShowDataPopup("students"),
    },
  ];

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      <TopBar />

      <div className="max-w-[1360px] w-full mx-auto px-4 sm:px-8 lg:px-10 py-8 sm:py-12 space-y-10 taste-enter">
        {/* Editorial Masthead */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-border-light">
          <div className="space-y-2 max-w-2xl">
            <p className="font-mono-tabular text-[13px] text-text-muted">
              Studento Education · Instructor workspace
            </p>
            <h1 className="text-[36px] sm:text-[44px] leading-[1.08] font-medium text-text-primary">
              Course operations
            </h1>
            <p className="text-[16px] text-text-secondary">
              Inspect cohort rosters, review student homework completion, and issue expiring progress links.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setShowSelectorModal(true)}
              className="h-11 px-5 rounded-lg border border-border-light bg-white dark:bg-surface-gray-dark text-text-primary text-[14px] font-medium hover:bg-surface-container transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <UserSearch size={16} />
              <span>Browse all students</span>
            </button>
            {selectedStudent && (
              <button
                onClick={() => setShowGenerateLinkModal(true)}
                className="h-11 px-5 rounded-lg bg-primary text-white text-[14px] font-medium hover:bg-primary-hover active:scale-[0.99] transition-all inline-flex items-center gap-2 cursor-pointer"
              >
                <Link2 size={16} />
                <span>Generate share link</span>
              </button>
            )}
          </div>
        </section>

        {/* 4-column DM Mono KPI strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 border border-border-light rounded-xl bg-white dark:bg-surface-gray-dark divide-y lg:divide-y-0 lg:divide-x divide-border-light overflow-hidden">
          <Link
            href="/groups"
            className="p-5 sm:p-6 hover:bg-surface-container-low transition-colors group"
          >
            <div className="flex items-center justify-between text-[13px] text-text-muted">
              <span>Cohorts</span>
              <ArrowUpRight size={15} className="opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <p className="font-mono-tabular text-[32px] font-medium text-text-primary mt-2 leading-none">
              {groups.length}
            </p>
            <p className="text-[13px] text-text-secondary mt-2">
              {activeGroupsCount} active now
            </p>
          </Link>

          <Link
            href="/students"
            className="p-5 sm:p-6 hover:bg-surface-container-low transition-colors group"
          >
            <div className="flex items-center justify-between text-[13px] text-text-muted">
              <span>Students</span>
              <ArrowUpRight size={15} className="opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <p className="font-mono-tabular text-[32px] font-medium text-text-primary mt-2 leading-none">
              {students.length}
            </p>
            <p className="text-[13px] text-text-secondary mt-2">
              {activeStudentsCount} in progress
            </p>
          </Link>

          <Link
            href="/lessons"
            className="p-5 sm:p-6 hover:bg-surface-container-low transition-colors group"
          >
            <div className="flex items-center justify-between text-[13px] text-text-muted">
              <span>Lessons logged</span>
              <ArrowUpRight size={15} className="opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <p className="font-mono-tabular text-[32px] font-medium text-text-primary mt-2 leading-none">
              {totalLessons}
            </p>
            <p className="text-[13px] text-text-secondary mt-2">
              Front-End · React · Workshop
            </p>
          </Link>

          <Link
            href="/homework"
            className="p-5 sm:p-6 hover:bg-surface-container-low transition-colors group"
          >
            <div className="flex items-center justify-between text-[13px] text-text-muted">
              <span>Homework briefs</span>
              <ArrowUpRight size={15} className="opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <p className="font-mono-tabular text-[32px] font-medium text-text-primary mt-2 leading-none">
              {totalHomework}
            </p>
            <p className="text-[13px] text-text-secondary mt-2">
              Synced with Obsidian vault
            </p>
          </Link>
        </section>

        {/* Main 2-Column Studio Split */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Quick Student Roster */}
          <div className="lg:col-span-5 bg-white dark:bg-surface-gray-dark border border-border-light rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-border-light flex items-center justify-between gap-3">
              <h2 className="text-[16px] font-semibold text-text-primary">
                Student roster
              </h2>
              <span className="font-mono-tabular text-[12px] text-text-muted">
                {students.length} total
              </span>
            </div>

            <div className="px-4 py-3 border-b border-border-light bg-surface-container-low">
              <div className="flex items-center gap-2.5 px-3 h-9 rounded-lg bg-surface border border-border-light">
                <Search size={14} className="text-text-muted shrink-0" />
                <input
                  type="text"
                  value={rosterQuery}
                  onChange={(e) => setRosterQuery(e.target.value)}
                  placeholder="Filter by student, cohort, or track…"
                  className="w-full bg-transparent text-[14px] text-text-primary placeholder:text-text-muted outline-none"
                />
              </div>
            </div>

            <ul className="divide-y divide-border-light">
              {filteredRoster.length === 0 ? (
                <li className="px-5 py-8 text-center text-[14px] text-text-muted">
                  No matching students
                </li>
              ) : (
                filteredRoster.map((s) => {
                  const isSelected = selectedStudent?.id === s.id;
                  return (
                    <li key={s.id}>
                      <button
                        onClick={() => handleSelectStudent(s)}
                        className={[
                          "w-full px-5 py-3.5 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer",
                          isSelected
                            ? "bg-primary-container"
                            : "hover:bg-surface-container-low",
                        ].join(" ")}
                      >
                        <div className="min-w-0">
                          <p
                            className={[
                              "text-[14px] font-medium truncate",
                              isSelected ? "text-primary" : "text-text-primary",
                            ].join(" ")}
                          >
                            {s.name}
                          </p>
                          <p className="text-[12px] font-mono-tabular text-text-muted truncate mt-0.5">
                            {s.group_name} · {s.type}
                          </p>
                        </div>
                        <span
                          className={[
                            "shrink-0 text-[12px] px-2.5 py-0.5 rounded-full font-medium",
                            s.status.toLowerCase() === "in progress"
                              ? "bg-success-light text-success"
                              : "bg-surface-container text-text-secondary",
                          ].join(" ")}
                        >
                          {s.status}
                        </span>
                      </button>
                    </li>
                  );
                })
              )}
            </ul>

            <div className="px-5 py-3 border-t border-border-light bg-surface-container-low flex items-center justify-between">
              <button
                onClick={() => setShowSelectorModal(true)}
                className="text-[13px] font-medium text-primary hover:underline cursor-pointer"
              >
                Open full selector ({students.length})
              </button>
              <Link
                href="/students"
                className="text-[13px] font-medium text-text-secondary hover:text-text-primary"
              >
                All students →
              </Link>
            </div>
          </div>

          {/* Right: Selected Student Inspector + Recent Sessions */}
          <div className="lg:col-span-7 space-y-8">
            <div className="bg-white dark:bg-surface-gray-dark border border-border-light rounded-xl overflow-hidden">
              {selectedStudent ? (
                <>
                  <div className="px-6 py-5 border-b border-border-light flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <h2 className="text-[22px] font-medium text-text-primary">
                          {selectedStudent.name}
                        </h2>
                        <span
                          className={[
                            "text-[12px] px-2.5 py-0.5 rounded-full font-medium",
                            selectedStudent.status.toLowerCase() === "in progress"
                              ? "bg-success-light text-success"
                              : "bg-surface-container text-text-secondary",
                          ].join(" ")}
                        >
                          {selectedStudent.status}
                        </span>
                      </div>
                      <p className="font-mono-tabular text-[13px] text-text-muted mt-1">
                        {selectedStudent.group_name} · {selectedStudent.type} · started{" "}
                        {selectedStudent.started}
                      </p>
                    </div>
                    <button
                      onClick={() =>
                        selectedStudentData && handleShowDataPopup("report")
                      }
                      disabled={loadingData || !selectedStudentData}
                      className="h-9 px-3.5 rounded-lg border border-border-light text-[13px] font-medium text-text-primary hover:bg-surface-container disabled:opacity-50 transition-colors cursor-pointer shrink-0"
                    >
                      {loadingData ? "Loading…" : "Progress report"}
                    </button>
                  </div>

                  {fetchError && (
                    <div className="px-6 py-3 bg-error-light border-b border-error/20 flex items-center justify-between gap-3 text-[13px] text-error">
                      <span>Could not load homework records ({fetchError}).</span>
                      <button
                        onClick={() => setRetryCount((c) => c + 1)}
                        className="px-2.5 py-1 rounded-md bg-white dark:bg-surface-gray-dark border border-error/30 text-error font-medium hover:opacity-80 cursor-pointer shrink-0"
                      >
                        Retry
                      </button>
                    </div>
                  )}

                  {/* Clean horizontal .rows inspector */}
                  <div className="divide-y divide-border-light">
                    {inspectorRows.map(({ label, meta, count, Icon, onClick }) => (
                      <button
                        key={label}
                        onClick={onClick}
                        disabled={loadingData}
                        className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-surface-container-low transition-colors group cursor-pointer disabled:opacity-60"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center text-text-primary shrink-0">
                            <Icon size={17} strokeWidth={1.75} />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[15px] font-medium text-text-primary">
                              {label}
                            </p>
                            <p className="text-[13px] text-text-muted truncate">
                              {meta}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="font-mono-tabular text-[15px] font-medium text-text-primary">
                            {loadingData ? "…" : count}
                          </span>
                          <ArrowUpRight
                            size={16}
                            className="text-text-muted group-hover:text-primary transition-colors"
                          />
                        </div>
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <div className="p-8 text-center">
                  <p className="text-[15px] text-text-secondary mb-4">
                    Select a student to inspect their homework and cohort progress.
                  </p>
                  <button
                    onClick={() => setShowSelectorModal(true)}
                    className="h-10 px-4 bg-primary text-white rounded-lg text-[14px] font-medium hover:bg-primary-hover cursor-pointer"
                  >
                    Select student
                  </button>
                </div>
              )}
            </div>

            {/* Recent Lessons 1px-ruled list */}
            {recentLessons.length > 0 && (
              <div className="bg-white dark:bg-surface-gray-dark border border-border-light rounded-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-border-light flex items-center justify-between">
                  <h3 className="text-[16px] font-semibold text-text-primary">
                    Recent lessons
                  </h3>
                  <Link
                    href="/lessons"
                    className="text-[13px] font-medium text-primary hover:underline"
                  >
                    All lessons →
                  </Link>
                </div>
                <ul className="divide-y divide-border-light">
                  {recentLessons.map((lesson) => (
                    <li
                      key={lesson.id}
                      className="px-6 py-3.5 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <p className="text-[14px] font-medium text-text-primary truncate">
                          {lesson.title}
                        </p>
                        <p className="text-[12px] font-mono-tabular text-text-muted mt-0.5">
                          {lesson.group_name} · {lesson.type}
                        </p>
                      </div>
                      <span className="font-mono-tabular text-[13px] text-text-secondary shrink-0">
                        {lesson.date}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Modals */}
      {showSelectorModal && (
        <StudentSelectorModal
          students={students}
          onSelect={handleSelectStudent}
          onClose={() => setShowSelectorModal(false)}
        />
      )}

      {showGenerateLinkModal && selectedStudent && (
        <GenerateLinkModal
          student={selectedStudent}
          onClose={() => setShowGenerateLinkModal(false)}
        />
      )}

      {showDataPopup && selectedStudentData && (
        <StudentDataPopup
          type={dataPopupType}
          data={selectedStudentData}
          onClose={() => setShowDataPopup(false)}
        />
      )}
    </div>
  );
}
