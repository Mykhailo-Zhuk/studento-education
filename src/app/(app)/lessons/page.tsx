import TopBar from "@/components/layout/TopBar";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import type { Group, Lesson } from "@/lib/types";
import LessonsClient from "./LessonsClient";

export const dynamic = "force-dynamic";

const LESSON_PAGE_SIZE = 1000;

async function fetchAllLessons(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
): Promise<Lesson[]> {
  const results: Lesson[] = [];
  let from = 0;

  while (true) {
    const { data, error } = await supabase
      .from("lessons")
      .select("*")
      .order("date", { ascending: false })
      .range(from, from + LESSON_PAGE_SIZE - 1);
    if (error || !data || data.length === 0) break;
    results.push(...(data as Lesson[]));
    if (data.length < LESSON_PAGE_SIZE) break;
    from += LESSON_PAGE_SIZE;
  }

  return results;
}

export default async function LessonsPage() {
  const supabase = await createSupabaseServerClient();
  const [lessons, { data: groups }] = await Promise.all([
    fetchAllLessons(supabase),
    supabase.from("groups").select("*").order("name"),
  ]);

  return (
    <div className="min-h-screen bg-surface">
      <TopBar />
      <LessonsClient
        initialLessons={lessons}
        groups={(groups ?? []) as Group[]}
      />
    </div>
  );
}
