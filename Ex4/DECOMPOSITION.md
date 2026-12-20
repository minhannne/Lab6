# Decomposition

Project — Lab 6 — Ex4 — Sprint 3 Web-Dev Audit & QA with MCP SDK v2 and Playwright MCP

## Scope

Ex4 implements a read-only TypeScript MCP server over stdio. The server uses MCP SDK v2 and Zod v4 to expose two tools. One scans project files for potential secret leaks. The other checks JSX and TSX for clickable divs and buttons without a detectable accessible name. Playwright MCP inspects the accessibility tree of the running Sprint 1 Social Feed in `Ex1`. Vitest, Playwright E2E, ESLint, and TypeScript provide the verification checks.

## File Responsibilities

| File | Responsibility |
| --- | --- |
| `AGENTS.md` (repo root) | Defines setup commands, coding rules, the Ex4 scope, and PR checks. |
| `.github/workflows/ex4-ci.yml` | Runs type checking, ESLint, Vitest, and Playwright E2E. Starts the Ex1 frontend and backend for E2E. |
| `Ex4/package.json` and `package-lock.json` | Define npm scripts and dependencies and record resolved versions. |
| `Ex4/tsconfig.json` and `eslint.config.mjs` | Configure strict TypeScript and lint rules. |
| `Ex4/src/index.ts` | Starts the MCP server over stdio and writes diagnostics to stderr. |
| `Ex4/src/server.ts` | Creates the MCP server, registers `check_env_leaks`, and calls the WCAG tool registration function. |
| `Ex4/src/env-leak-rules.ts` | Detects likely hardcoded secrets and Heroku URLs in source text. |
| `Ex4/src/scan-env-leaks.ts` | Walks project files and checks whether Git ignores local environment files. |
| `Ex4/src/wcag-button-rules.ts` | Uses the TypeScript parser to check JSX and TSX for the two button rules. |
| `Ex4/src/wcag-tool.ts` | Registers `audit_wcag_buttons`, scans component files, and formats the tool result. |
| `Ex4/tests/` | Covers server creation and verifies that startup logs stay off stdout. |
| `Ex4/playwright.config.ts` and `e2e/social-feed.e2e.ts` | Run a headless Chromium test that signs in, publishes a unique post, and verifies its appearance. |
| `AI_FAILURE_AUDIT.md` | Records the three walkthrough failures, fixes, and verification evidence. |

## MCP Contracts

| Transport or tool | Input and behavior |
| --- | --- |
| stdio via `node dist/index.js` | Reads MCP requests from stdin and writes protocol messages to stdout. Diagnostics go to stderr. |
| `check_env_leaks` | Accepts `{ "dir": "Ex1" }`. Reports likely hardcoded secrets, Heroku URLs, and unignored environment files. Findings include the relative file path, kind, and line when applicable. Secret values are excluded from the result. |
| `audit_wcag_buttons` | Accepts `{ "dir": "Ex1" }`. Reports `clickable_div` and `unlabelled_button` findings with relative file paths and line numbers. |

Both tools restrict scan targets to the repository. Each handler returns a text summary and `structuredContent` containing `status`, `message`, and `findings`. Findings and scan failures set `isError: true`.

## Implementation and Verification

1. From `Ex4`, run `npm run typecheck`, `npm run lint`, `npm run test`, and `npm run build`.
2. Call both tools with MCP Inspector. The synthetic key produced one `hardcoded_secret` finding. The JSX fixture produced one `clickable_div` and one `unlabelled_button` finding. Both results included `isError: true`.
3. Start the Ex1 frontend on port `5173` and backend on port `3001`. With the test account configured in the environment, run `npx playwright test --reporter=list` from `Ex4`.
4. Use Playwright MCP to open the Social Feed, sign in with the test account, and run `browser_snapshot`. The snapshot showed `heading "Bảng tin"`, `textbox "Nội dung"`, `button "Ảnh đính kèm"`, and `button "Đăng bài"`.

## Evidence Limits

The MCP tool calls used synthetic fixtures. The static checks cover selected source patterns, and the live snapshot covers one signed-in state of the local Social Feed. The snapshot recorded one console error and one warning. Their details were unavailable. GitHub Actions passed for the Exercise 3.1 commit. The Sprint 3 changes passed the local verification suite. Streamable HTTP, an autonomous tool loop, and a patch-approval workflow were outside the verified Ex4 scope.