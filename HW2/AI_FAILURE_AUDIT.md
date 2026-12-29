# AI Failure Audit

Project — Lab 6 — Homework 2 — Custom Web-Dev MCP Server & QA Agent

## Failure 1 — The TypeScript installation did not expose the Compiler API used by the scanner

### Detection

Running `npm.cmd run build` reported nine errors in `src/tools/scan-env-secrets.ts`. The terminal output referenced `typescript/lib/version`, and VS Code flagged calls such as `ts.forEachChild(...)`.

### Cause

The AI's setup instructions installed TypeScript without pinning a version. That was enough for the initial build check, but the scanner also imports TypeScript at runtime and needs Compiler API functions such as `createSourceFile` and `forEachChild`. The original installed version was not recorded in the available output.

### Fix

From `HW2`, the user ran `npm.cmd install --save-prod --save-exact typescript@5.9.3`. This pinned a working version and moved TypeScript to `dependencies` because the scanner uses it at runtime.

### Verification

The user confirmed that the build passed. The AST smoke test returned exactly one `hardcoded-secret` finding for a fake key on line 1. It did not flag the value read from `process.env` on line 2.

### Lesson

When application code imports a compiler package at runtime, pin a compatible version and test the actual API calls early. A passing build for a starter file only confirms that the compiler can run.

## Failure 2 — The project scanner could not import `SecretFinding`

### Detection

VS Code underlined `SecretFinding` in the import from `./scan-env-secrets.js` in `src/tools/scan-project.ts`. The functions imported from the same module were not underlined.

### Cause

The replacement for `scan-project.ts` depended on `SecretFinding` being exported from `scan-env-secrets.ts`. The AI provided the replacement file separately from the companion export change, so that dependency was easy to miss.

### Fix

The user changed `type SecretFinding` to `export type SecretFinding` in `src/tools/scan-env-secrets.ts` and kept the type-only import in `scan-project.ts`.

### Verification

The user reran the build and the Git fixture test. The test returned `[ { file: '.env', kind: 'uncommitted-env-file' } ]` for an empty, untracked `.env` file.

### Lesson

When an edit adds an import across files, include the matching export change in the same set of instructions. Build before testing the feature that depends on it.

## Failure 3 — The WCAG smoke test created the wrong Playwright context

### Detection

The accessibility smoke test reached `AxeBuilder.analyze()` and threw `Error: Please use browser.newContext()`. The stack trace showed that axe tried to open a page while finishing the scan.

### Cause

The AI's test used `browser.newPage()`, which creates a page with an implicit context intended for that single page. Axe needed to open another page in the same context to finish the analysis.

### Fix

The user replaced `browser.newPage()` with `const context = await browser.newContext()` followed by `const page = await context.newPage()` in the smoke test. The route tool also uses an explicit browser context.

### Verification

The corrected test returned `heading "Demo" [level=1]` in the accessibility snapshot and `button-name` in the violations list. A later MCP test returned `heading "Route demo"` and the same violation for `/demo`.

### Lesson

Once a library is added to a browser workflow, test its full operation. The earlier Playwright check proved that Chromium could read an accessibility snapshot. Running axe exposed the separate requirement for an explicit browser context.

## Other validation

- A stdio MCP client called `scan_env_secrets` successfully and received a structured report. Separate fixture tests confirmed that the AST, regex, and `.env` checks reported the expected findings.
- The direct MCP approval test confirmed that declining `propose_a11y_patch` returned no diff. Accepting returned a unified diff that added `aria-label="Save draft"` to the sample button.
- The agent build passed. Tests with a simulated model and the real MCP server exercised all three tools. Declining at either the agent or MCP approval prompt produced no patch. Approving both returned the expected diff.
- A repeated read-only tool test confirmed the 15-step limit. A separate test confirmed that the same limit held when the agent resumed after an approval prompt.

## Evidence limits

This audit draws on terminal output, screenshots, user confirmations, and local smoke tests. No live OpenAI request was tested because `OPENAI_API_KEY` was unavailable in the test environment. The accessibility tests covered an automated check on a local fixture and do not establish full WCAG 2.2 AA conformance. Patch verification covered the supported `button-name` case for an empty HTML button with an ID.