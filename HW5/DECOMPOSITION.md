# Decomposition

Project — Lab 6 — Homework 5 — Three-Tool MCP Dev Agent

## Scope

HW5 implements a TypeScript server using MCP SDK v2. An MCP client connects over `stdio` to scan local source and configuration files for possible exposed credentials, audit a web route through Chromium’s accessibility tree, or request an accessibility change to a source file.

The scanner and route audit are read-only tools. The patch tool previews one exact source replacement and requests explicit user approval before writing. The server uses its working directory as the root for file operations.

## File Responsibilities

| File | Responsibility |
| --- | --- |
| `package.json` | Defines the project dependencies and the `build` and `start` commands. |
| `package-lock.json` | Records the resolved npm dependency versions. |
| `tsconfig.json` | Enables strict TypeScript checks and compiles the server and tools into `dist/`. |
| `server.ts` | Creates the MCP server, registers the three tools, and serves MCP requests over `stdio`. |
| `tools/scanEnvSecrets.ts` | Scans supported `.env`, configuration, and source files for possible exposed credentials. Reports relative paths, line numbers, and finding types. |
| `tools/auditWcag.ts` | Opens a route in Chromium headless through Playwright, captures the accessibility tree, and checks for naming and heading issues. |
| `tools/proposeA11yPatch.ts` | Validates a proposed source replacement, requests approval from the MCP client, and rechecks the file before applying the approved edit. |
| `scripts/check-patch-approval.mjs` | Runs an interactive approval or decline check against a temporary HTML file and verifies the resulting file content. |
| `AI_FAILURE_AUDIT.md` | Records the three observed AI failures, their fixes, and the verification results. |

## Tool Contracts

| Tool | Input and behavior | Permission |
| --- | --- | --- |
| `scan_env_secrets` | Takes an empty arguments object. Uses regex to scan supported files under the server’s working directory and returns scan counts and finding locations. Credential values are omitted from the result. | `readOnlyHint: true`. Autonomous calls are permitted. |
| `audit_wcag_route` | Takes an HTTP or HTTPS `url`. Captures Chromium’s accessibility tree and reports unnamed buttons, form controls with missing labels or placeholder-only names, and skipped heading levels. Returns the snapshot node count and findings. | `readOnlyHint: true`. Autonomous calls are permitted. |
| `propose_a11y_patch` | Takes a relative `path`, an exact `before` snippet, and an `after` snippet. The original snippet must occur exactly once. The approval prompt shows the target file, line, and proposed replacement. The tool checks that the file still matches the reviewed version before writing. | `readOnlyHint: false`. `toolApproval: "user-approval"`. Requires explicit approval before applying the edit. |

## Implementation and Verification

1. Initialize the TypeScript project, install MCP SDK v2 and Zod, and connect the server over `stdio`. Verify that an MCP `initialize` request returns the server name and version.

2. Register the credential scanner. Call it through MCP with synthetic credentials in `.env` and TypeScript fixtures. Check that the two expected findings include the correct line numbers and omit both credential values.

3. Register the route audit and connect Playwright to Chromium’s accessibility tree. Test a local route containing four expected findings and a comparison route containing correctly labeled controls and consecutive headings.

4. Register the patch tool and connect its approval request to the MCP client. Verify that the decline scenario preserves the temporary file. Run the approval scenario and confirm that the approved `aria-label` appears in the file.

## Delivery Status

| Deliverable | Status |
| --- | --- |
| TypeScript build | Passed with `npm run build`. |
| MCP server and tool registration | Verified through `initialize` and `tools/list`. All three expected tools were listed. |
| Credential scan | Returned the two expected findings with synthetic values excluded. |
| Accessibility audit | Returned four expected findings on the issue route and zero on the comparison route. |
| Patch decline | `PASS: decline`. The temporary file retained the original button. |
| Patch approval | The user confirmed `PASS: approve`. The check verified that the button gained `aria-label="Save"`. |
| Full WCAG 2.2 AA conformance | Not assessed. |

## Evidence Limits

The scanner was tested on local fixtures with synthetic credentials. Its regex rules cover supported file types and credential patterns. The results establish behavior for the tested examples.

The accessibility audit was verified on two local routes in headless Chromium. Its findings cover the rules implemented for names, labels, and heading order.

The patch checks used a temporary HTML file and the project’s terminal client. They verified the refusal and approval paths for one exact replacement. Approval behavior in other MCP hosts remains unverified.