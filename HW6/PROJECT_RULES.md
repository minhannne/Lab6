# Project Rules

Project — Lab 6 — Homework 6 — Man Dan FC Quality Gates and Observability

## Project Structure

- Keep the application in `HW6/`.
- Keep the React entry point in `src/main.tsx` and the dashboard in `src/App.tsx`.
- Keep losing-streak calculations in `src/lib/losingStreak.ts`.
- Keep second-from-bottom checks in `src/lib/standings.ts`.
- Keep sample match results in `src/lib/sampleResults.ts`.
- Keep Sentry initialization in `src/lib/observability.ts`.
- Keep Vitest tests beside their corresponding TypeScript modules.
- Keep Playwright tests in `e2e/` and configuration in `playwright.config.ts`.
- Keep the GitHub Actions workflow at the repository root in `.github/workflows/hw6-ci.yml`.
- Use TypeScript checks and compile the production application into `dist/`.
- Commit `package-lock.json`. Keep `node_modules/`, `dist/`, local environment files, and Playwright output out of Git.

## Local Setup and Environment

- Use Node.js 24 for the Windows setup verified locally.
- Use Node.js 20 in the GitHub Actions workflow, with a version that satisfies the installed packages' engine requirements.
- From `HW6/`, install the locked dependencies, install Chromium for Playwright, and build the application.

  ```powershell
  npm.cmd ci
  npx.cmd playwright install chromium --only-shell
  npm.cmd run build
  ```

- Start the development server with `npm.cmd run dev`.
- Open the address shown beside `Local:` in the terminal.
- Use `npm.cmd run preview` to preview the production build.
- Store the Sentry DSN in `.env.local` under `VITE_SENTRY_DSN`.
- Keep `.env.local` out of Git. Never store Sentry authentication tokens or passwords in frontend environment variables.
- Restart Vite after changing environment variables.

## Match Tracking Rules

- Represent match results with `W` for a win, `D` for a draw, and `L` for a loss.
- Order match results from oldest to newest.
- Count consecutive losses backward from the most recent match.
- Stop counting when a win or draw is encountered.
- Return zero for an empty match history or when the latest match is a win or draw.
- Order standings from highest to lowest rank.
- Identify the second-from-bottom team using the second-to-last entry.
- Return false when the standings contain fewer than two teams or the requested team is absent.
- Display the current losing streak, recent results, rank, and second-from-bottom status on the dashboard.
- Clearly identify sample data as illustrative.

## Quality Gate Rules

| Check | Required behavior |
| --- | --- |
| TypeScript | Run `npm run typecheck` to verify TypeScript checks. |
| ESLint | Run `npm run lint` and resolve reported errors. |
| Vitest | Run `npm test` to verify losing-streak and standings calculations. |
| Playwright | Run `npm run test:e2e` to verify dashboard rendering and boundary cases in Chromium. |
| Production build | Run `npm run build` and verify that Vite generates the production output. |
| Dependency audit | Run `npm audit` and review reported vulnerabilities. |
| GitHub Actions | Run the quality pipeline on push and pull request events. |

## GitHub Actions Rules

- Place the workflow in `.github/workflows/` at the Git repository root.
- Use `ubuntu-latest` and configure Node.js 20 through `actions/setup-node`.
- Set the working directory for application commands to `HW6`.
- Use `HW6/package-lock.json` for npm cache configuration.
- Install dependencies with `npm ci`.
- Run TypeScript checks, ESLint, and Vitest.
- Install Chromium and its system dependencies before running Playwright.
- Run Playwright through `npm run test:e2e`.
- Treat a failed quality check as a failed CI job.
- Verify the workflow through a successful GitHub Actions run before recording CI as passed.

## Playwright Rules

- Use Chromium to check the dashboard.
- Verify that Man Dan FC, the losing streak, and the standings are visible.
- Verify the narrow-screen layout at a viewport width of 375 pixels.
- Test a draw that interrupts a losing streak.
- Test a latest win that resets the losing streak to zero.
- Test an empty match history.
- Use controlled sample results for boundary tests through browser request interception.
- Keep browser installation and test execution consistent when setting `PLAYWRIGHT_BROWSERS_PATH`.
- Confirm that the test runner completes successfully and exits with code zero.

