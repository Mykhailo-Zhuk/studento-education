"use client";

import { useState } from "react";
import { Search, X } from "lucide-react";
import type { Student } from "@/lib/types";

interface StudentSelectorModalProps {
  students: Student[];
  onSelect: (student: Student) => void;
  onClose: () => void;
}

export default function StudentSelectorModal({
  students,
  onSelect,
  onClose,
}: StudentSelectorModalProps) {
  const [search, setSearch] = useState("");
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [view, setView] = useState<"list" | "preview">("list");

  const filtered = students.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.group_name.toLowerCase().includes(search.toLowerCase()),
  );

  const handleSelectStudent = (student: Student) => {
    setSelectedStudent(student);
  };

  const handleConfirm = () => {
    if (selectedStudent) {
      onSelect(selectedStudent);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center modal-overlay p-4"
      onClick={onClose}
    >
      <div
        className="modal-panel rounded-2xl w-full max-w-2xl flex flex-col max-h-[88vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border-light shrink-0">
          <h3 className="text-text-primary text-[17px] font-semibold">
            Select student
          </h3>
          <button
            onClick={onClose}
            aria-label="Close selector"
            className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-container transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col overflow-hidden p-6">
          {/* Mobile Toggle */}
          <div className="flex p-1 bg-surface-container border border-border-light rounded-lg mb-4 lg:hidden">
            <button
              onClick={() => setView("list")}
              className={`flex-1 py-2 text-[13px] font-medium rounded-md transition-colors cursor-pointer ${
                view === "list"
                  ? "bg-white dark:bg-surface-gray-dark text-text-primary"
                  : "text-text-muted hover:text-text-primary"
              }`}
            >
              Students
            </button>
            <button
              onClick={() => selectedStudent && setView("preview")}
              disabled={!selectedStudent}
              className={`flex-1 py-2 text-[13px] font-medium rounded-md transition-colors cursor-pointer ${
                view === "preview"
                  ? "bg-white dark:bg-surface-gray-dark text-text-primary"
                  : "text-text-muted hover:text-text-primary disabled:opacity-50"
              }`}
            >
              Preview
            </button>
          </div>

          <div className="flex-1 flex gap-6 overflow-hidden">
            {/* Left: Search and list */}
            <div
              className={`flex-1 flex flex-col min-w-0 ${view === "preview" ? "hidden lg:flex" : "flex"}`}
            >
              <div className="relative mb-3">
                <Search
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted"
                />
                <input
                  type="text"
                  placeholder="Search by name or group…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full h-10 bg-white dark:bg-surface-gray-dark border border-border-light rounded-lg pl-9 pr-3.5 text-[14px] text-text-primary placeholder:text-text-muted outline-none"
                />
              </div>

              <div className="flex-1 overflow-y-auto border border-border-light rounded-xl divide-y divide-border-light bg-white dark:bg-surface-gray-dark">
                {filtered.length > 0 ? (
                  filtered.map((student) => {
                    const active = selectedStudent?.id === student.id;
                    return (
                      <button
                        key={student.id}
                        onClick={() => {
                          handleSelectStudent(student);
                          if (window.innerWidth < 1024) setView("preview");
                        }}
                        className={`w-full text-left px-4 py-3 transition-colors cursor-pointer ${
                          active
                            ? "bg-primary text-white"
                            : "text-text-primary hover:bg-surface-container-low"
                        }`}
                      >
                        <div className="font-medium text-[14px]">
                          {student.name}
                        </div>
                        <div
                          className={`font-mono-tabular text-[12px] mt-0.5 ${
                            active ? "text-white/80" : "text-text-muted"
                          }`}
                        >
                          {student.group_name} · {student.type}
                        </div>
                      </button>
                    );
                  })
                ) : (
                  <div className="text-text-muted text-[14px] text-center py-8">
                    No students found
                  </div>
                )}
              </div>
            </div>

            {/* Right: Preview */}
            {selectedStudent && (
              <div
                className={`w-full lg:w-72 flex flex-col ${view === "list" ? "hidden lg:flex" : "flex"}`}
              >
                <h4 className="text-text-muted text-[13px] font-medium mb-3">
                  Preview
                </h4>
                <dl className="divide-y divide-border-light border border-border-light rounded-xl bg-white dark:bg-surface-gray-dark flex-1 overflow-y-auto">
                  <div className="px-4 py-2.5">
                    <dt className="text-text-muted text-[12px]">Name</dt>
                    <dd className="text-text-primary font-semibold text-[14px] mt-0.5">
                      {selectedStudent.name}
                    </dd>
                  </div>
                  <div className="px-4 py-2.5">
                    <dt className="text-text-muted text-[12px]">Group</dt>
                    <dd className="text-text-primary text-[14px] mt-0.5">
                      {selectedStudent.group_name}
                    </dd>
                  </div>
                  <div className="px-4 py-2.5">
                    <dt className="text-text-muted text-[12px]">Track</dt>
                    <dd className="text-text-primary text-[14px] mt-0.5">
                      {selectedStudent.type}
                    </dd>
                  </div>
                  <div className="px-4 py-2.5">
                    <dt className="text-text-muted text-[12px]">Status</dt>
                    <dd className="text-text-primary text-[14px] capitalize mt-0.5">
                      {selectedStudent.status}
                    </dd>
                  </div>
                  <div className="px-4 py-2.5">
                    <dt className="text-text-muted text-[12px]">Started</dt>
                    <dd className="font-mono-tabular text-text-primary text-[14px] mt-0.5">
                      {new Date(selectedStudent.started).toLocaleDateString()}
                    </dd>
                  </div>
                  {selectedStudent.telegram && (
                    <div className="px-4 py-2.5">
                      <dt className="text-text-muted text-[12px]">Telegram</dt>
                      <dd className="font-mono-tabular text-text-primary text-[13px] mt-0.5">
                        {selectedStudent.telegram}
                      </dd>
                    </div>
                  )}
                  {selectedStudent.notes && (
                    <div className="px-4 py-2.5">
                      <dt className="text-text-muted text-[12px]">Notes</dt>
                      <dd className="text-text-secondary text-[13px] mt-0.5">
                        {selectedStudent.notes}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 px-6 py-4 shrink-0 border-t border-border-light">
          <button
            onClick={onClose}
            className="flex-1 h-10 px-4 border border-border-light bg-white dark:bg-surface-gray-dark text-text-primary rounded-lg hover:bg-surface-container transition-colors text-[14px] font-medium cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={!selectedStudent}
            className="flex-1 h-10 px-4 bg-primary text-white rounded-lg hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-[14px] font-medium cursor-pointer"
          >
            Select student
          </button>
        </div>
      </div>
    </div>
  );
}
