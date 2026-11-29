"use client";

import { useState, useEffect } from "react";
import {
  ClipboardList,
  Users,
  Calendar,
  GraduationCap,
  Link2,
  UserSearch,
  X,
} from "lucide-react";
import TopBar from "@/components/layout/TopBar";
import BrandMark from "@/components/ui/BrandMark";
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
}

export default function DashboardClient({ students }: DashboardClientProps) {
  const [showSelectorModal, setShowSelectorModal] = useState(false);
  const [showGenerateLinkModal, setShowGenerateLinkModal] = useState(false);
  const [showDataPopup, setShowDataPopup] = useState(false);
  const [dataPopupType, setDataPopupType] = useState<
    "homework" | "lessons" | "group" | "students" | "report"
  >("homework");

  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [selectedStudentData, setSelectedStudentData] =
    useState<StudentBundle | null>(null);
  const [loadingData, setLoadingData] = useState(false);

  useEffect(() => {
    if (!selectedStudent) return;
    const student = selectedStudent;

    async function fetchStudentData() {
      setLoadingData(true);
      setSelectedStudentData(null);
      try {
        const [groups, lessons, homework, records] = await Promise.all([
          fetch("/api/groups").then((r) => r.json()) as Promise<Group[]>,
          fetch("/api/lessons").then((r) => r.json()) as Promise<Lesson[]>,
          fetch("/api/homework").then((r) => r.json()) as Promise<Homework[]>,
          fetch(`/api/students/${student.id}/homework`).then((r) =>
            r.json(),
          ) as Promise<StudentHomeworkRecord[]>,
        ]);

        const group = groups.find((g) => g.name === student.group_name);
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
          group: group || null,
          lessons: studentLessons,
          homework: studentHomework,
          studentHomeworkRecords: studentRecords,
        });
      } catch (error) {
        console.error("Failed to fetch student data:", error);
      } finally {
        setLoadingData(false);
      }
    }

    fetchStudentData();
  }, [selectedStudent]);

  const handleSelectStudent = (student: Student) => {
    setSelectedStudent(student);
    setShowSelectorModal(false);
  };

  const handleChangeStudent = () => {
    setShowSelectorModal(true);
  };

  const handleShowDataPopup = (
    type: "homework" | "lessons" | "group" | "students" | "report",
  ) => {
    setDataPopupType(type);
    setShowDataPopup(true);
  };

  const orbitNodes = [
    {
      label: "Homework",
      Icon: ClipboardList,
      count: selectedStudentData?.homework.length ?? 0,
      accent: "var(--color-primary)",
      pos: "top-0 left-1/2 -translate-x-1/2 -translate-y-12",
      rotate: "-90deg",
      badgeLeft: false,
      onClick: () => handleShowDataPopup("homework"),
    },
    {
      label: "Group",
      Icon: Users,
      count: selectedStudentData?.group ? 1 : 0,
      accent: "var(--color-info)",
      pos: "right-[8px] top-[44%] md:right-0 md:top-1/2 -translate-y-1/2 translate-x-16 md:translate-x-12",
      rotate: "0deg",
      badgeLeft: true,
      onClick: () => handleShowDataPopup("group"),
    },
    {
      label: "Lessons",
      Icon: Calendar,
      count: selectedStudentData?.lessons.length ?? 0,
      accent: "var(--color-warning)",
      pos: "bottom-0 left-1/2 -translate-x-1/2 translate-y-12",
      rotate: "90deg",
      badgeLeft: false,
      onClick: () => handleShowDataPopup("lessons"),
    },
    {
      label: "Student",
      Icon: GraduationCap,
      count: 1,
      accent: "var(--color-secondary)",
      pos: "left-[8px] top-[44%] md:left-0 md:top-1/2 -translate-y-1/2 -translate-x-16 md:-translate-x-12",
      rotate: "180deg",
      badgeLeft: false,
      onClick: () => handleShowDataPopup("students"),
    },
  ];

  const activeCount = students.filter(
    (s) => s.status.toLowerCase() === "in progress",
  ).length;

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      <TopBar />

      {/* Studio Canvas */}
      <div className="flex-1 p-6 sm:p-10 flex items-center justify-center relative overflow-hidden taste-grid-surface">
        {selectedStudent ? (
          <>
            {/* Radial Diagram */}
            <div className="relative w-130 h-130 flex items-center justify-center taste-enter">
              <div className="absolute w-120 h-120 rounded-full border border-dashed border-border-light" />

              {/* Center node */}
              <div className="relative z-20 flex flex-col items-center justify-center">
                <button
                  onClick={() =>
                    selectedStudentData && handleShowDataPopup("report")
                  }
                  className="w-28 h-28 rounded-full bg-white dark:bg-surface-gray-dark border border-border-light shadow-sm flex items-center justify-center taste-card cursor-pointer"
                  aria-label={`Open progress report for ${selectedStudent.name}`}
                >
                  <BrandMark size={44} />
                </button>
                <div className="mt-3 text-center">
                  <h2 className="text-text-primary text-[22px] font-semibold tracking-tight">
                    {selectedStudent.name}
                  </h2>
                  <div className="flex items-center justify-center gap-2 mt-1.5">
                    {loadingData ? (
                      <span className="inline-flex items-center gap-1.5 bg-surface-container text-text-secondary text-[12px] font-medium px-3 py-0.5 rounded-full border border-border-light">
                        <span className="w-2 h-2 rounded-full bg-primary animate-pulse-dot" />
                        Loading
                      </span>
                    ) : (
                      <>
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full border text-[12px] font-medium ${
                            selectedStudent.status.toLowerCase() === "in progress"
                              ? "bg-success-light text-success border-success/25"
                              : "bg-surface-container text-text-secondary border-border-light"
                          }`}
                        >
                          {selectedStudent.status.toLowerCase() === "in progress" && (
                            <span className="w-1.5 h-1.5 rounded-full bg-success" />
                          )}
                          {selectedStudent.status}
                        </span>
                        <button
                          onClick={handleChangeStudent}
                          className="inline-flex items-center justify-center w-6 h-6 text-text-muted hover:text-text-primary rounded-md hover:bg-surface-container transition-colors cursor-pointer"
                          aria-label="Change student"
                          title="Change student"
                        >
                          <X size={14} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Orbit nodes */}
              {orbitNodes.map(({ label, Icon, count, accent, pos, rotate, badgeLeft, onClick }) => (
                <div key={label} className={`absolute ${pos}`}>
                  <div
                    className="orbit-connector w-45"
                    style={{ transform: `rotate(${rotate})` }}
                  />
                  <button
                    onClick={onClick}
                    className="relative z-10 w-24 h-24 bg-white dark:bg-surface-gray-dark border border-border-light rounded-xl flex flex-col items-center justify-center shadow-sm taste-card cursor-pointer"
                  >
                    <div
                      className={`absolute -top-2 ${badgeLeft ? "-left-2" : "-right-2"} min-w-6 h-6 px-1.5 rounded-full flex items-center justify-center text-white text-[11px] font-mono-tabular font-medium`}
                      style={{ backgroundColor: accent }}
                    >
                      {loadingData ? "…" : count}
                    </div>
                    <Icon size={22} strokeWidth={1.6} className="text-text-primary mb-1.5" />
                    <span className="text-text-secondary text-[12px] font-medium">
                      {label}
                    </span>
                  </button>
                </div>
              ))}
            </div>

            {/* Share Link Action */}
            <button
              onClick={() => setShowGenerateLinkModal(true)}
              className="absolute bottom-7 left-8 h-11 px-4 bg-primary text-white rounded-lg hover:bg-primary-hover active:scale-[0.99] transition-all inline-flex items-center gap-2 text-[14px] font-medium cursor-pointer"
              title="Generate Share Link"
            >
              <Link2 size={16} />
              <span>Share link</span>
            </button>
          </>
        ) : (
          <div className="max-w-lg w-full bg-white dark:bg-surface-gray-dark border border-border-light rounded-2xl p-8 sm:p-10 text-left taste-enter shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <BrandMark size={32} />
              <span className="font-mono-tabular text-[13px] text-text-muted">
                {activeCount} active / {students.length} total
              </span>
            </div>
            <h2 className="text-text-primary text-[28px] sm:text-[32px] font-medium leading-[1.15] mb-3">
              Student progress explorer
            </h2>
            <p className="text-text-secondary text-[16px] leading-[1.55] mb-7">
              Select a student to inspect completed homework, review cohort sessions, and generate a time-limited share link.
            </p>
            <button
              onClick={() => setShowSelectorModal(true)}
              className="h-11 px-5 bg-primary text-white rounded-lg hover:bg-primary-hover active:scale-[0.99] transition-all inline-flex items-center gap-2 text-[15px] font-medium cursor-pointer"
            >
              <UserSearch size={17} />
              <span>Select student</span>
            </button>
          </div>
        )}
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
