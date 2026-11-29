import { describe, expect, it } from "vitest";
import { loadAdminInstructions, loadStudentInstructions } from "@/lib/ai-instructions";

describe("ai-instructions loader", () => {
  it("loads admin instruction markdown files from disk", async () => {
    const instructions = await loadAdminInstructions();
    expect(instructions.crudOperations).toContain("/lessons");
    expect(instructions.crudOperations).toContain("/students");
    expect(instructions.homeworkGenerator.length).toBeGreaterThan(50);
    expect(instructions.reactHomeworkGenerator.length).toBeGreaterThan(50);
    expect(instructions.youtubeVideoDescription.length).toBeGreaterThan(50);
  });

  it("loads student instruction markdown file from disk", async () => {
    const studentInstr = await loadStudentInstructions();
    expect(studentInstr.length).toBeGreaterThan(50);
  });
});
