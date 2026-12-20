import * as ts from "typescript";

export interface WcagButtonFinding {
  file: string;
  line: number;
  kind: "clickable_div" | "unlabelled_button";
}

function hasLabelAttribute(attribute: ts.JsxAttribute): boolean {
  const name = attribute.name.getText();
  if (name !== "aria-label" && name !== "aria-labelledby") return false;

  const value = attribute.initializer;
  if (!value) return false;
  if (ts.isStringLiteral(value)) return value.text.trim().length > 0;
  if (!ts.isJsxExpression(value) || !value.expression) return false;

  const expression = value.expression;
  if (ts.isStringLiteralLike(expression)) return expression.text.trim().length > 0;
  return ts.isIdentifier(expression) || ts.isPropertyAccessExpression(expression);
}

function hasButtonText(child: ts.JsxChild): boolean {
  if (ts.isJsxText(child)) return child.text.trim().length > 0;
  if (ts.isJsxElement(child) || ts.isJsxFragment(child)) {
    return child.children.some(hasButtonText);
  }
  if (!ts.isJsxExpression(child) || !child.expression) return false;

  const expression = child.expression;
  if (ts.isStringLiteralLike(expression)) return expression.text.trim().length > 0;
  return ts.isNumericLiteral(expression) ||
    ts.isIdentifier(expression) ||
    ts.isPropertyAccessExpression(expression);
}

export function findWcagButtonIssues(
  file: string,
  source: string,
): WcagButtonFinding[] {
  const scriptKind = file.endsWith(".jsx") ? ts.ScriptKind.JSX : ts.ScriptKind.TSX;
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, scriptKind);
  const findings: WcagButtonFinding[] = [];

  function visit(node: ts.Node): void {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText(tree);
      const attrs = node.attributes.properties.filter(ts.isJsxAttribute);
      const hasInteraction = attrs.some(({ name }) =>
        ["onClick", "onKeyDown", "onKeyUp"].includes(name.getText(tree)),
      );
      const hasText = ts.isJsxOpeningElement(node) &&
        ts.isJsxElement(node.parent) &&
        node.parent.children.some(hasButtonText);
      const line = tree.getLineAndCharacterOfPosition(node.getStart(tree)).line + 1;

      if (tag === "div" && hasInteraction) {
        findings.push({ file, line, kind: "clickable_div" });
      }

      if (tag === "button" && !hasText && !attrs.some(hasLabelAttribute)) {
        findings.push({ file, line, kind: "unlabelled_button" });
      }
    }

    ts.forEachChild(node, visit);
  }

  visit(tree);
  return findings;
}