## Sentry and Core Web Vitals Rules

- Initialize Sentry through `@sentry/react`.
- Read the DSN from `VITE_SENTRY_DSN`.
- Initialize Sentry only when a DSN is configured.
- Use BrowserTracing integration to collect performance information.
- Set the trace sample rate to `1.0` for the homework configuration.
- Restrict trace propagation to the configured targets.
- Collect LCP, INP, and CLS through the browser tracing integration.
- Send a clearly identified test event to verify Sentry ingestion.
- Record the HTTP response from the ingestion endpoint.
- Verify Core Web Vitals in the Sentry dashboard when sufficient browser activity is available.
- Record dashboard reporting as unverified until the metrics have been inspected.

## Accessibility and Lighthouse Rules

- Use semantic headings, sections, lists, and tables.
- Set the document language to Vietnamese for the Vietnamese dashboard.
- Provide table header scopes for standings columns.
- Ensure text and status indicators remain readable.
- Support narrow-screen layouts without horizontal page overflow.
- Run Lighthouse against the production preview.
- Verify that the Accessibility score is at least 95.
- Record the Performance score, LCP, and CLS alongside the Accessibility score.
- Record INP only when a suitable interaction measurement is available.
- Keep the Lighthouse report as evidence of the measured run.

## Verification and Submission

1. Install the locked dependencies and build the application.

2. Run TypeScript checks, ESLint, and Vitest.

3. Install Chromium and run the Playwright tests.

4. Verify the dashboard with normal results and losing-streak boundary cases.

5. Check the configured Sentry DSN without exposing its value in logs or reports.

6. Send a test event and confirm that Sentry accepts it.

7. Run Lighthouse against the production preview and compare the Accessibility score with the required minimum of 95.

8. Verify the GitHub Actions workflow from the repository root and inspect the result in the Actions tab after pushing the changes.

9. Maintain `DECOMPOSITION.md` with the project scope, file responsibilities, component contracts, and verification status.

10. Maintain `AI_FAILURE_AUDIT.md` with three observed AI failures. For each failure, record detection, cause, fix, verification, and lesson.

11. Review Git status before submission. Keep local DSNs, dependency directories, build output, and temporary test files out of the commit.

## Current Verification Status

| Deliverable | Status |
| --- | --- |
| Production build | Passed locally. |
| TypeScript checks | Passed locally. |
| ESLint | Passed locally. |
| Vitest | All 8 tests passed locally. |
| Playwright | All 5 tests passed in the final local verification. |
| GitHub Actions | Workflow configured for Node.js 20. Successful execution on GitHub remains unverified. |
| Sentry ingestion | Test event accepted with HTTP 200. |
| Core Web Vitals | BrowserTracing configured. Complete dashboard reporting remains unverified. |
| Lighthouse Accessibility | 100/100 in the local production preview. |
| Lighthouse Performance | 100/100 in the local production preview. |
| Lighthouse LCP | 0.8 seconds in the measured run. |
| Lighthouse CLS | 0 in the measured run. |
| Dependency audit | npm reported zero vulnerabilities after dependency updates. |
| AI failure audit | Three failures documented in the provided audit text. |

## Evidence Limits

- The local verification used Node.js 24. Node.js 20 execution remains unverified until the GitHub Actions workflow passes.
- The dashboard uses illustrative match results and standings.
- The Playwright boundary tests use controlled sample results through request interception.
- The final Playwright verification used a separately managed Vite server after the Windows test runner stalled during server teardown.
- Sentry accepted a test event. Complete LCP, INP, and CLS reporting in the Sentry dashboard has not been independently verified.
- Lighthouse scores came from a local production preview and may vary across devices, browsers, and network conditions.
- The documented audit and decomposition content should be saved to their respective files before submission if they are required by the assignment.
```