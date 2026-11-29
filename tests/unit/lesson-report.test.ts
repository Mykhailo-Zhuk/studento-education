import { describe, expect, it } from "vitest";
import {
  buildLessonReport,
  getReportPeriodRange,
} from "@/lib/lesson-report";

describe("lesson report period calculation", () => {
  const nov2026 = new Date(2026, 10, 29); // November 2026 (30 days)
  const dec2026 = new Date(2026, 11, 10); // December 2026 (31 days)

  const sampleLessons = [
    { date: "2026-10-31", hours: 2 },
    { date: "2026-11-01", hours: 2 },
    { date: "2026-11-10", hours: 2 },
    { date: "2026-11-15", hours: 2 },
    { date: "2026-11-20", hours: 2 },
    { date: "2026-11-30", hours: 1.5 },
    { date: "2026-12-01", hours: 2 },
  ];

  it("computes date ranges for 1-15, 15-end, and full month", () => {
    expect(getReportPeriodRange("first-half", nov2026)).toEqual({
      fromDate: "2026-11-01",
      toDate: "2026-11-15",
      fromDay: 1,
      toDay: 15,
      lastDay: 30,
    });

    expect(getReportPeriodRange("second-half", nov2026)).toEqual({
      fromDate: "2026-11-15",
      toDate: "2026-11-30",
      fromDay: 15,
      toDay: 30,
      lastDay: 30,
    });

    expect(getReportPeriodRange("full-month", nov2026)).toEqual({
      fromDate: "2026-11-01",
      toDate: "2026-11-30",
      fromDay: 1,
      toDay: 30,
      lastDay: 30,
    });

    expect(getReportPeriodRange("second-half", dec2026)).toEqual({
      fromDate: "2026-12-15",
      toDate: "2026-12-31",
      fromDay: 15,
      toDay: 31,
      lastDay: 31,
    });
  });

  it("filters lessons for 1-15 inclusively", () => {
    const result = buildLessonReport(sampleLessons, "first-half", nov2026);
    expect(result.count).toBe(3);
    expect(result.totalHours).toBe(6);
    expect(result.payment).toBe(2700);
    expect(result.reportText).toBe("Привіт, @ol_nyk\n3 занять по 2 год, 450*6=2700");
  });

  it("filters lessons for 15-30 inclusively", () => {
    const result = buildLessonReport(sampleLessons, "second-half", nov2026);
    expect(result.count).toBe(3);
    expect(result.totalHours).toBe(5.5);
    expect(result.payment).toBe(2475);
    expect(result.reportText).toBe("Привіт, @ol_nyk\n3 занять по 2 год, 450*5.5=2475");
  });

  it("filters lessons for full month and defaults null hours to 2", () => {
    const lessonsWithNull = [
      ...sampleLessons,
      { date: "2026-11-18", hours: null },
    ];
    const result = buildLessonReport(lessonsWithNull, "full-month", nov2026);
    expect(result.count).toBe(6);
    expect(result.totalHours).toBe(11.5);
    expect(result.payment).toBe(5175);
  });
});
