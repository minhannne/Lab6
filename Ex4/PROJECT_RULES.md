# Project Rules

Project — Lab 6 — Ex4 — Sprint 3 Web-Dev Audit & QA with MCP SDK v2 and Playwright MCP

## Project Structure

- Keep the TypeScript project in `Ex4/` and use ES modules. Keep TypeScript strict mode enabled.
- Keep the stdio entry point in `src/index.ts` and the MCP server factory in `src/server.ts`. Keep source scanning and JSX rules in their respective modules under `src/`.
- Keep Vitest tests in `tests/` and Playwright tests in `e2e/`. Keep `AGENTS.md` and `.github/workflows/ex4-ci.yml` at their repository-level locations.
- Commit `package-lock.json`. Keep dependencies, build output, generated test reports, and local credential files out of Git.

## Local Setup and Environment

- From `Ex4`, run `npm ci`. Run `npx playwright install chromium` to prepare the browser for local E2E tests.
- Start the Social Feed frontend with `npm run dev` from `Ex1`. Start the backend with `node server.mjs` from `Ex1/server`. Keep both running for browser checks. The expected local ports are `5173` and `3001`.
- Use a dedicated test account. Set `E2E_EMAIL` and `E2E_PASSWORD` in the current terminal for local testing. Keep local environment files and raw test reports containing credentials out of commits and submissions.
- Configure GitHub Actions with `EX1_FRONTEND_ENV`, `EX1_BACKEND_ENV`, `E2E_EMAIL`, and `E2E_PASSWORD` from repository secrets.

## MCP Tools and Transport

- Use `@modelcontextprotocol/server` v2 with schemas imported from `zod/v4`. Register both tools with `server.registerTool()`.
- Keep the input shape for both tools as `{ dir: string }`. Resolve relative paths from the repository root and restrict scans to repository directories.
- Keep the tools read-only. Use synthetic credentials when creating secret-detection fixtures. Report the finding type and location without exposing the credential value.
- Return a text summary and `structuredContent` with `status`, `message`, and `findings`. Set `isError: true` when a scan finds issues or fails.
- Start the server with `node dist/index.js` after building. Reserve stdout for JSON-RPC and write diagnostics to stderr.

## Accessibility and Browser Checks

- Use native buttons for button actions and give them an accessible name. Visible text can supply the name. Give icon-only buttons an explicit accessible name.
- Use `audit_wcag_buttons` to check JSX and TSX for clickable divs and potentially unnamed buttons.
- Use Playwright MCP to inspect the signed-in Social Feed with `browser_snapshot`. Check that the feed heading, content textbox, attachment control, and publish button have recognizable roles and names.
- Use the Playwright E2E test to verify that a fresh browser session can open the login form, sign in, publish a unique post, and see that post in the feed.

## Verification and Submission

- Run `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build`, and `npx playwright test --reporter=list` from `Ex4`.
- Call both custom tools through MCP Inspector with deliberate defects. Check the structured findings and the `isError: true` flag.
- Before merging, require all four GitHub Actions checks to pass for the commit under review.
- Document the project structure in `DECOMPOSITION.md` and the three walkthrough failures in `AI_FAILURE_AUDIT.md`. Record what was verified locally and what was verified on GitHub.