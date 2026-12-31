# Project Rules

Project — Lab 6 — Homework 5 — Three-Tool MCP Dev Agent

## Project Structure

- Keep the project in `HW5/mcp-dev-agent/` and the MCP server entry point in `server.ts`.
- Keep one tool implementation per file under `tools/`. Use `scanEnvSecrets.ts`, `auditWcag.ts`, and `proposeA11yPatch.ts`.
- Keep the interactive patch approval check in `scripts/check-patch-approval.mjs`.
- Use strict TypeScript checks. Compile the server and tool modules into `dist/`.
- Commit `package-lock.json`. Keep `node_modules/`, `dist/`, temporary test files, and local files containing credentials out of Git.

## Local Setup and Environment

- Use Node.js 24 for the Windows setup verified in this project.
- From `HW5/mcp-dev-agent/`, install the locked dependencies, install Chromium headless for Playwright, and build the project.

  ```powershell
  npm.cmd ci
  npx.cmd playwright install chromium --only-shell
  npm.cmd run build
  ```

- Configure the MCP client to launch `node dist/server.js` directly over `stdio` from the project directory. The server uses its working directory as the root for scanning and patching files.
- Reserve standard output for MCP protocol messages. Send diagnostic logs to standard error.
- Use synthetic credentials in test fixtures. The server and the documented checks require no live API keys.

## MCP Tool and Permission Rules

| Tool | Required behavior | Permission |
| --- | --- | --- |
| `scan_env_secrets` | Scan supported `.env`, configuration, and source files. Return relative paths, line numbers, and finding types. | `readOnlyHint: true`. The agent may invoke it autonomously. |
| `audit_wcag_route` | Accept an HTTP or HTTPS URL. Use Playwright and Chromium to capture the page’s accessibility tree and report the implemented checks. | `readOnlyHint: true`. The agent may invoke it autonomously. |
| `propose_a11y_patch` | Preview one exact source replacement and apply it only after the user explicitly approves it. | `readOnlyHint: false` and `toolApproval: "user-approval"`. The host must require human approval. |

## Credential Scanning

- Keep scans within the configured project root. Skip dependency, build, and Git metadata directories.
- Scan supported text files and report files skipped because of the size limit.
- Check for common credential patterns, private key headers, and suspicious assignments. Restrict unquoted assignment values to supported configuration formats.
- Keep matched credential values out of tool results, logs, screenshots, and test reports.

## Accessibility Audit and Patching

- Inspect computed roles, accessible names, name sources, and heading levels in the Chromium accessibility tree. Check for unnamed buttons, missing form labels, placeholder-only form controls, and skipped heading levels.
- Close Chromium after each audit, including when navigation or inspection fails.
- Use a relative source path and a `before` snippet that occurs exactly once. Keep the patch target inside the project root.
- Show the target file, line, and exact before-and-after snippets in the approval prompt.
- Apply changes only after an explicit affirmative response from the MCP client's approval form. A decline, cancellation, or missing confirmation leaves the file unchanged.
- Recheck the target file before writing. If its contents changed after the preview, require a fresh proposal and approval.

## Verification and Submission

- Run `npm.cmd run build`. Verify the MCP connection with `initialize` and confirm that `tools/list` returns all three tools with the expected permission metadata.
- Test `scan_env_secrets` with synthetic hardcoded values, environment variable reads, and a function call. Verify the finding locations and confirm that the response omits the credential values.
- Test `audit_wcag_route` against both a local page with known issues and a correctly labeled comparison page. Record the findings for each page.
- Run both patch approval checks from the project directory.

  ```powershell
  node scripts/check-patch-approval.mjs decline
  node scripts/check-patch-approval.mjs approve
  ```

- Enter `n` in the decline check and verify `PASS: decline`. Enter `y` after reviewing the proposed change in the approval check and verify `PASS: approve`.
- Maintain `DECOMPOSITION.md` with the project scope, file responsibilities, tool contracts, and verification status.
- Maintain `AI_FAILURE_AUDIT.md` with three observed failures and their detection, causes, fixes, verification, and lessons.
- Record which fixtures and MCP client were used. Mark full WCAG 2.2 AA conformance and approval behavior in other MCP hosts as unverified until those checks are performed.