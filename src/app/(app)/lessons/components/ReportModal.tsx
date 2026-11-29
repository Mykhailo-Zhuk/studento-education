"use client";

import { useEffect, useState } from "react";
import { X, Copy, Check } from "lucide-react";
import type { Lesson } from "@/lib/types";
import { buildLessonReport, type ReportPeriod } from "@/lib/lesson-report";

interface Props {
  lessons: Lesson[];
  onClose: () => void;
}

const PERIOD_OPTIONS: { id: ReportPeriod; label: (lastDay: number) => string }[] = [
  { id: "first-half", label: () => "1 – 15" },
  { id: "second-half", label: (lastDay) => `15 – ${lastDay}` },
  { id: "full-month", label: (lastDay) => `1 – ${lastDay}` },
];

export default function ReportModal({ lessons, onClose }: Props) {
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  const [period, setPeriod] = useState<ReportPeriod>("first-half");
  const [copied, setCopied] = useState(false);

  const { lastDay, reportText } = buildLessonReport(lessons, period);

  async function handleCopy() {
    await navigator.clipboard.writeText(reportText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center modal-overlay p-4"
      onClick={onClose}
    >
      <div
        className="modal-panel rounded-2xl w-full max-w-sm overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-border-light">
          <h3 className="text-[16px] font-semibold text-text-primary">
            Payment report
          </h3>
          <button
            onClick={onClose}
            aria-label="Close report modal"
            className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-container transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-3 gap-2 mb-5">
            {PERIOD_OPTIONS.map((option) => (
              <button
                key={option.id}
                onClick={() => setPeriod(option.id)}
                className={`h-10 rounded-lg border text-[13px] font-medium font-mono-tabular transition-colors cursor-pointer ${
                  period === option.id
                    ? "border-primary bg-primary-container text-primary"
                    : "border-border-light bg-white dark:bg-surface-gray-dark text-text-secondary hover:bg-surface-container"
                }`}
              >
                {option.label(lastDay)}
              </button>
            ))}
          </div>

          <div className="bg-surface-container-low rounded-xl px-4 py-3 mb-5 text-[14px] text-text-primary font-mono-tabular whitespace-pre-wrap border border-border-light">
            {reportText}
          </div>

          <button
            onClick={handleCopy}
            className={`w-full h-10 rounded-lg text-[14px] font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              copied
                ? "bg-success text-white"
                : "bg-primary text-white hover:bg-primary-hover"
            }`}
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? "Copied!" : "Copy report"}
          </button>
        </div>
      </div>
    </div>
  );
}
