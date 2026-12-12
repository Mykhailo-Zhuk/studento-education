const GH_OWNER = "Mykhailo-Zhuk";
const GH_REPO = "my-obsidian-vaults";
const KNOWN_FILES = ["what-to-read.md", "what-to-write.md", "youtube-description.md"] as const;
const ALLOWED_PATH_PREFIX = "studento/";
const GITHUB_TIMEOUT_MS = 15_000;

export type GitHubHomeworkFile = {
  name: string;
  content: string;
  sha?: string;
};

export function isSafeGitHubPath(filePath: string): boolean {
  if (!filePath.startsWith(ALLOWED_PATH_PREFIX) || filePath.includes("\\") || /[\x00-\x1f]/.test(filePath)) {
    return false;
  }
  const segments = filePath.split("/");
  return segments.length >= 2 && segments.every((seg) => seg !== "" && seg !== "." && seg !== "..");
}

export function sanitizeObsidianContent(content: string): string {
  const lines = content.split("\n");

  let startIdx = 0;
  if (lines.length > 0 && lines[0].trim() === "---") {
    for (let i = 1; i < lines.length; i++) {
      if (lines[i].trim() === "---") {
        startIdx = i + 1;
        break;
      }
    }
  }

  const result: string[] = [];
  let inConnections = false;

  for (let i = startIdx; i < lines.length; i++) {
    let line = lines[i];

    if (/^#+\s*(Зв'язки|Connections)/i.test(line.trim())) {
      inConnections = true;
      continue;
    }

    if (inConnections && /^[-*•]\s*\[\[.+\]\]/.test(line.trim())) {
      continue;
    }

    if (inConnections && line.trim() !== "" && !/^[-*•]\s/.test(line.trim())) {
      inConnections = false;
    }

    if (/^#+\s/.test(line.trim())) {
      inConnections = false;
    }

    line = line.replace(/\[\[([^\]]+)\]\]/g, (_match, inner: string) => {
      const pipeIdx = inner.indexOf("|");
      return pipeIdx !== -1 ? inner.slice(pipeIdx + 1) : inner;
    });

    result.push(line);
  }

  return result.join("\n").trim();
}

function resolveBasePath(type: string): string {
  const t = type.toLowerCase();
  if (t.includes("react")) return "studento/react/homeworks";
  if (t.includes("web") && t.includes("workshop")) {
    return "studento/web-workshop-html-css/homeworks";
  }
  return "studento/front-end-course-content/homeworks";
}

function slugify(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function deriveFolder(titleSlug: string, typeSlug: string): string | null {
  const m = titleSlug.match(/lesson-?(\d+)/i);
  if (!m) return null;
  const n = parseInt(m[1], 10);
  const prefix = `L${String(n).padStart(2, "0")}`;
  const courseWords = new Set(typeSlug.split("-").filter((w) => w.length > 1));
  const excluded = new Set(["lesson", String(n), ...courseWords]);
  const topicWords = titleSlug
    .toLowerCase()
    .split("-")
    .filter((w) => w.length > 0 && !excluded.has(w) && !/^\d+$/.test(w));
  return topicWords.length > 0 ? `${prefix}-${topicWords.join("-")}` : prefix;
}

function findFolder(derived: string, folderNames: string[]): string | null {
  const target = derived.toLowerCase();
  const exact = folderNames.find((f) => f.toLowerCase() === target);
  if (exact) return exact;

  const lessonNum = parseInt(derived.replace(/^L0*/i, ""), 10);
  const byNum = folderNames.filter((f) => new RegExp(`^L0*${lessonNum}([^0-9]|$)`, "i").test(f));
  if (byNum.length === 0) return null;
  if (byNum.length === 1) return byNum[0];

  const topicWords = target.replace(/^l\d+-?/, "").split("-").filter((w) => w.length > 1);
  if (topicWords.length === 0) return byNum[0];

  let best: string | null = null;
  let bestScore = 0;
  let bestExtra = Infinity;
  let bestHasSubNum = true;
  for (const folder of byNum) {
    const folderWords = new Set(
      folder.toLowerCase().replace(/^l\d+(-\d+)?-/, "").split("-").filter((w) => w.length > 1),
    );
    const score = topicWords.filter((w) => folderWords.has(w)).length;
    const extra = folderWords.size - score;
    const hasSubNum = /^l\d+-\d+-/i.test(folder);
    const better =
      score > bestScore ||
      (score === bestScore && extra < bestExtra) ||
      (score === bestScore && extra === bestExtra && !hasSubNum && bestHasSubNum);
    if (better) {
      best = folder;
      bestScore = score;
      bestExtra = extra;
      bestHasSubNum = hasSubNum;
    }
  }
  return best ?? byNum[0];
}

function githubHeaders(token: string, withContentType = false): Record<string, string> {
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github.v3+json",
    "User-Agent": "studento-orchestrator",
    ...(withContentType ? { "Content-Type": "application/json" } : {}),
  };
}

