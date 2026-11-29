"use client";

import { useState } from "react";
import { X, Copy, Check, Clock } from "lucide-react";
import type { Student } from "@/lib/types";
import { useNotifications } from "@/contexts/notifications";
import CountdownTimer from "@/components/public/CountdownTimer";

interface GenerateLinkModalProps {
  student: Student;
  onClose: () => void;
}

const DURATION_PRESETS = [
  { label: "1 Day", hours: 24 },
  { label: "7 Days", hours: 7 * 24 },
  { label: "30 Days", hours: 30 * 24 },
];

export default function GenerateLinkModal({
  student,
  onClose,
}: GenerateLinkModalProps) {
  const { add: notify } = useNotifications();
  const [selectedDuration, setSelectedDuration] = useState<number | null>(null);
  const [customHours, setCustomHours] = useState("");
  const [generatedLink, setGeneratedLink] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateLink = async () => {
    setError(null);
    const durationHours =
      selectedDuration !== null ? selectedDuration : parseInt(customHours);

    if (!durationHours || durationHours <= 0) {
      setError("Please select or enter a valid duration");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/student-tokens", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student_id: student.id,
          expires_hours: durationHours,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate link");
      }

      const data = await response.json();
      setGeneratedLink(data.share_link);
      setExpiresAt(data.expires_at);
      notify(`Share link generated for ${student.name}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "An error occurred";
      setError(msg);
      notify(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (generatedLink) {
      navigator.clipboard.writeText(generatedLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center modal-overlay p-4"
      onClick={onClose}
    >
      <div
        className="modal-panel rounded-2xl w-full max-w-md flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border-light shrink-0">
          <h3 className="text-text-primary text-[17px] font-semibold">
            Generate share link
          </h3>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-container transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-5 flex-1 overflow-y-auto">
          {!generatedLink ? (
            <>
              <p className="text-text-secondary text-[14px] mb-5">
                Create a temporary progress portal link for{" "}
                <span className="text-text-primary font-semibold">
                  {student.name}
                </span>
                .
              </p>

              <div className="mb-5">
                <p className="text-text-secondary text-[13px] font-medium mb-2.5">
                  Link duration
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {DURATION_PRESETS.map((preset) => (
                    <button
                      key={preset.hours}
                      onClick={() => {
                        setSelectedDuration(preset.hours);
                        setCustomHours("");
                      }}
                      className={`h-10 px-3 rounded-lg border transition-colors text-[13px] font-medium cursor-pointer ${
                        selectedDuration === preset.hours
                          ? "bg-primary text-white border-primary"
                          : "bg-white dark:bg-surface-gray-dark text-text-primary border-border-light hover:bg-surface-container"
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-5">
                <label
                  htmlFor="custom-link-hours"
                  className="block text-text-secondary text-[13px] font-medium mb-1.5"
                >
                  Custom duration (hours)
                </label>
                <input
                  id="custom-link-hours"
                  type="number"
                  min="1"
                  max="8760"
                  value={customHours}
                  onChange={(e) => {
                    setCustomHours(e.target.value);
                    setSelectedDuration(null);
                  }}
                  placeholder="e.g., 48"
                  className="w-full h-10 bg-white dark:bg-surface-gray-dark border border-border-light rounded-lg px-3.5 text-text-primary text-[14px] font-mono-tabular outline-none placeholder:text-text-muted"
                />
              </div>

              {error && (
                <div className="mb-4 px-3.5 py-2.5 bg-error-light border border-error/25 text-error text-[13px] rounded-lg">
                  {error}
                </div>
              )}
            </>
          ) : (
            <>
              <div className="mb-5">
                <p className="text-text-muted text-[13px] mb-2">
                  Share this link with {student.name}:
                </p>
                <div className="bg-surface-container-low border border-border-light rounded-lg p-3 break-all">
                  <p className="font-mono-tabular text-text-primary text-[12px]">
                    {generatedLink}
                  </p>
                </div>
              </div>
              {expiresAt && (
                <div className="mb-4 flex items-center gap-2 px-3 py-2 bg-surface-container-low border border-border-light rounded-lg text-text-secondary">
                  <Clock size={14} className="text-text-muted shrink-0" />
                  <CountdownTimer expiresAt={expiresAt} />
                </div>
              )}
              <p className="text-text-muted text-[12px]">
                The link remains active until the expiration time above.
              </p>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-3 px-6 py-4 shrink-0 border-t border-border-light">
          <button
            onClick={onClose}
            className="flex-1 h-10 px-4 border border-border-light bg-white dark:bg-surface-gray-dark text-text-primary rounded-lg hover:bg-surface-container transition-colors text-[14px] font-medium cursor-pointer"
          >
            {generatedLink ? "Done" : "Cancel"}
          </button>
          {!generatedLink && (
            <button
              onClick={handleGenerateLink}
              disabled={loading || (selectedDuration === null && !customHours)}
              className="flex-1 h-10 px-4 bg-primary text-white rounded-lg hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-[14px] font-medium cursor-pointer"
            >
              {loading ? "Generating…" : "Generate"}
            </button>
          )}
          {generatedLink && (
            <button
              onClick={copyToClipboard}
              className="flex-1 h-10 px-4 bg-primary text-white rounded-lg hover:bg-primary-hover transition-colors text-[14px] font-medium flex items-center justify-center gap-2 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check size={16} /> Copied
                </>
              ) : (
                <>
                  <Copy size={16} /> Copy link
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
