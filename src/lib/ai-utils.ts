export interface ChatMessageInput {
  role: "user" | "assistant";
  content: string;
}

export function sanitizeChatMessages(
  raw: unknown,
  options: { maxMessages?: number; maxCharsPerMessage?: number } = {},
): { messages: ChatMessageInput[] } | { error: string } {
  const maxMessages = options.maxMessages ?? 40;
  const maxChars = options.maxCharsPerMessage ?? 8000;

  if (!Array.isArray(raw) || raw.length === 0) {
    return { error: "messages must be a non-empty array" };
  }

  const sanitized: ChatMessageInput[] = [];
  for (const item of raw.slice(-maxMessages)) {
    if (!item || typeof item !== "object") {
      return { error: "Invalid message item" };
    }
    const { role, content } = item as { role?: unknown; content?: unknown };
    if (role !== "user" && role !== "assistant") {
      return { error: "Only user and assistant message roles are allowed" };
    }
    if (typeof content !== "string" || !content.trim()) {
      return { error: "Message content must be a non-empty string" };
    }
    if (content.length > maxChars) {
      return { error: `Message exceeds ${maxChars} character limit` };
    }
    sanitized.push({ role, content });
  }

  return { messages: sanitized };
}

type RateBucket = { count: number; resetAt: number };
const publicRateBuckets = new Map<string, RateBucket>();

export function checkPublicAiRateLimit(
  key: string,
  limit = 20,
  windowMs = 10 * 60_000,
): { allowed: boolean; retryAfterSec?: number } {
  const now = Date.now();
  if (publicRateBuckets.size > 500) {
    for (const [k, v] of publicRateBuckets.entries()) {
      if (v.resetAt <= now) publicRateBuckets.delete(k);
    }
  }

  const current = publicRateBuckets.get(key);
  if (!current || current.resetAt <= now) {
    publicRateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true };
  }

  if (current.count >= limit) {
    return { allowed: false, retryAfterSec: Math.ceil((current.resetAt - now) / 1000) };
  }

  current.count += 1;
  return { allowed: true };
}

export function resetPublicAiRateLimits() {
  publicRateBuckets.clear();
}

export function sseErrorResponse(text: string, status = 200): Response {
  return new Response(`data: ${JSON.stringify({ type: "error", text })}\n\n`, {
    status,
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
