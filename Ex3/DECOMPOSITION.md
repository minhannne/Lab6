# Decomposition

Project — Lab 6 — Ex3 — Custom MCP Server and Agentic QA with MCP SDK v2, Gemini, Playwright MCP & Chrome DevTools MCP

## Scope

Ex3 combines the custom MCP server and agentic QA tasks. The server registers developer tools with MCP SDK v2 and Zod v4, exposes them over stdio and Streamable HTTP, and serves a local login form at `/demo`.

A Gemini-backed `ToolLoopAgent` uses Playwright MCP to inspect the form's accessibility tree, reads the corresponding HTML through the custom MCP server, and uses Chrome DevTools MCP to inspect console messages, network requests, and load performance. The agent can propose a targeted HTML patch. The developer reviews the patch in the terminal before any write. A separate script verifies that the Google GenAI SDK can call the custom MCP server over Streamable HTTP.

## File Responsibilities

| File | Responsibility |
| --- | --- |
| `package.json` | Configures ES modules and declares npm dependencies. |
| `package-lock.json` | Records the resolved dependency versions. |
| `server.js` | Defines the shared MCP server factory. Registers `check_component_name` and `read_component` with Zod input and output schemas. |
| `index.js` | Runs the shared MCP server over stdio. |
| `http.js` | Binds to `127.0.0.1:3001`, checks Host and Origin, mounts Streamable HTTP at `/mcp`, and serves the demo at `/demo`. |
| `components/LoginForm.html` | Provides the HTML served by `/demo` and read by `read_component`. |
| `playwright-qa.js` | Starts Playwright MCP over stdio, opens the demo, captures an accessibility snapshot, and closes the MCP client. |
| `devtools-qa.js` | Starts Chrome DevTools MCP over stdio, identifies the demo tab, and collects console messages, network requests, and a performance trace. |
| `qa-agent.js` | Runs the Gemini QA loop, exposes the inspection tools, displays the proposed patch, and handles terminal approval or denial. |
| `verify-stdio.js` | Pins MCP `2026-07-28` and checks `check_component_name` over stdio. |
| `verify-http.js` | Checks that an unapproved Origin receives HTTP 403 and verifies a tool call over Streamable HTTP using MCP `2026-07-28`. |
| `verify-genai-mcp.js` | Uses `@google/genai` and `mcpToTool` to verify a successful `read_component` call over Streamable HTTP. |
| `PROJECT_RULES.md` | Records the project conventions, transport rules, approval behavior, and verification checks. |
| `AI_FAILURE_AUDIT.md` | Records three walkthrough failures, their fixes, and the available verification evidence. |

## HTTP and MCP Contracts

| Endpoint, transport, or tool | Output and behavior |
| --- | --- |
| stdio via `node .\index.js` | Accepts MCP requests on stdin and writes protocol frames to stdout. Diagnostics go to stderr. |
| `/mcp` at `http://127.0.0.1:3001/mcp` | Handles Streamable HTTP requests. Requires the exact Host `127.0.0.1:3001`. If an Origin header is present, it must be `http://127.0.0.1:3001`. A mismatch receives HTTP 403. |
| `GET /demo` | Serves `components/LoginForm.html` as HTML. Returns HTTP 200 on success or HTTP 500 if the file cannot be read. |
| `check_component_name` with `{ "name": "LoginForm" }` | Returns structured content with `name` and `valid: true` for a name that starts with an uppercase ASCII letter and contains only ASCII letters or digits. An invalid name such as `loginForm` returns an MCP tool error. |
| `read_component` with `{ "name": "LoginForm" }` | Returns the component HTML as text and structured content with `name` and `source`. A file read failure returns an MCP tool error. |
| Agent tool `applyPatch` with `{ "component": "LoginForm" }` | Adds `aria-label="Đăng nhập"` to the icon-only submit button after explicit terminal approval. Before writing, it checks that the file still matches the reviewed source and that the original button occurs exactly once. |

## QA and Patch Lifecycle

1. Start `http.js` and open the demo at `http://127.0.0.1:3001/demo`.
2. Run `qa-agent.js` with the Gemini API key set in the current PowerShell session. The agent connects to the custom MCP server over Streamable HTTP and limits the workflow to 20 steps, including any steps used after approval.
3. The agent calls `inspect_login_accessibility` to take a Playwright snapshot and calls `read_component` to compare the browser result with the source HTML.
4. The agent calls `inspect_login_runtime` to collect console messages, network requests, and a load trace through Chrome DevTools MCP.
5. If the submit button lacks an accessible name, the agent requests `applyPatch`. The terminal prints the proposed change and prompts the developer. Entering `deny` ends the run without writing. Entering `approve` lets the SDK continue with the approved tool call.
6. After an approved patch, reload `/demo` and take a fresh Playwright snapshot. The expected result is `button "Đăng nhập"`.

## Accessibility and Runtime Checks

- The demo uses a native form with a labeled Email field and a submit button.
- The original icon-only button displayed an arrow but had no accessible name. The approved patch added `aria-label="Đăng nhập"` while keeping the arrow hidden from assistive technology with `aria-hidden="true"`.
- The final automated run reported HTTP 200 for `/demo`. It also reported a separate HTTP 404 for `/favicon.ico` and a missing `autocomplete` attribute.
- Chrome DevTools MCP measured LCP at 119 ms in the Inspector run and 83 ms in the automated QA run. Both readings describe local page loads.

## Implementation and Verification

1. From `Ex3`, run `node .\verify-stdio.js` and verify that `check_component_name` returns `valid: true` over MCP `2026-07-28`.
2. Start the HTTP server with `node .\http.js`. In a second terminal, run `node .\verify-http.js` and verify both the HTTP 403 check and the successful MCP tool call.
3. With the original icon-only button in the demo, run the patch approval test. Deny the first request and compare the HTML file hash before and after the run. On a separate run, approve the patch and check for the `Patch applied` message.
4. After the patch, run `node .\qa-agent.js` and confirm that it calls the Playwright, source-reading, and DevTools tools. Check the reported button name, console findings, HTTP status, and observed LCP.
5. Run `node .\verify-genai-mcp.js`. Confirm that the SDK calls `read_component` and reports `aria-label="Đăng nhập"`.

## Evidence Limits

Verification used a local demo and relied on screenshots, terminal output, and user confirmations from the walkthrough. Playwright verified the submit button's accessible name. A full WCAG audit was outside the tested scope. The LCP readings came from separate runs and do not establish a performance improvement. INP was not measured.

The Google GenAI check used a Node client connected to the loopback Streamable HTTP endpoint. A cloud-hosted MCP endpoint was not tested.