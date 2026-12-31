# AI Failure Audit

Project — Lab 6 — Homework 5 — Three-Tool MCP Dev Agent

## Failure 1 — The startup check waited for a message before any client connected

### Detection

The AI initially instructed the user to run `npm start` and wait for `MCP server is ready.` Review of the installed MCP SDK showed that the callback containing the log runs when a client opens an MCP connection.

### Cause

The AI placed the log inside the `serveStdio` server factory and assumed that launching the process would immediately call the factory.

### Fix

The AI removed the startup log and replaced the check with a real MCP `initialize` request over `stdio`.

### Verification

The TypeScript build succeeded. The server responded to `initialize` with the name `mcp-dev-agent` and version `1.0.0`.

### Lesson

Verify a `stdio` server by sending a protocol request and checking its response. A log emitted during connection setup can appear too late to serve as a process startup check.

## Failure 2 — The secret scanner flagged a function call as a hardcoded credential

### Detection

A test through MCP reported `const accessToken = getToken();` as a credential assignment. The test expected two findings for synthetic hardcoded values, but the scanner returned three.

### Cause

The scanner's regex accepted unquoted values in source code. It captured `getToken` from the function call and treated it as a literal credential.

### Fix

The AI restricted unquoted credential assignments to `.env` files and supported configuration formats. The scanner continued to check quoted assignments and known credential patterns.

### Verification

The same MCP test returned exactly two findings, at `.env` line 2 and `app.ts` line 3. The response excluded both synthetic credential values.

### Lesson

Test a secret scanner with both hardcoded values and ordinary ways of retrieving credentials, including environment variable reads and function calls. Check that the report gives developers enough information to find the issue without exposing the value.

## Failure 3 — The accessibility audit missed an input that only had placeholder text

### Detection

The test page included an unnamed button, an input with no label, an input with only a `placeholder`, and a heading jump from H1 to H3. The first audit reported three of the four expected findings and missed the placeholder-only input.

### Cause

The AI checked whether the input had a computed accessible name. Chromium used the placeholder as a fallback name, so the condition treated the input as labeled.

### Fix

The AI inspected the name sources in the Chromium accessibility tree. The audit now reports form controls that rely on placeholder text for their name, while recognizing names provided by a `<label>` or `aria-label`.

### Verification

The audit reported all four expected findings on the test page. A comparison page with properly labeled controls and consecutive heading levels produced zero findings.

### Lesson

Check where a computed accessible name comes from when testing for missing labels. Include fixtures that cover both placeholder-only inputs and labeled inputs that also have placeholders.

## Other validation

- The TypeScript build passed and the MCP server listed `scan_env_secrets`, `audit_wcag_route`, and `propose_a11y_patch`.
- Both audit tools advertised `readOnlyHint: true`. The patch tool advertised `readOnlyHint: false` and `toolApproval: "user-approval"`.
- The decline check returned `PASS: decline` and verified that the temporary HTML file kept the original `<button></button>`.
- The user ran the approval check and confirmed `PASS: approve`. The check verifies that the temporary button gains `aria-label="Save"` after approval.
- The credential scanner was tested with synthetic values. No real API key was needed.

## Evidence limits

The tests used local fixtures and a temporary HTML file. The approval flow was exercised through the project's terminal check, which advertises MCP form support. Approval behavior in other MCP hosts remains unverified.

The accessibility audit covered missing accessible names, placeholder-only form controls, and skipped heading levels. Full WCAG 2.2 AA conformance was not assessed.