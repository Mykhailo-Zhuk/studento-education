import { loadStudentInstructions } from "@/lib/ai-instructions";
import {
  checkPublicAiRateLimit,
  sanitizeChatMessages,
  sseErrorResponse,
} from "@/lib/ai-utils";
import { fetchGitHubHomeworkContent } from "@/lib/github-content";
import { getSupabaseAdmin, type AdminTable } from "@/lib/supabase-admin";
import type {
  Group,
  Homework,
  Lesson,
  Student,
  StudentHomeworkRecord,
  StudentToken,
} from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const MODEL = process.env.OPENROUTER_MODEL ?? "deepseek/deepseek-v4-flash";

interface OAIToolCall {
  id: string;
  type: "function";
  function: { name: string; arguments: string };
}
interface OAIMessage {
  role: "system" | "user" | "assistant" | "tool";
  content: string | null;
  tool_calls?: OAIToolCall[];
  tool_call_id?: string;
}
interface OAIResponse {
  choices: Array<{ message: OAIMessage; finish_reason: string }>;
  error?: { message: string };
}
interface OAITool {
  type: "function";
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  };
}

const tools: OAITool[] = [
  {
    type: "function",
    function: {
      name: "get_lesson_content",
      description:
        "Fetch the lesson materials from GitHub: what-to-read.md and what-to-write.md. Use this to answer questions about specific homework or lesson content.",
      parameters: {
        type: "object",
        properties: {
          title: { type: "string", description: "Exact lesson title (e.g. 'Lesson 19: Functions')" },
          type: { type: "string", description: "Course type: React, Front-End, Web Workshop" },
        },
        required: ["title", "type"],
      },
    },
  },
];

const TOOL_STATUS: Record<string, string> = {
  get_lesson_content: "Завантажую матеріали уроку...",
};

async function callOpenRouter(messages: OAIMessage[], withTools: boolean): Promise<OAIResponse> {
  const body: Record<string, unknown> = { model: MODEL, messages };
  if (withTools) {
    body.tools = tools;
    body.tool_choice = "auto";
  }
  const res = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
      "X-Title": "Studento Education",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(60_000),
  });
  const data = (await res.json().catch(() => null)) as OAIResponse | null;
  if (!res.ok && !data) {
    return {
      choices: [],
      error: { message: `OpenRouter request failed with HTTP ${res.status}` },
    };
  }
  return (
    data ?? {
      choices: [],
      error: { message: `OpenRouter request failed with HTTP ${res.status}` },
    }
  );
}

interface Params {
  params: Promise<{ token: string }>;
}

export async function POST(req: Request, { params }: Params) {
  const { token } = await params;

  let rawMessages: unknown;
  let studentId: string | undefined;
  try {
    const payload = (await req.json()) as {
      messages?: unknown;
      student_id?: unknown;
    };
    rawMessages = payload.messages;
    studentId =
      typeof payload.student_id === "string" && payload.student_id.trim()
        ? payload.student_id.trim()
        : undefined;
  } catch (error) {
    return sseErrorResponse(
      error instanceof Error ? error.message : "Invalid request payload",
    );
  }

  const msgResult = sanitizeChatMessages(rawMessages, {
    maxMessages: 30,
    maxCharsPerMessage: 4000,
  });
  if ("error" in msgResult) {
    return sseErrorResponse(msgResult.error, 400);
  }
  const clientMessages = msgResult.messages;

  if (!process.env.OPENROUTER_API_KEY) {
    return sseErrorResponse("OPENROUTER_API_KEY not configured");
  }

  const clientIp =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const rate = checkPublicAiRateLimit(`${token}:${clientIp}`);
  if (!rate.allowed) {
    return Response.json(
      { error: "Too many requests. Please wait before trying again." },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSec ?? 60) },
      },
    );
  }

  const supabase = getSupabaseAdmin();

  const { data: tokenData } = await (
    supabase.from("student_tokens") as unknown as AdminTable<StudentToken>
  )
    .select("*")
    .eq("id", token)
    .single();

  if (!tokenData || new Date(tokenData.expires_at) < new Date()) {
    return Response.json({ error: "Invalid or expired token" }, { status: 401 });
  }

  const { data: tokenGroup } = await (
    supabase.from("groups") as unknown as AdminTable<Group>
  )
    .select("*")
    .eq("id", tokenData.student_id)
    .single();

  if (!tokenGroup) {
    return Response.json(
      { error: "Student AI only available for group tokens" },
      { status: 400 },
    );
  }

  const groupName = tokenGroup.name;

  const [lessonsRes, homeworkRes] = await Promise.all([
    (supabase.from("lessons") as unknown as AdminTable<Lesson>)
      .select("*")
      .eq("group_name", groupName)
      .order("date"),
    (supabase.from("homework") as unknown as AdminTable<Homework>)
      .select("*")
      .eq("group_name", groupName)
      .order("date", { ascending: false }),
  ]);

  const lessons = (lessonsRes.data ?? []) as Lesson[];
  const homework = (homeworkRes.data ?? []) as Homework[];

  let pendingHw: Homework[] = [];
  if (studentId) {
    const { data: studentInGroup } = await (
      supabase.from("students") as unknown as AdminTable<Student>
    )
      .select("id")
      .eq("id", studentId)
      .eq("group_name", groupName)
      .single();

    if (studentInGroup) {
      const { data: records } = await (
        supabase.from(
          "student_homework_records",
        ) as unknown as AdminTable<StudentHomeworkRecord>
      )
        .select("*")
        .eq("student_id", studentId);
      const completedIds = new Set(
        (records ?? []).filter((r) => r.completed).map((r) => r.homework_id),
      );
      const allRecordIds = new Set((records ?? []).map((r) => r.homework_id));
      pendingHw = homework.filter(
        (h) => allRecordIds.has(h.id) && !completedIds.has(h.id),
      );
    }
  }

  const nextLesson = lessons.filter((l) => new Date(l.date) >= new Date()).at(-1);
  const lessonsList = lessons.map((l) => `- ${l.title} (${l.date})`).join("\n");
  const hwList = homework.map((h) => `- ${h.title} (${h.date})`).join("\n");
  const pendingList = pendingHw.map((h) => `- ${h.title}`).join("\n");

  const studentInstructions = await loadStudentInstructions();

  const systemPrompt = `You are an AI study assistant for the "${groupName}" group at Studento Education${tokenGroup.type ? ` (${tokenGroup.type} course)` : ""}.

Group context:
Lessons:
${lessonsList || "No lessons yet"}

Homework assignments:
${hwList || "No homework yet"}
${pendingList ? `\nStudent's pending (unsubmitted) homework:\n${pendingList}` : ""}
${nextLesson ? `\nNext upcoming lesson: ${nextLesson.title} on ${nextLesson.date}` : ""}

