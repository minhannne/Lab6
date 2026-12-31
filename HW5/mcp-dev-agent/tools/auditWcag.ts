import type { McpServer } from "@modelcontextprotocol/server";
import { chromium, type Page } from "playwright";
import { z } from "zod";

const formRoles = new Set([
  "checkbox", "combobox", "listbox", "radio", "searchbox",
  "slider", "spinbutton", "switch", "textbox",
]);

const violationSchema = z.object({
  rule: z.enum(["button-name", "form-control-name", "heading-order"]),
  nodeId: z.string(),
  role: z.string(),
  message: z.string(),
});

type Violation = z.infer<typeof violationSchema>;

export function registerWcagTool(server: McpServer) {
  server.registerTool("audit_wcag_route", {
    description: "Inspects the Chromium accessibility tree for unnamed buttons, form controls without labels, and skipped heading levels.",
    inputSchema: z.object({
      url: z.url({ protocol: /^https?$/ }).refine((url) => {
        const parsed = new URL(url);
        return !parsed.username && !parsed.password;
      }, "The URL must not contain embedded credentials."),
    }),
    outputSchema: z.object({
      snapshotNodeCount: z.number().int().nonnegative(),
      violationCount: z.number().int().nonnegative(),
      violations: z.array(violationSchema),
    }),
    annotations: { readOnlyHint: true },
  }, async ({ url }) => {
    const browser = await chromium.launch({ headless: true });
    try {
      const page = await browser.newPage();
      const response = await page.goto(url, { waitUntil: "load", timeout: 15_000 });
      if (response && !response.ok()) {
        throw new Error("Page returned HTTP " + response.status() + ".");
      }

      const nodes = await captureAccessibilityTree(page);
      const violations = inspectTree(nodes);
      const result = {
        snapshotNodeCount: nodes.length,
        violationCount: violations.length,
        violations,
      };
      return {
        content: [{ type: "text", text: JSON.stringify(result) }],
        structuredContent: result,
      };
    } finally {
      await browser.close();
    }
  });
}

async function captureAccessibilityTree(page: Page) {
  const session = await page.context().newCDPSession(page);
  const { nodes } = await session.send("Accessibility.getFullAXTree");
  return nodes;
}

type AccessibilityTree = Awaited<ReturnType<typeof captureAccessibilityTree>>;

function inspectTree(nodes: AccessibilityTree): Violation[] {
  const root = nodes[0];
  if (!root) return [];

  const nodesById = new Map(nodes.map((node) => [node.nodeId, node]));
  const pending = [root.nodeId];
  const violations: Violation[] = [];
  let previousHeadingLevel: number | undefined;

  while (pending.length > 0) {
    const nodeId = pending.pop()!;
    const node = nodesById.get(nodeId);
    if (!node) continue;

    const children = node.childIds ?? [];
    for (let index = children.length - 1; index >= 0; index--) {
      pending.push(children[index]);
    }

    const role = node.role?.value;
    if (node.ignored || typeof role !== "string") continue;

    const name = node.name?.value;
    const hasName = typeof name === "string" && name.trim().length > 0;
    const nameFromPlaceholder = node.name?.sources?.some(
      (source) => source.type === "placeholder" && !source.superseded && !source.invalid &&
        typeof source.value?.value === "string" && source.value.value.trim().length > 0,
    );
    if (!hasName && role === "button") {
      violations.push({
        rule: "button-name", nodeId, role,
        message: "This button has no accessible name.",
      });
    } else if (formRoles.has(role) && (!hasName || nameFromPlaceholder)) {
      violations.push({
        rule: "form-control-name", nodeId, role,
        message: nameFromPlaceholder
          ? "This form control relies on placeholder text for its name. Provide a label."
          : "This form control has no accessible name.",
      });
    }

    if (role !== "heading") continue;
    const level = node.properties?.find((property) => property.name === "level")?.value.value;
    if (typeof level !== "number") continue;

    if (previousHeadingLevel !== undefined && level > previousHeadingLevel + 1) {
      violations.push({
        rule: "heading-order", nodeId, role,
        message: "Heading level jumps from " + previousHeadingLevel + " to " + level + ".",
      });
    }
    previousHeadingLevel = level;
  }

  return violations;
}