function contentsUrl(segments: string[]): string {
  const encodedPath = segments.map(encodeURIComponent).join("/");
  return `https://api.github.com/repos/${GH_OWNER}/${GH_REPO}/contents/${encodedPath}`;
}

async function listCourseFolders(basePath: string, token: string): Promise<string[] | null> {
  const res = await fetch(contentsUrl(basePath.split("/")), {
    headers: githubHeaders(token),
    cache: "no-store",
    signal: AbortSignal.timeout(GITHUB_TIMEOUT_MS),
  });
  if (!res.ok) return null;
  const items = (await res.json()) as Array<{ name: string; type: string }>;
  return items.filter((i) => i.type === "dir").map((i) => i.name);
}

async function readFolderFiles(
  folderSegments: string[],
  token: string,
  sanitize: boolean,
): Promise<GitHubHomeworkFile[]> {
  const files = await Promise.all(
    KNOWN_FILES.map(async (fileName): Promise<GitHubHomeworkFile | null> => {
      const res = await fetch(contentsUrl([...folderSegments, fileName]), {
        headers: githubHeaders(token),
        cache: "no-store",
        signal: AbortSignal.timeout(GITHUB_TIMEOUT_MS),
      });
      if (!res.ok) return null;
      const data = (await res.json()) as { content: string; sha: string };
      const raw = Buffer.from(data.content.replace(/\n/g, ""), "base64").toString("utf-8");
      return {
        name: fileName,
        content: sanitize ? sanitizeObsidianContent(raw) : raw,
        sha: data.sha,
      };
    }),
  );
  return files.filter((f): f is GitHubHomeworkFile => f !== null);
}

export async function resolveHomeworkFolder(title: string, type: string): Promise<{
  basePath: string;
  folder: string;
  folderSegments: string[];
} | { error: string; status: number }> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return { error: "GITHUB_TOKEN not configured", status: 500 };

  const basePath = resolveBasePath(type);
  const folderNames = await listCourseFolders(basePath, token);
  if (!folderNames) return { error: "Base path not found", status: 404 };

  const derived = deriveFolder(slugify(title), slugify(type));
  if (!derived) return { error: "Could not parse lesson number from title", status: 400 };

  const folder = findFolder(derived, folderNames);
  if (!folder) return { error: `Folder not found for "${title}"`, status: 404 };

  return { basePath, folder, folderSegments: [...basePath.split("/"), folder] };
}

export async function fetchGitHubHomeworkContent(
  title: string,
  type: string,
  options: { sanitize?: boolean } = {},
): Promise<{
  folder: string;
  folderPath: string;
  files: GitHubHomeworkFile[];
} | {
  error: string;
  status: number;
}> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return { error: "GITHUB_TOKEN not configured", status: 500 };

  const resolved = await resolveHomeworkFolder(title, type);
  if ("error" in resolved) return resolved;

  const files = await readFolderFiles(
    resolved.folderSegments,
    token,
    options.sanitize ?? false,
  );

  return {
    folder: resolved.folder,
    folderPath: resolved.folderSegments.join("/"),
    files,
  };
}

export async function writeGitHubFile(
  pathSegments: string[],
  content: string,
  explicitSha?: string,
): Promise<{ sha?: string | null } | { error: string; status: number }> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return { error: "GITHUB_TOKEN not configured", status: 500 };

  const fullPath = pathSegments.join("/");
  if (!isSafeGitHubPath(fullPath)) {
    return { error: "Forbidden path", status: 403 };
  }

  const url = contentsUrl(pathSegments);
  let sha = explicitSha;

  if (!sha) {
    const existingRes = await fetch(url, {
      headers: githubHeaders(token),
      signal: AbortSignal.timeout(GITHUB_TIMEOUT_MS),
    });
    if (existingRes.ok) {
      const existing = (await existingRes.json()) as { sha?: string };
      sha = existing.sha;
    } else if (existingRes.status !== 404) {
      const err = (await existingRes.json().catch(() => null)) as { message?: string } | null;
      return { error: err?.message ?? "Failed to read existing GitHub file", status: existingRes.status };
    }
  }

  const payload: Record<string, string> = {
    message: `${sha ? "Update" : "Create"} ${pathSegments.at(-1) ?? "file"}`,
    content: Buffer.from(content).toString("base64"),
  };
  if (sha) payload.sha = sha;

  const writeRes = await fetch(url, {
    method: "PUT",
    headers: githubHeaders(token, true),
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(GITHUB_TIMEOUT_MS),
  });

  if (!writeRes.ok) {
    const err = (await writeRes.json().catch(() => null)) as { message?: string } | null;
    return { error: err?.message ?? "GitHub write failed", status: writeRes.status };
  }

  const data = (await writeRes.json()) as { content?: { sha?: string } };
  return { sha: data.content?.sha ?? sha ?? null };
}

