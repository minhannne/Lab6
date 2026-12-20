import { execFile } from "node:child_process";
import { readdir, readFile } from "node:fs/promises";
import { extname, join, relative, resolve } from "node:path";
import { promisify } from "node:util";
import { findEnvLeaksInSource, type EnvLeakFinding } from "./env-leak-rules.js";

const runGit = promisify(execFile);
const skippedDirs = new Set([
  ".git",
  "node_modules",
  "dist",
  "coverage",
  "test-results",
  "playwright-report",
]);
const sourceExtensions = new Set([".js", ".jsx", ".mjs", ".cjs", ".ts", ".tsx"]);

type ScanFinding =
  | EnvLeakFinding
  | { file: string; kind: "unignored_env_file" };

async function isGitIgnored(root: string, file: string): Promise<boolean> {
  try {
    await runGit("git", ["check-ignore", "--quiet", "--", file], { cwd: root });
    return true;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "1" ||
        (error as { code?: unknown }).code === 1) {
      return false;
    }
    throw error;
  }
}

export async function scanEnvLeaks(dir: string): Promise<ScanFinding[]> {
  const root = resolve(dir);
  const findings: ScanFinding[] = [];

  async function walk(directory: string): Promise<void> {
    const entries = await readdir(directory, { withFileTypes: true });

    for (const entry of entries) {
      const path = join(directory, entry.name);

      if (entry.isDirectory() && !skippedDirs.has(entry.name)) {
        await walk(path);
      }

      if (!entry.isFile()) continue;

      const file = relative(root, path).replaceAll("\\", "/");
      const isEnvFile = /^\.env(?:\..+)?$/.test(entry.name);

      if (isEnvFile) {
        if (entry.name !== ".env.example" && !(await isGitIgnored(root, file))) {
          findings.push({ file, kind: "unignored_env_file" });
        }
      } else if (sourceExtensions.has(extname(entry.name))) {
        const source = await readFile(path, "utf8");
        findings.push(...findEnvLeaksInSource(file, source));
      }
    }
  }

  await walk(root);
  return findings;
}