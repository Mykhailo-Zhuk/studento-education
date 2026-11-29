import { createSupabaseServerClient } from "@/lib/supabase-server";
import type { Homework } from "@/lib/types";
import HomeworkClient from "./HomeworkClient";

export const dynamic = "force-dynamic";

export default async function HomeworkPage() {
  const supabase = await createSupabaseServerClient();
  const { data: homework } = await supabase
    .from("homework")
    .select("*")
    .order("date", { ascending: false });

  return <HomeworkClient initialHomework={(homework ?? []) as Homework[]} />;
}
