import { describe, expect, it } from "vitest";
import { formatDate, memberCount } from "@/app/(app)/groups/types";
import { formatDisplayDate, mapStatus } from "@/app/(app)/lessons/types";
import { GRADE_RANGES } from "@/app/(app)/students/types";

describe("group domain helpers", () => {
  it("counts comma-separated members and ignores blanks", () => {
    expect(memberCount(null)).toBe(0);
    expect(memberCount("")).toBe(0);
    expect(memberCount("Alice, Bob, , Carol")).toBe(3);
  });

  it("formats ISO dates to DD-MM-YYYY and returns em-dash for null", () => {
    expect(formatDate(null)).toBe("—");
    expect(formatDate("2026-05-10")).toBe("10-05-2026");
    expect(formatDate("not-a-date")).toBe("not-a-date");
  });
});

describe("lesson domain helpers", () => {
  it("maps status strings case-insensitively", () => {
    expect(mapStatus("Completed")).toBe("completed");
    expect(mapStatus("completed")).toBe("completed");
    expect(mapStatus("In Progress")).toBe("live");
    expect(mapStatus("live")).toBe("live");
    expect(mapStatus("Planning")).toBe("pending");
    expect(mapStatus("Canceled")).toBe("pending");
  });

  it("formats lesson display dates consistently", () => {
    expect(formatDisplayDate(null)).toBe("—");
    expect(formatDisplayDate("2026-08-02")).toBe("02-08-2026");
  });
});

describe("student grade ranges", () => {
  it("classifies scores into A, B, C brackets accurately", () => {
    expect(GRADE_RANGES["A (90-100)"](95)).toBe(true);
    expect(GRADE_RANGES["A (90-100)"](89)).toBe(false);
    expect(GRADE_RANGES["B (80-89)"](85)).toBe(true);
    expect(GRADE_RANGES["B (80-89)"](90)).toBe(false);
    expect(GRADE_RANGES["C (70-79)"](70)).toBe(true);
    expect(GRADE_RANGES["C (70-79)"](69)).toBe(false);
  });
});
