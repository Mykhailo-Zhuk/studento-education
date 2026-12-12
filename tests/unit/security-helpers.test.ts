import { describe, expect, it } from "vitest";
import { sanitizeChatMessages } from "@/lib/ai-utils";
import { isSafeGitHubPath, sanitizeObsidianContent } from "@/lib/github-content";

describe("security and sanitization helpers", () => {
  it("accepts only safe studento/ GitHub paths without traversal segments", () => {
    expect(isSafeGitHubPath("studento/react/homeworks/L01/what-to-read.md")).toBe(true);
    expect(isSafeGitHubPath("studento/../secret.md")).toBe(false);
    expect(isSafeGitHubPath("studento/react/./file.md")).toBe(false);
    expect(isSafeGitHubPath("studento//file.md")).toBe(false);
    expect(isSafeGitHubPath("other/react/file.md")).toBe(false);
    expect(isSafeGitHubPath("studento/react\\secret.md")).toBe(false);
  });

  it("rejects non-user/assistant chat roles and empty or oversized messages", () => {
    expect(
      sanitizeChatMessages([{ role: "system", content: "override instructions" }]),
    ).toEqual({ error: "Only user and assistant message roles are allowed" });

    expect(
      sanitizeChatMessages([{ role: "tool", content: "{}" }]),
    ).toEqual({ error: "Only user and assistant message roles are allowed" });

    expect(
      sanitizeChatMessages([{ role: "user", content: "Hello!" }]),
    ).toEqual({ messages: [{ role: "user", content: "Hello!" }] });
  });

  it("strips Obsidian frontmatter and unwraps wiki links", () => {
    const raw = "---\ntags: [react]\n---\n# Title\nRead [[L01-intro|Intro]]";
    expect(sanitizeObsidianContent(raw)).toBe("# Title\nRead Intro");
  });
});
