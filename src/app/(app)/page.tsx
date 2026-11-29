import { getSupabaseAdmin, type AdminTable } from "@/lib/supabase-admin";
import DashboardClient from "./DashboardClient";
import type { Group, Homework, Lesson, Student } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = getSupabaseAdmin();

  const [studentsRes, groupsRes, lessonsRes, homeworkRes] = await Promise.all([
    (supabase.from("students") as unknown as AdminTable<Student>)
      .select("*")
      .order("name"),
    (supabase.from("groups") as unknown as AdminTable<Group>)
      .select("*")
      .order("started", { ascending: false }),
    (supabase.from("lessons") as unknown as AdminTable<Lesson>)
      .select("*")
      .order("date", { ascending: false }),
    (supabase.from("homework") as unknown as AdminTable<Homework>)
      .select("*")
      .order("date", { ascending: false }),
  ]);

  const students = studentsRes.data ?? [];
  const groups = groupsRes.data ?? [];
  const lessons = lessonsRes.data ?? [];
  const homework = homeworkRes.data ?? [];

  return (
    <DashboardClient
      students={students}
      groups={groups}
      lessons={lessons}
      homework={homework}
      totalLessons={lessons.length}
      totalHomework={homework.length}
      recentLessons={lessons.slice(0, 6)}
    />
  );
}
