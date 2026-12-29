import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { scanProject } from "./tools/scan-project.js";
import { auditRoute } from "./tools/audit-wcag-route.js";
import { proposeButtonNamePatch } from "./tools/propose-a11y-patch.js";
const server = new McpServer({
  name: "hw2-web-dev-qa",
  version: "0.1.0",
});

server.registerTool(
  "scan_env_secrets",
  {
    description: "Scan the project for hardcoded secrets and uncommitted .env files.",
    inputSchema: {},
    outputSchema: {
      count: z.number().int().nonnegative(),
      findings: z.array(
        z.object({
          file: z.string(),
          line: z.number().int().positive().optional(),
          kind: z.enum([
            "hardcoded-secret",
            "secret-pattern",
            "uncommitted-env-file",
          ]),
        }),
      ),
    },
    annotations: { readOnlyHint: true },
  },
  async () => {
    const findings = await scanProject(process.cwd());
    const report = { count: findings.length, findings };

    return {
      content: [{ type: "text", text: JSON.stringify(report) }],
      structuredContent: report,
    };
  },
);
server.registerTool(
  "audit_wcag_route",
  {
    description: "Audit a local route for WCAG issues using Playwright and axe.",
    inputSchema: { route: z.string().min(1).max(2048) },
    annotations: { readOnlyHint: true },
  },
  async ({ route }) => {
    const report = await auditRoute(route);

    return {
      content: [{ type: "text", text: JSON.stringify(report) }],
      structuredContent: report,
    };
  },
);
server.registerTool(
  "propose_a11y_patch",
  {
    description: "Request approval, then propose a unified diff for a button-name issue.",
    inputSchema: {
      file: z.string().min(1).max(240),
      source: z.string().min(1).max(200_000),
      buttonId: z.string().min(1).max(120),
      label: z.string().trim().min(1).max(120),
    },
    annotations: { readOnlyHint: false },
  },
  async ({ file, source, buttonId, label }) => {
    const approval = await server.server.elicitInput({
      mode: "form",
      message: `Generate a patch for button "${buttonId}" in "${file}" with label "${label}"?`,
      requestedSchema: {
        type: "object",
        properties: {
          approved: {
            type: "boolean",
            description: "Approve generating this proposed patch",
          },
        },
        required: ["approved"],
      },
    });

    if (approval.action !== "accept" || approval.content?.approved !== true) {
      return {
        isError: true,
        content: [{ type: "text", text: "Patch approval was not granted." }],
      };
    }

    const diff = proposeButtonNamePatch(file, source, buttonId, label);

    return {
      content: [{ type: "text", text: diff }],
      structuredContent: { file, diff },
    };
  },
);
const transport = new StdioServerTransport();
await server.connect(transport);

console.error("HW2 MCP server đang chờ kết nối qua stdio");