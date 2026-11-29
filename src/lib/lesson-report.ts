export type ReportLesson = {
  date: string;
  hours?: number | null;
};

export type ReportPeriod = "first-half" | "second-half" | "full-month";

export interface ReportPeriodRange {
  fromDate: string;
  toDate: string;
  fromDay: number;
  toDay: number;
  lastDay: number;
}

export interface LessonReportSummary extends ReportPeriodRange {
  count: number;
  totalHours: number;
  payment: number;
  reportText: string;
}

const HOURLY_RATE = 450;

export function getReportPeriodRange(
  period: ReportPeriod,
  referenceDate: Date = new Date(),
): ReportPeriodRange {
  const year = referenceDate.getFullYear();
  const month = referenceDate.getMonth();
  const lastDay = new Date(year, month + 1, 0).getDate();
  const monthStr = String(month + 1).padStart(2, "0");

  const fromDay = period === "second-half" ? 15 : 1;
  const toDay = period === "first-half" ? 15 : lastDay;

  return {
    fromDate: `${year}-${monthStr}-${String(fromDay).padStart(2, "0")}`,
    toDate: `${year}-${monthStr}-${String(toDay).padStart(2, "0")}`,
    fromDay,
    toDay,
    lastDay,
  };
}

export function buildLessonReport(
  lessons: ReportLesson[],
  period: ReportPeriod,
  referenceDate: Date = new Date(),
): LessonReportSummary {
  const range = getReportPeriodRange(period, referenceDate);
  const periodLessons = lessons.filter(
    (l) => l.date >= range.fromDate && l.date <= range.toDate,
  );
  const count = periodLessons.length;
  const totalHours = periodLessons.reduce((sum, l) => sum + (l.hours ?? 2), 0);
  const payment = HOURLY_RATE * totalHours;
  const reportText = `Привіт, @ol_nyk\n${count} занять по 2 год, ${HOURLY_RATE}*${totalHours}=${payment}`;

  return {
    ...range,
    count,
    totalHours,
    payment,
    reportText,
  };
}
