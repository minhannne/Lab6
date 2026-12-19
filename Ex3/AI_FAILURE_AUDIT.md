# AI Failure Audit

Project — Lab 6 — Ex3 — Custom MCP Server and Agentic QA with MCP SDK v2, Gemini, Playwright MCP & Chrome DevTools MCP

## Failure 1 — The Inspector walkthrough referred to a Connect button that was not visible

### Detection

The AI told the user to click Connect in MCP Inspector. The user shared a screenshot of Inspector v2.13.0 showing a gray switch beside `Disconnected` on the `node` server card and asked which control to use.

### Cause

The walkthrough used the Connect label from the SDK guide without accounting for the controls in the user's version of Inspector.

### Fix

The AI pointed to the switch beside `Disconnected` and explained that the status would change to `Connected` after the server started.

### Verification

The next screenshot showed `Connected`, the server name `ex3-web-dev`, and a successful `TOOLS/LIST` request. The user then confirmed that `check_component_name` accepted `LoginForm` and returned the expected tool error for `loginForm`.

### Lesson

Use the visible controls in the user's Inspector version when giving UI instructions. Confirm the connection by checking both its status and a successful tool request.

## Failure 2 — The first Inspector test did not verify the required MCP protocol revision

### Detection

The Inspector screenshot showed `MCP 2025-11-25`, while the exercise specified `2026-07-28`. The tool calls succeeded under the protocol revision shown in Inspector.

### Cause

The initial walkthrough verified tool behavior through Inspector without checking the negotiated protocol revision. Installing the v2 SDK and connecting successfully left that requirement unverified.

### Fix

The AI added `verify-stdio.js` using the v2 MCP client. The script pinned `2026-07-28`, checked that the connection used the modern protocol era, and called `check_component_name`. A separate `verify-http.js` script pinned the same revision for Streamable HTTP.

### Verification

The user confirmed that the stdio check succeeded. The user also confirmed both expected HTTP results: an unapproved Origin received HTTP 403, and a client pinned to `2026-07-28` successfully called `check_component_name`.

### Lesson

Check the negotiated revision separately from the SDK package version. Pin the required revision in a protocol test so the test fails if that revision cannot be negotiated.

## Failure 3 — The HTTP server could not start after the server factory was split into a separate file

### Detection

Running `node .\http.js` stopped with `ERR_MODULE_NOT_FOUND`. Node reported that it could not find `C:\Lab6\Ex3\server.js`, which `http.js` imported as `./server.js`.

### Cause

The walkthrough asked the user to move `createServer` into a shared module before starting HTTP. At startup, Node could not resolve the module at the requested path. The log established the missing import target. The exact reason the file was absent at that path was unconfirmed.

### Fix

The AI showed how to check for `server.js` or an accidental `server.js.txt` name and supplied the complete contents of `server.js`. The module exported `createServer` for use by both `index.js` and `http.js`.

### Verification

The user confirmed that the HTTP server printed its listening message for `http://127.0.0.1:3001/mcp`. The subsequent HTTP test confirmed that the server accepted a tool call and blocked an unapproved Origin.

### Lesson

When a refactor introduces a local import, provide the complete new module and its destination. Verify that the file exists at the import path before starting the entry point.

## Other validation

- Playwright MCP initially reported an icon-only submit button with no accessible name. After the approved patch, the snapshot showed `button "Đăng nhập"`.
- The user confirmed that denying the patch preserved the HTML file hash and approving it printed `Patch applied to components/LoginForm.html.`
- Chrome DevTools MCP measured a local LCP of 119 ms in Inspector. The later automated QA run reported LCP of 83 ms, HTTP 200 for `/demo`, a separate HTTP 404 for `/favicon.ico`, and a missing `autocomplete` attribute.
- The final QA agent called Playwright MCP, `read_component`, and Chrome DevTools MCP in the same run. The Google GenAI verification script separately printed a successful `read_component` call over Streamable HTTP.

## Evidence limits

Testing used the local demo at `127.0.0.1`. The audit draws on screenshots, terminal output, and user confirmations from the walkthrough. The LCP readings came from separate local runs and do not establish a performance improvement. INP was not measured. The Google GenAI check used a local Node client connected to the loopback MCP endpoint.