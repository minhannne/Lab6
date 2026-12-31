import type { McpServer } from "@modelcontextprotocol/server";
import { opendir, readFile, stat } from "node:fs/promises";
import { basename, extname, join, relative } from "node:path";
import { z } from "zod";

const ignoredDirectories = new Set([
  ".git", ".next", ".venv", "build", "coverage", "dist", "node_modules",
]);
const textExtensions = new Set([
  ".cjs", ".conf", ".config", ".cs", ".go", ".ini", ".java", ".js", ".json",
  ".jsx", ".mjs", ".php", ".properties", ".py", ".rb", ".sh", ".toml",
  ".ts", ".tsx", ".xml", ".yaml", ".yml",
]);
const bareValueConfigExtensions = new Set([
  ".conf", ".config", ".ini", ".properties", ".yaml", ".yml",
]);
const maxFileBytes = 1024 * 1024;
const privateKeyHeader = /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----/;
const knownToken = /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|sk_live_[A-Za-z0-9]{16,}|(?:AKIA|ASIA)[A-Z0-9]{16})\b/;
const credentialAssignment = /(?:^|[^\w-])["']?([\w-]*(?:api[_-]?key|access[_-]?key|secret|token|password|passwd)[\w-]*)["']?\s*[:=]\s*(?:"([^"]*)"|'([^']*)'|([^\s#,;{}()[\]]+))/i;
const placeholder = /^(?:null|undefined|true|false|none|password|changeme|replace[-_ ]?me|redacted|your[-_ ].*|example[-_ ].*|dummy[-_ ].*|<[^>]+>|\$.*|process\.env\..*|import\.meta\.env\..*)$/i;

const findingSchema = z.object({
  path: z.string(),
  line: z.number().int().positive(),
  type: z.enum(["private_key", "known_token", "credential_assignment"]),
});
type Finding = z.infer<typeof findingSchema>;

export function registerScanEnvSecrets(server: McpServer, repositoryRoot: string) {
  server.registerTool("scan_env_secrets", {
    description: "Scans the configured local repository for possible exposed credentials. Returns locations and types only.",
    inputSchema: z.object({}),
    outputSchema: z.object({
      scannedFileCount: z.number().int().nonnegative(),
      oversizedFileCount: z.number().int().nonnegative(),
      findingCount: z.number().int().nonnegative(),
      findings: z.array(findingSchema),
    }),
    annotations: { readOnlyHint: true },
  }, async () => {
    const findings: Finding[] = [];
    let scannedFileCount = 0;
    let oversizedFileCount = 0;

    for await (const path of candidateFiles(repositoryRoot)) {
      if ((await stat(path)).size > maxFileBytes) {
        oversizedFileCount++;
        continue;
      }

      const contents = await readFile(path, "utf8");
      scannedFileCount++;
      const filePath = relative(repositoryRoot, path);
      const allowBareValue = allowsBareConfigValues(path);
      const lines = contents.split(/\r?\n/);
      for (const [index, line] of lines.entries()) {
        const type = classify(line, allowBareValue);
        if (type) findings.push({ path: filePath, line: index + 1, type });
      }
    }

    const result = {
      scannedFileCount,
      oversizedFileCount,
      findingCount: findings.length,
      findings,
    };
    return {
      content: [{ type: "text", text: JSON.stringify(result) }],
      structuredContent: result,
    };
  });
}

async function* candidateFiles(directory: string): AsyncGenerator<string> {
  for await (const entry of await opendir(directory)) {
    const path = join(directory, entry.name);
    if (entry.isDirectory() && !ignoredDirectories.has(entry.name.toLowerCase())) {
      yield* candidateFiles(path);
    } else if (entry.isFile()) {
      const name = entry.name.toLowerCase();
      if (name === ".env" || name.startsWith(".env.") ||
          name === ".npmrc" || textExtensions.has(extname(name))) {
        yield path;
      }
    }
  }
}

function allowsBareConfigValues(path: string): boolean {
  const name = basename(path).toLowerCase();
  return name === ".env" || name.startsWith(".env.") || name === ".npmrc" ||
    bareValueConfigExtensions.has(extname(name));
}

function classify(line: string, allowBareValue: boolean): Finding["type"] | undefined {
  if (privateKeyHeader.test(line)) return "private_key";
  if (knownToken.test(line)) return "known_token";
  const assignment = credentialAssignment.exec(line);
  const quotedValue = assignment?.[2] ?? assignment?.[3];
  const bareValue = allowBareValue ? assignment?.[4] : undefined;
  const value = (quotedValue ?? bareValue ?? "").trim();
  if (value && !placeholder.test(value)) return "credential_assignment";
}