Your role:
- Explain JavaScript/React/HTML/CSS concepts clearly with short examples
- Give HINTS for homework (never complete solutions — guide the student to think)
- Help students understand what they need to submit for their DZ (домашнє завдання)
- Answer questions about upcoming lessons based on the context above
- Use get_lesson_content() when asked about specific lesson materials or need more context for a hint

Language: Ukrainian by default. Match the student's language.
Tone: Friendly, encouraging, like a knowledgeable older classmate — not a strict teacher.

IMPORTANT: Only answer based on what you know from the context and lesson materials. If you don't know something, say so honestly.`;

  const finalSystemPrompt = [
    systemPrompt,
    studentInstructions ? `\n## Student Instructions\n${studentInstructions}` : "",
  ].join("\n");

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (obj: object) =>
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(obj)}\n\n`));

      let emittedTerminal = false;
      try {
        const currentMessages: OAIMessage[] = [
          { role: "system", content: finalSystemPrompt },
          ...clientMessages.map((m) => ({ role: m.role, content: m.content })),
        ];

        for (let turn = 0; turn < 4; turn++) {
          const resp = await callOpenRouter(currentMessages, true);
          if (resp.error) {
            send({ type: "error", text: resp.error.message });
            emittedTerminal = true;
            break;
          }
          const choice = resp.choices?.[0];
          if (!choice) {
            send({ type: "error", text: "No response" });
            emittedTerminal = true;
            break;
          }

          if (choice.finish_reason !== "tool_calls" || !choice.message.tool_calls?.length) {
            send({ type: "done", text: choice.message.content ?? "" });
            emittedTerminal = true;
            break;
          }

          const toolResults: OAIMessage[] = [];
          for (const tc of choice.message.tool_calls) {
            send({
              type: "status",
              text: TOOL_STATUS[tc.function.name] ?? "Завантажую...",
            });
            let input: Record<string, unknown> = {};
            try {
              input = JSON.parse(tc.function.arguments) as Record<string, unknown>;
            } catch {
              // ignore malformed arguments
            }
            let result: unknown;
            if (tc.function.name === "get_lesson_content") {
              const fetched = await fetchGitHubHomeworkContent(
                String(input.title ?? ""),
                String(input.type ?? ""),
                { sanitize: false },
              );
              result =
                "error" in fetched
                  ? { error: fetched.error }
                  : {
                      folder: fetched.folder,
                      files: fetched.files.map(({ name, content }) => ({ name, content })),
                    };
            } else {
              result = { error: "Unknown tool" };
            }
            toolResults.push({
              role: "tool",
              tool_call_id: tc.id,
              content: JSON.stringify(result),
            });
          }

          currentMessages.push(choice.message);
          currentMessages.push(...toolResults);
        }

        if (!emittedTerminal) {
          send({ type: "error", text: "Tool iteration limit reached without a final response" });
        }
      } catch (err) {
        send({ type: "error", text: err instanceof Error ? err.message : String(err) });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
