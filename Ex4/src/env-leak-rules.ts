export interface EnvLeakFinding {
  file: string;
  line: number;
  kind: "hardcoded_secret" | "heroku_url";
}

const secretAssignment =
  /\b[\w]*(?:api[_-]?key|secret|password|access[_-]?token)[\w]*\s*["']?\s*[:=]\s*["'`][^"'`\r\n]+["'`]/i;

const herokuUrl = /https?:\/\/[a-z0-9-]+\.herokuapp\.com\b/i;

export function findEnvLeaksInSource(
  file: string,
  source: string,
): EnvLeakFinding[] {
  const findings: EnvLeakFinding[] = [];

  for (const [index, line] of source.split(/\r?\n/).entries()) {
    if (secretAssignment.test(line)) {
      findings.push({ file, line: index + 1, kind: "hardcoded_secret" });
    }

    if (herokuUrl.test(line)) {
      findings.push({ file, line: index + 1, kind: "heroku_url" });
    }
  }

  return findings;
}