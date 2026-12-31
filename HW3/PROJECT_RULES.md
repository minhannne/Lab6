# Project Rules

Project — Lab 6 — Homework 3 — Man Dan FC Streak Tracker, CI/CD & Observability

## Project Structure

- Keep the React application in `src/App.tsx` and the entry point in `src/main.tsx`.
- Keep losing-streak logic in `src/streak.ts` and unit tests in `src/streak.test.ts`.
- Keep sample tracker data in `public/tracker.json`.
- Keep Sentry initialization in `src/lib/observability.ts`.
- Keep Playwright tests under `e2e/` and configuration in `playwright.config.ts`.
- Keep the CI workflow in `.github/workflows/ci.yml` at the repository root.
- Use TypeScript with strict checks and follow the ESLint configuration.
- Commit `package-lock.json`. Exclude `node_modules/`, `dist/`, Playwright test artifacts, and local environment files from Git.

## Local Setup and Environment

- Run the following commands from `HW3/` with Node.js 24 installed.

  ```powershell
  npm.cmd ci
  npm.cmd run dev
  ```

- Open the local URL printed by Vite to view the dashboard.
- Copy `.env.example` to `.env.local` and set `VITE_SENTRY_DSN` to the project's public Sentry DSN.
- Restart Vite after changing environment variables.
- Keep `.env.example` free of real credentials. Keep `.env.local` out of Git.
- Use `npm.cmd run build` to create the production build and `npm.cmd run preview` to serve it locally.

## Dashboard and Data Rules

- Store match results in chronological order from oldest to newest.
- Count consecutive losses starting with the latest result. A win or draw resets the current streak to zero.
- Keep standings ordered by league position. Identify the second-from-bottom team using the second-to-last entry.
- Calculate the points difference between Man Dan FC and the second-from-bottom team.
- Refresh tracker data every five seconds and retain the last successful data when a refresh fails.
- Label sample data and sample fan reactions clearly.
- Use semantic HTML, readable text, sufficient contrast, and visible focus indicators for interactive controls.

## Testing and Continuous Integration

- Run TypeScript checks and ESLint before submitting changes.
- Run `npx.cmd vitest run src/streak.test.ts` to verify losing-streak regression cases.
- Install Chromium with `npx.cmd playwright install chromium`.
- Run `npx.cmd playwright test` to verify dashboard behavior in a browser.
- Stop the existing Vite development server if it prevents Playwright from starting its test server.
- Configure GitHub Actions to run type checking, ESLint, Vitest, and headless Playwright tests on pull requests.
- Verify the workflow result in GitHub Actions after opening a pull request.

## Observability and Accessibility

- Initialize Sentry before React renders when `VITE_SENTRY_DSN` is configured.
- Enable `browserTracingIntegration()` to collect browser performance data.
- Verify LCP, INP, and CLS using browser telemetry and Sentry's Web Vitals dashboard.
- Run Lighthouse Accessibility against the production preview and aim for a score of at least 95.
- Review keyboard navigation, focus behavior, semantic structure, and contrast for WCAG 2.2 AA requirements.
- Record automated accessibility results and any remaining manual checks.

## Verification and Submission

- Run `npm.cmd run build` and confirm that TypeScript compilation and Vite bundling pass.
- Confirm that changing the latest match from loss to draw resets the displayed losing streak.
- Verify that the GitHub Actions workflow completes successfully.
- Deploy the production dashboard and include its public URL in `README.md`.
- Document the architecture, setup commands, environment variables, tests, and deployment in `README.md`.
- Maintain `DECOMPOSITION.md` with file responsibilities and implementation details.
- Maintain `AI_FAILURE_AUDIT.md` with three observed AI-assisted failures, their causes, fixes, verification, and lessons.
- Record actual test results and clearly identify any unverified deliverables.