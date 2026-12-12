import { describe, expect, it } from "vitest";
import {
  escapeCsvCell,
  parseImportFile,
  sanitizeSpreadsheetCell,
} from "@/lib/import-export";

function makeFile(name: string, content: string, type = "text/plain"): File {
  const file = new File([content], name, { type });
  if (typeof file.text !== "function") {
    Object.defineProperty(file, "text", {
      value: async () => content,
    });
  }
  return file;
}

describe("parseImportFile", () => {
  it("parses valid JSON array files", async () => {
    const file = makeFile(
      "groups.json",
      JSON.stringify([{ Name: "Group 15", Type: "React" }]),
      "application/json",
    );
    const rows = await parseImportFile(file);
    expect(rows).toEqual([{ Name: "Group 15", Type: "React" }]);
  });

  it("throws when JSON root is not an array", async () => {
    const file = makeFile("bad.json", JSON.stringify({ Name: "Group 15" }));
    await expect(parseImportFile(file)).rejects.toThrow("JSON must be an array of objects");
  });

  it("parses CSV with quoted values, commas, and escaped double quotes", async () => {
    const csv = [
      'Name,Members,Notes',
      'Group 15,"Alice, Bob","Uses ""React"" hooks"',
      'Group 14,"Carol","Simple note"',
    ].join("\n");
    const file = makeFile("groups.csv", csv, "text/csv");

    const rows = await parseImportFile(file);
    expect(rows).toEqual([
      { Name: "Group 15", Members: "Alice, Bob", Notes: 'Uses "React" hooks' },
      { Name: "Group 14", Members: "Carol", Notes: "Simple note" },
    ]);
  });

  it("returns empty array for header-only CSV", async () => {
    const file = makeFile("empty.csv", "Name,Type\n");
    expect(await parseImportFile(file)).toEqual([]);
  });

  it("rejects unsupported file extensions", async () => {
    const file = makeFile("archive.txt", "hello");
    await expect(parseImportFile(file)).rejects.toThrow("Unsupported file type: .txt");
  });

  it("neutralizes spreadsheet formula prefixes during CSV/Excel export", () => {
    expect(sanitizeSpreadsheetCell("=CMD()")).toBe("'=CMD()");
    expect(sanitizeSpreadsheetCell("+1+2")).toBe("'+1+2");
    expect(sanitizeSpreadsheetCell("-10")).toBe("'-10");
    expect(sanitizeSpreadsheetCell("@SUM(A1)")).toBe("'@SUM(A1)");
    expect(escapeCsvCell('=HYPERLINK("http://evil","x")')).toBe('"\'=HYPERLINK(""http://evil"",""x"")"');
    expect(sanitizeSpreadsheetCell("Regular Name")).toBe("Regular Name");
  });
});
