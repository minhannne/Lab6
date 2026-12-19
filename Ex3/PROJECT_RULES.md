# Project Rules

Project — Lab 6 — Ex3 — Custom MCP Server and Agentic QA with MCP SDK v2, Gemini, Playwright MCP & Chrome DevTools MCP

## Project Structure

- Keep the Ex3 Node.js project at the `Ex3` root. Use ES modules with `"type": "module"` in `package.json`.
- Define and register MCP tools in `server.js`. Keep the stdio entry point in `index.js` and the Streamable HTTP entry point in `http.js`. Both entry points use the same `createServer` factory.
- Keep the demo form in `components/LoginForm.html`. Serve that file at `/demo` and use it as the source for `read_component`.
- Keep the QA loop in `qa-agent.js`, the Playwright MCP integration in `playwright-qa.js`, and the Chrome DevTools MCP integration in `devtools-qa.js`.
- Keep `verify-stdio.js`, `verify-http.js`, `verify-genai-mcp.js`, `PROJECT_RULES.md`, and `AI_FAILURE_AUDIT.md` at the `Ex3` root. Commit `package-lock.json` and exclude `node_modules/` and files containing credentials from Git.

## Local Setup and Environment

- Install dependencies from `Ex3` with `npm ci` when the lockfile is present.
- Run `node .\http.js` from `Ex3` and leave it running while testing the Streamable HTTP endpoint or the QA agent. Open the demo at `http://127.0.0.1:3001/demo`.
- Set `GOOGLE_GENERATIVE_AI_API_KEY` in the current PowerShell session before running the Gemini scripts. Use masked input and keep the key out of source files, screenshots, terminal output, and Git.
- Use `gemini-3.5-flash-lite` for the verified local workflow. Reuse the same API key for `qa-agent.js` and `verify-genai-mcp.js`.

## MCP Tools and Transports

- Use `@modelcontextprotocol/server` and `@modelcontextprotocol/client` v2. Import Zod schemas from `zod/v4`.
- Register tools with `server.registerTool` and provide a description, input schema, output schema, and handler. Return successful structured results that match the declared output schema.
- Keep `read_component` limited to `LoginForm` and its fixed file path. Return `isError: true` with a text message for expected failures, such as a missing source file.
- Use `serveStdio` for the stdio entry point. Reserve stdout for JSON-RPC messages and send server logs and diagnostics to stderr.
- Bind HTTP to `127.0.0.1:3001` and mount MCP at `/mcp`. Require the exact `Host` value `127.0.0.1:3001`. If an `Origin` header is present, require `http://127.0.0.1:3001`. Return HTTP 403 when either check fails.
- Pin protocol revision `2026-07-28` in the verification scripts. Check the negotiated revision separately from the installed SDK version or a successful Inspector connection.

## QA Agent and Patch Approval

- Run QA with `ToolLoopAgent` and limit the workflow to 20 steps. If a run continues after approval, use only the remaining step budget.
- Use Playwright MCP to navigate to `/demo` and capture the accessibility snapshot. Check the submit button's accessible name in the snapshot and compare it with the HTML returned by `read_component`.
- Use Chrome DevTools MCP to check console messages, network requests, and a local performance trace. Use the page ID returned for the demo tab. Record LCP from the trace and mark INP as unmeasured when the run has no interaction data.
- Configure `toolApproval: { applyPatch: 'user-approval' }`. Show the file path and the before-and-after HTML in the terminal. Execute the patch only after the user types `approve`. Treat `deny` and other responses as cancellation.
- Restrict `applyPatch` to the expected submit button in `components/LoginForm.html`. Before writing, verify that the current file matches the source reviewed by the agent and that the original button appears exactly once.
- Use `@google/genai` with `mcpToTool` in `verify-genai-mcp.js` to verify a read-only Gemini tool call over the local Streamable HTTP endpoint.

## Accessibility and Forms

- Use a native form, a labeled Email input, and a native submit button.
- Give the icon-only submit button the accessible name `Đăng nhập`. Keep the decorative arrow hidden from assistive technology with `aria-hidden="true"`.
- Verify accessibility changes in a fresh Playwright snapshot after reloading `/demo`.

## Verification and Submission

- Run `node .\verify-stdio.js` to confirm that `check_component_name` works over MCP `2026-07-28`.
- With `http.js` running, run `node .\verify-http.js` to verify HTTP 403 for an unapproved Origin and a successful tool call through `/mcp`.
- Verify the invalid component-name case in Inspector. The tool should return its expected error and the server should stay connected.
- In the patch approval test, compare the HTML file hash before and after denial. Approve the patch in a separate run, then reload the demo and verify `button "Đăng nhập"` in the Playwright snapshot.
- Run `node .\qa-agent.js` to verify that the agent calls Playwright MCP, `read_component`, and Chrome DevTools MCP. Check the reported button name, console findings, HTTP status, and observed LCP.
- Run `node .\verify-genai-mcp.js` and check that Gemini calls `read_component` and reports the button's `aria-label`.
- Record the three walkthrough failures, their fixes, and the observed results in `AI_FAILURE_AUDIT.md`. Identify results supplied by the user and metrics that were not measured.