import { readdir, readFile, realpath } from "node:fs/promises";
import { isAbsolute, join, relative, resolve, sep } from "node:path";
import type { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import {
  findWcagButtonIssues,
  type WcagButtonFinding,
} from "./wcag-button-rules.js";

const skippedDirs = new Set([".git", "node_modules", "dist", "coverage"]);

const outputSchema = z.object({
  status: z.enum(["clean", "findings", "failed"]),
  message: z.string(),
  findings: z.array(z.object({
    file: z.string(),
    line: z.number().int().positive(),
    kind: z.enum(["clickable_div", "unlabelled_button"]),
  })),
});

function toolResult(output: z.infer<typeof outputSchema>) {
  const result = {
    content: [{ type: "text" as const, text: output.message }],
    structuredContent: output,
  };

  if (output.status === "clean") return result;
  return { ...result, isError: true as const };
}

async function scanComponents(root: string): Promise<WcagButtonFinding[]> {
  const findings: WcagButtonFinding[] = [];

  async function walk(directory: string): Promise<void> {
    const entries = await readdir(directory, { withFileTypes: true });

    for (const entry of entries) {
      const path = join(directory, entry.name);

      if (entry.isDirectory() && !skippedDirs.has(entry.name)) {
        await walk(path);
      }

      if (entry.isFile() && /\.(jsx|tsx)$/i.test(entry.name)) {
        const file = relative(root, path).replaceAll("\\", "/");
        findings.push(...findWcagButtonIssues(file, await readFile(path, "utf8")));
      }
    }
  }

  await walk(root);
  return findings;
}

export function registerWcagTool(server: McpServer): void {
  server.registerTool(
    "audit_wcag_buttons",
    {
      description: "Find clickable divs and unlabelled buttons in JSX and TSX.",
      inputSchema: z.object({ dir: z.string().trim().min(1) }),
      outputSchema,
    },
    async ({ dir }) => {
      try {
        const repoRoot = await realpath(resolve(import.meta.dirname, "../.."));
        const target = await realpath(resolve(repoRoot, dir));
        const path = relative(repoRoot, target);

        if (path === ".." || path.startsWith(`..${sep}`) || isAbsolute(path)) {
          return toolResult({
            status: "failed",
            message: "Choose a directory inside the repository.",
            findings: [],
          });
        }

        const findings = await scanComponents(target);
        return toolResult({
          status: findings.length === 0 ? "clean" : "findings",
          message: findings.length === 0
            ? "No button issues found."
            : `Found ${findings.length} potential button issue(s).`,
          findings,
        });
      } catch {
        return toolResult({
          status: "failed",
          message: "Scan failed. Check that the directory exists and is readable.",
          findings: [],
        });
      }
    },
  );
}