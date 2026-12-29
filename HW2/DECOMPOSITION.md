# Decomposition

Project — Lab 6 — Homework 2 — Custom Web-Dev MCP Server & QA Agent

## Scope

HW2 implements a TypeScript MCP server over stdio and a command-line QA agent. The server exposes three tools that scan project files for possible secrets, audit a local web route for accessibility issues, and propose a unified diff for a missing button label. The agent uses AI SDK's `ToolLoopAgent` with a 15-step limit. A patch request requires user approval at both the agent and MCP layers.

## File Responsibilities

| File | Responsibility |
| --- | --- |
| `HW2/package.json` and `package-lock.json` | Define the build and QA commands, declare dependencies, and record resolved versions. |
| `HW2/tsconfig.json` | Enables strict TypeScript and compiles the Node.js ES modules from `src/` into `dist/`. |
| `HW2/src/index.ts` | Registers the three MCP tools, validates their inputs with Zod, handles patch approval through MCP elicitation, and starts the stdio server. |
| `HW2/src/tools/scan-env-secrets.ts` | Uses the TypeScript AST to detect likely hardcoded secrets and regex to identify selected token and private-key patterns. Returns finding types and line numbers. |
| `HW2/src/tools/scan-project.ts` | Walks the server's working directory, runs the source scanners, and uses Git status to identify uncommitted `.env` files. Adds paths to the findings without exposing secret values. |
| `HW2/src/tools/audit-wcag-route.ts` | Opens a route on the local demo server with Chromium, captures the accessibility tree, and reports automated WCAG findings from axe. |
| `HW2/src/tools/propose-a11y-patch.ts` | Generates a unified diff that adds `aria-label` to a matching empty HTML button with an ID. |
| `HW2/src/qa-agent.ts` | Connects the agent to MCP, binds the three tools, manages approval and continuation, and tracks the cumulative 15-step limit. |
| `HW2/src/run-qa.ts` | Reads the task from the command line, prompts the user for approval, and prints the agent response and any approved diff. |
| `AGENTS.md` and `HW2/AI_FAILURE_AUDIT.md` | Document HW2 setup, operating rules, verification, and the three AI-assisted failures and their fixes. |

## MCP Tool Contracts

| Tool | Input and behavior |
| --- | --- |
| `scan_env_secrets` | Takes no arguments. Scans the MCP server's working directory and returns `{ count, findings }`. Each finding contains a relative file path, a finding type, and a line number when applicable. |
| `audit_wcag_route` | Takes `{ route }`, such as `{ "route": "/demo" }`, and opens it at `http://127.0.0.1:4173`. Returns `{ accessibilityTree, violations }`. Each violation includes a rule ID, impact, description, and target selectors. |
| `propose_a11y_patch` | Takes `{ file, source, buttonId, label }`. After MCP approval, returns `{ file, diff }` for the supported `button-name` case. A refused request returns a tool error without a diff. The tool generates the diff from the supplied source text. |

The agent asks for approval before calling `propose_a11y_patch`. Once the call reaches the MCP server, the server requests its own confirmation before generating the diff. MCP protocol messages use `stdout`, and server diagnostics use `stderr`.

## Implementation and Verification

1. Configure TypeScript and start the MCP server over stdio. The build passed, and a local MCP client connected and listed all three tools.
2. Test secret scanning with a synthetic key in source code, a fake token matching a regex pattern, and an uncommitted `.env` in a temporary Git repository. Each fixture returned the expected finding.
3. Start a local `/demo` fixture containing an empty button. Calling `audit_wcag_route` through MCP returned `heading "Route demo"` in the accessibility snapshot and the `button-name` violation.
4. Call `propose_a11y_patch` twice with the same fixture. Declining returned no diff. Approving returned a diff that added `aria-label="Save draft"`.
5. Run the QA agent with a simulated model and the real MCP server. The tests exercised all three tools and confirmed that declining at either approval prompt produced no patch. Approving both produced the expected diff.
6. Use a simulated model to repeat a read-only tool call. The agent stopped after 15 steps. A separate test confirmed that the same limit held across an approval continuation.

## Evidence Limits

Verification used local builds, terminal output, screenshots, user confirmations, and tests with a simulated model. A live OpenAI request was not tested because `OPENAI_API_KEY` was unavailable in the test environment. The accessibility fixture verifies selected automated checks. Full WCAG 2.2 AA conformance requires further review. The patch test covers the supported `button-name` case for an empty HTML button with an ID.