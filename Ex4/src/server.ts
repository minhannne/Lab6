import { realpath } from "node:fs/promises";
import { isAbsolute, relative, resolve, sep } from "node:path";
import { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import { scanEnvLeaks } from "./scan-env-leaks.js";
import { registerWcagTool } from "./wcag-tool.js";
const leakOutputSchema = z.object({
  status: z.enum(["clean", "findings", "failed"]),
  message: z.string(),
  findings: z.array(z.object({
    file: z.string(),
    line: z.number().int().positive().optional(),
    kind: z.enum(["hardcoded_secret", "heroku_url", "unignored_env_file"]),
  })),
});

function leakResult(output: z.infer<typeof leakOutputSchema>) {
  const result = {
    content: [{ type: "text" as const, text: output.message }],
    structuredContent: output,
  };

  if (output.status === "clean") return result;
  return { ...result, isError: true as const };
}

export function createServer(): McpServer {
  const server = new McpServer({
    name: "ex4-web-audit",
    version: "1.0.0",
  });

  server.registerTool(
    "check_env_leaks",
    {
      description: "Scan a repository directory for hardcoded secrets, Heroku URLs, and unignored .env files.",
      inputSchema: z.object({ dir: z.string().trim().min(1) }),
      outputSchema: leakOutputSchema,
    },
    async ({ dir }) => {
      try {
        const repoRoot = await realpath(resolve(import.meta.dirname, "../.."));
        const target = await realpath(resolve(repoRoot, dir));
        const repoRelativePath = relative(repoRoot, target);

        if (
          repoRelativePath === ".." ||
          repoRelativePath.startsWith(`..${sep}`) ||
          isAbsolute(repoRelativePath)
        ) {
          return leakResult({
            status: "failed",
            message: "Choose a directory inside the repository.",
            findings: [],
          });
        }

        console.error("[INFO] Running check_env_leaks.");
        const findings = await scanEnvLeaks(target);

        return leakResult({
          status: findings.length === 0 ? "clean" : "findings",
          message: findings.length === 0
            ? "No potential leaks found."
            : `Found ${findings.length} potential leak(s).`,
          findings,
        });
      } catch {
        return leakResult({
          status: "failed",
          message: "Scan failed. Check that the directory exists and is readable.",
          findings: [],
        });
      }
    },
  );
  registerWcagTool(server);

  return server;
}