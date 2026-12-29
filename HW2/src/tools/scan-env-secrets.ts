import ts from "typescript";
export type SecretFinding = {
  line: number;
  kind: "hardcoded-secret" | "secret-pattern";
};

const secretName = /(?:api[_-]?key|token|secret|password)$/i;

export function scanSource(fileName: string, sourceText: string): SecretFinding[] {
  const source = ts.createSourceFile(
    fileName,
    sourceText,
    ts.ScriptTarget.Latest,
    true,
  );
  const findings: SecretFinding[] = [];

  function visit(node: ts.Node): void {
    if (ts.isVariableDeclaration(node) || ts.isPropertyAssignment(node)) {
      const { name, initializer } = node;
      const hasSecretName =
        (ts.isIdentifier(name) || ts.isStringLiteral(name)) &&
        secretName.test(name.text);

      if (
        hasSecretName &&
        initializer &&
        ts.isStringLiteralLike(initializer) &&
        initializer.text.trim().length > 0
      ) {
        const { line } = source.getLineAndCharacterOfPosition(
          name.getStart(source),
        );
        findings.push({ line: line + 1, kind: "hardcoded-secret" });
      }
    }

    ts.forEachChild(node, visit);
  }

  visit(source);
  return findings;
}
const secretPatterns = [
  /\bghp_[A-Za-z0-9]{36}\b/,
  /-----BEGIN (?:RSA |EC |OPENSSH |ENCRYPTED )?PRIVATE KEY-----/,
];

export function scanText(sourceText: string): SecretFinding[] {
  const findings: SecretFinding[] = [];

  for (const [index, line] of sourceText.split(/\r?\n/).entries()) {
    if (secretPatterns.some((pattern) => pattern.test(line))) {
      findings.push({ line: index + 1, kind: "secret-pattern" });
    }
  }

  return findings;
}