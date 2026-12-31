# AI Failure Audit

Project — Lab 6 — Homework 3 — Man Dan FC Streak Tracker, CI/CD & Observability

## Failure 1 — The setup instructions repeated an already completed installation

### Detection

After creating the Vite project, the terminal showed `Install with npm and start now?` set to Yes. npm reported `added 210 packages`.

The AI then instructed the user to run `npm.cmd install` again.

### Cause

The AI assumed that Vite had only scaffolded the project. It had not checked whether the interactive setup had already installed dependencies and started the server.

### Fix

The user skipped the redundant installation. The AI instructed the user to check the terminal for the Vite `Local` URL and run `npm.cmd run dev` only if the server was stopped.

### Verification

The dashboard opened successfully in the browser. The user later confirmed that the Man Dan FC Tracker displayed the sample results.

### Lesson

Check the output of interactive setup commands before recommending the next command. Repeating installation can waste time and may change the dependency state.

## Failure 2 — Playwright tried to start a second Vite server

### Detection

Running `npx.cmd playwright test` failed during web server startup.

The terminal reported:

`Found another Vite dev process for this project at http://localhost:5173/`

Vite also reported the `vite:command-lock` plugin and suggested `--bypass-lock`.

### Cause

The AI configured Playwright to start Vite on port 4173 while the development server from an earlier step was still running on port 5173.

The installed Vite version detected another server for the same project and blocked the second process.

### Fix

The user pressed Ctrl+C in the terminal running the development server. Playwright was then run again using the existing `playwright.config.ts`.

### Verification

The user confirmed that Playwright completed successfully with `1 passed`.

The end-to-end test verified that the losing streak changed from 2 to 0 after the mocked latest result changed from loss to draw.

### Lesson

When a test runner starts its own server, check how the installed development server handles concurrent processes. Different ports alone may not permit two servers for the same project.

## Failure 3 — Sentry telemetry was assumed to be configured before checking the environment

### Detection

The user opened the browser Network panel and filtered requests by `envelope`. No matching requests appeared.

A local check found only `.env.example` in the project root. Vite's environment loader reported that `VITE_SENTRY_DSN` was not configured.

### Cause

The Sentry initialization code only enables the SDK when `VITE_SENTRY_DSN` is present.

The AI had provided setup instructions but had not verified that the user had created `.env.local` and restarted Vite after adding the DSN.

### Fix

The user created a React project in Sentry, copied its DSN, and added it to `.env.local` using the `VITE_SENTRY_DSN` variable.

The user restarted Vite so it could load the new environment value.

### Verification

The browser Network panel showed Sentry `envelope` requests returning HTTP 200.

A separate local Chromium smoke test confirmed that the SDK generated payload fields for LCP, INP, and CLS under controlled interactions and layout shifts.

The local test intercepted telemetry requests to inspect their contents. The Sentry dashboard had not yet been confirmed to display all three metrics.

### Lesson

Verify environment configuration and actual telemetry separately. A working SDK import alone does not confirm that the application is sending useful performance data.

## Other validation

- The production build completed successfully with `npm.cmd run build`.
- TypeScript and ESLint checks passed.
- The user confirmed five passing Vitest tests and one passing Playwright test.
- Lighthouse Accessibility scored 100/100 on the local production build.
- A Chromium keyboard check found zero interactive elements on the current dashboard. The page contained an h1 and an h2.
- Sentry HTTP 200 responses were observed in the user's browser.

## Evidence limits

This audit uses terminal output, user screenshots, user confirmations, and local browser checks.

The Lighthouse score covers automated accessibility checks and does not establish full WCAG 2.2 AA conformance.

The INP and CLS checks used controlled browser interactions. The reported values describe the local test conditions.

GitHub Actions execution and the public deployment URL were not verified as part of the checks documented here.