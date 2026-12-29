import { execFile } from "node:child_process";
import { readdir, readFile } from "node:fs/promises";
import { extname, join, relative, resolve, sep } from "node:path";
import { promisify } from "node:util";
import {
  scanSource,
  scanText,
  type SecretFinding,
} from "./scan-env-secrets.js";

type ProjectFinding =
  | (SecretFinding & { file: string })
  | { file: string; kind: "uncommitted-env-file" };

const runGit = promisify(execFile);
const skippedDirectories = new Set([".git", "node_modules", "dist"]);
const sourceExtensions = new Set([
  ".js", ".jsx", ".mjs", ".cjs", ".ts", ".tsx", ".mts", ".cts",
]);

export async function scanProject(projectPath: string): Promise<ProjectFinding[]> {
  const root = resolve(projectPath);
  const findings: ProjectFinding[] = [];

  async function visit(directory: string): Promise<void> {
    const entries = await readdir(directory, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = join(directory, entry.name);

      if (entry.isDirectory() && !skippedDirectories.has(entry.name)) {
        await visit(fullPath);
      }

      if (!entry.isFile()) {
        continue;
      }

      const file = relative(root, fullPath).split(sep).join("/");
      const isEnvFile = entry.name === ".env" || entry.name.startsWith(".env.");
      const isExample = /\.(example|sample|template)$/i.test(entry.name);

      if (isEnvFile && !isExample) {
        const { stdout } = await runGit(
          "git",
          [
            "--no-optional-locks",
            "--literal-pathspecs",
            "status",
            "--porcelain=v1",
            "--untracked-files=all",
            "--",
            file,
          ],
          { cwd: root },
        );

        if (stdout.trim()) {
          findings.push({ file, kind: "uncommitted-env-file" });
        }

        continue;
      }

      if (!sourceExtensions.has(extname(entry.name))) {
        continue;
      }

      const text = await readFile(fullPath, "utf8");

      for (const finding of [...scanSource(file, text), ...scanText(text)]) {
        findings.push({ file, ...finding });
      }
    }
  }

  await visit(root);
  return findings;
}