export async function deleteGitHubFile(
  filePath: string,
  sha: string,
): Promise<{ ok: true } | { error: string; status: number }> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return { error: "GITHUB_TOKEN not configured", status: 500 };
  if (!isSafeGitHubPath(filePath)) return { error: "Forbidden path", status: 403 };

  const segments = filePath.split("/");
  const res = await fetch(contentsUrl(segments), {
    method: "DELETE",
    headers: githubHeaders(token, true),
    body: JSON.stringify({
      message: `Delete ${segments.at(-1) ?? "file"}`,
      sha,
    }),
    signal: AbortSignal.timeout(GITHUB_TIMEOUT_MS),
  });

  if (!res.ok) {
    const err = (await res.json().catch(() => null)) as { message?: string } | null;
    return { error: err?.message ?? "GitHub delete failed", status: res.status };
  }

  return { ok: true };
}

function extractTopicKeywords(title: string, type: string): string[] {
  const parenMatch = title.match(/\(([^)]+)\)/);
  if (parenMatch) {
    return parenMatch[1].toLowerCase().split(/[\s,]+/).filter((w) => w.length > 1);
  }
  const afterColon = title.split(":").slice(1).join(":").trim();
  if (afterColon) {
    const typeWords = new Set(type.toLowerCase().split(/[\s-]+/).filter((w) => w.length > 1));
    return afterColon
      .toLowerCase()
      .split(/[\s,\-()+]+/)
      .filter((w) => w.length > 1 && !typeWords.has(w) && !/^\d+$/.test(w));
  }
  return [];
}

export async function findSimilarHomework(title: string, type: string) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return { found: false, message: "GITHUB_TOKEN not configured" };

  const topicKeywords = extractTopicKeywords(title, type);
  if (topicKeywords.length === 0) {
    return { found: false, message: "Could not parse topic keywords from title" };
  }

  const basePath = resolveBasePath(type);
  const folderNames = await listCourseFolders(basePath, token);
  if (!folderNames) return { found: false, message: "GitHub base path not found" };

  let bestFolder: string | null = null;
  let bestScore = 0;
  for (const folder of folderNames) {
    const folderWords = new Set(
      folder.toLowerCase().replace(/^l\d+(-\d+)?-/, "").split("-").filter((w) => w.length > 1),
    );
    const score = topicKeywords.filter((w) => folderWords.has(w)).length;
    if (score > bestScore) {
      bestScore = score;
      bestFolder = folder;
    }
  }

  const suggestedFolder = deriveFolder(slugify(title), slugify(type));
  if (bestScore === 0 || !bestFolder) {
    return {
      found: false,
      message: `No similar homework found for topic: ${topicKeywords.join(", ")}`,
      suggestedFolder,
    };
  }

  const folderSegments = [...basePath.split("/"), bestFolder];
  const files = await readFolderFiles(folderSegments, token, false);

  return {
    found: true,
    sourceFolder: bestFolder,
    sourcePath: basePath,
    matchedKeywords: topicKeywords.filter((w) =>
      new Set(
        bestFolder!.toLowerCase().replace(/^l\d+(-\d+)?-/, "").split("-").filter((kw) => kw.length > 1),
      ).has(w),
    ),
    suggestedFolder,
    files: files.map(({ name, content }) => ({ name, content })),
  };
}

export async function createHomeworkFiles(
  title: string,
  type: string,
  files: Array<{ name: string; content: string }>,
) {
  const basePath = resolveBasePath(type);
  const folderName = deriveFolder(slugify(title), slugify(type));
  if (!folderName) return { error: "Could not derive folder name from title" };

  const allowedNames = new Set<string>(KNOWN_FILES);
  const folderSegments = [...basePath.split("/"), folderName];
  const writtenFiles: string[] = [];

  for (const file of files) {
    if (!allowedNames.has(file.name)) {
      return { error: `Unsupported file name: ${file.name}` };
    }
    const result = await writeGitHubFile([...folderSegments, file.name], file.content);
    if ("error" in result) return { error: `Failed to write ${file.name}: ${result.error}` };
    writtenFiles.push(file.name);
  }

  return { success: true, createdFolder: `${basePath}/${folderName}`, writtenFiles };
}
