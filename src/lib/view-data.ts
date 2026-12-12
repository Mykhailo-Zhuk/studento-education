import { getSupabaseAdmin, type AdminTable } from "@/lib/supabase-admin";
import type {
  Group,
  GroupBundle,
  Homework,
  Lesson,
  PublicStudentInfo,
  Student,
  StudentBundle,
  StudentHomeworkDetail,
  StudentHomeworkRecord,
  StudentPrivateProfile,
  StudentToken,
} from "@/lib/types";

const RECORD_PAGE_SIZE = 1000;

export async function validateShareToken(token: string): Promise<
  | { tokenData: StudentToken; supabase: ReturnType<typeof getSupabaseAdmin> }
  | { error: string; status: 400 | 401 }
> {
  if (!token) return { error: "Token required", status: 400 };
  const supabase = getSupabaseAdmin();

  const { data: tokenData, error: tokenError } = await (
    supabase.from("student_tokens") as unknown as AdminTable<StudentToken>
  )
    .select("*")
    .eq("id", token)
    .single();

  if (tokenError || !tokenData) {
    return { error: "Invalid token", status: 401 };
  }
  if (new Date(tokenData.expires_at) < new Date()) {
    return { error: "Token expired", status: 401 };
  }

  return { tokenData, supabase };
}

async function fetchGroupHomeworkRecords(
  supabase: ReturnType<typeof getSupabaseAdmin>,
  studentIds: string[],
): Promise<StudentHomeworkRecord[]> {
  if (studentIds.length === 0) return [];
  const table = supabase.from(
    "student_homework_records",
  ) as unknown as AdminTable<StudentHomeworkRecord>;

  const results: StudentHomeworkRecord[] = [];
  let from = 0;

  while (true) {
    const { data, error } = await table
      .select("*")
      .in("student_id", studentIds)
      .range(from, from + RECORD_PAGE_SIZE - 1);
    if (error || !data || data.length === 0) break;
    results.push(...data);
    if (data.length < RECORD_PAGE_SIZE) break;
    from += RECORD_PAGE_SIZE;
  }

  return results;
}

export async function loadPublicViewData(
  token: string,
  requestedStudentId?: string | null,
): Promise<
  | { data: GroupBundle | StudentBundle; status: 200 }
  | { error: string; status: 400 | 401 | 404 }
> {
  const validated = await validateShareToken(token);
  if ("error" in validated) return validated;
  const { tokenData, supabase } = validated;

  // Group token (groups.id stored in student_tokens.student_id)
  const { data: groupByToken } = await (
    supabase.from("groups") as unknown as AdminTable<Group>
  )
    .select("*")
    .eq("id", tokenData.student_id)
    .single();

  if (groupByToken) {
    const groupName = groupByToken.name;

    const [studentsRes, lessonsRes, homeworkRes] = await Promise.all([
      (supabase.from("students") as unknown as AdminTable<Student>)
        .select("*")
        .eq("group_name", groupName)
        .order("name"),
      (supabase.from("lessons") as unknown as AdminTable<Lesson>)
        .select("*")
        .eq("group_name", groupName)
        .order("date", { ascending: false }),
      (supabase.from("homework") as unknown as AdminTable<Homework>)
        .select("*")
        .eq("group_name", groupName)
        .order("date", { ascending: false }),
    ]);

    const allStudents = (studentsRes.data ?? []) as Student[];
    const lessons = (lessonsRes.data ?? []) as Lesson[];
    const homework = (homeworkRes.data ?? []) as Homework[];
    const allRecords = await fetchGroupHomeworkRecords(
      supabase,
      allStudents.map((s) => s.id),
    );
    const hwIds = new Set(homework.map((h) => h.id));
    const homeworkById = new Map(homework.map((hw) => [hw.id, hw]));

    const students: PublicStudentInfo[] = allStudents.map((s) => {
      const recs = allRecords.filter(
        (r) => r.student_id === s.id && r.homework_id && hwIds.has(r.homework_id),
      );
      const completed = recs.filter((r) => r.completed).length;
      const total = recs.length;
      return {
        id: s.id,
        name: s.name,
        status: s.status,
        completedCount: completed,
        totalCount: total,
        completionPct: total > 0 ? Math.round((completed / total) * 100) : 0,
      };
    });

    const bundle: GroupBundle = {
      type: "group",
      group: groupByToken,
      students,
      lessons,
      homework,
      expiresAt: tokenData.expires_at,
    };

    if (requestedStudentId) {
      const priv = allStudents.find((s) => s.id === requestedStudentId);
      if (priv) {
        const studentRecords = allRecords.filter((r) => r.student_id === requestedStudentId);
        bundle.privateStudent = {
          id: priv.id,
          name: priv.name,
          github_username: priv.github_username,
          started: priv.started,
        } satisfies StudentPrivateProfile;
        bundle.studentHomeworkDetails = studentRecords
          .filter((r) => r.homework_id)
          .map((r) => {
            const hw = homeworkById.get(r.homework_id!);
            return {
              homeworkId: r.homework_id!,
              title: hw?.title ?? "Homework",
              date: hw?.date ?? r.date,
              completed: r.completed,
            } satisfies StudentHomeworkDetail;
          });
      }
    }

    return { data: bundle, status: 200 };
  }

  // Legacy per-student token
  const { data: student, error: studentError } = await (
    supabase.from("students") as unknown as AdminTable<Student>
  )
    .select("*")
    .eq("id", tokenData.student_id)
    .single();

  if (studentError || !student) {
    return { error: "Student not found", status: 404 };
  }

  const [groupRes, lessonsRes, recordsRes, hwRes] = await Promise.all([
    (supabase.from("groups") as unknown as AdminTable<Group>)
      .select("*")
      .eq("name", student.group_name)
      .single(),
    (supabase.from("lessons") as unknown as AdminTable<Lesson>)
      .select("*")
      .eq("group_name", student.group_name)
      .order("date", { ascending: false }),
    (
      supabase.from(
        "student_homework_records",
      ) as unknown as AdminTable<StudentHomeworkRecord>
    )
      .select("*")
      .eq("student_id", student.id),
    (supabase.from("homework") as unknown as AdminTable<Homework>)
      .select("*")
      .eq("group_name", student.group_name)
      .order("date", { ascending: false }),
  ]);

  const records = (recordsRes.data ?? []) as StudentHomeworkRecord[];
  const recordHwIds = new Set(records.map((r) => r.homework_id).filter(Boolean));
  const studentHomework = ((hwRes.data ?? []) as Homework[]).filter((hw) =>
    recordHwIds.has(hw.id),
  );

  return {
    data: {
      student,
      group: groupRes.data ?? null,
      lessons: lessonsRes.data ?? [],
      homework: studentHomework,
      studentHomeworkRecords: records,
      expiresAt: tokenData.expires_at,
    },
    status: 200,
  };
}
