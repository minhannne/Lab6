# Decomposition

Project — Lab 6 — Homework 3 — Man Dan FC Streak Tracker, CI/CD & Observability

## Scope

HW3 implements a React and TypeScript dashboard that displays Man Dan FC's current consecutive losing streak, league position, points difference relative to the second-from-bottom team, and a sample post-match fan reaction.

The dashboard polls a local JSON data source every five seconds. The project includes Vitest regression tests, a Playwright end-to-end test, GitHub Actions CI configuration, and Sentry browser tracing.

## File Responsibilities

| File | Responsibility |
| --- | --- |
| `HW3/package.json` and `package-lock.json` | Define project commands, dependencies, and resolved package versions. |
| `HW3/tsconfig.json` | References the application and Vite configuration TypeScript projects. |
| `HW3/tsconfig.app.json` | Configures strict TypeScript checks for the React application. |
| `HW3/tsconfig.node.json` | Configures TypeScript checks for the Vite configuration. |
| `HW3/vite.config.ts` | Configures Vite and the React plugin. |
| `HW3/src/main.tsx` | Initializes observability and mounts the React application. |
| `HW3/src/App.tsx` | Loads tracker data, refreshes it periodically, handles loading failures, and renders the dashboard. |
| `HW3/src/streak.ts` | Counts consecutive losses from the latest match backward until a win or draw is found. |
| `HW3/src/streak.test.ts` | Verifies losing-streak behavior for empty results, consecutive losses, wins, and draws. |
| `HW3/public/tracker.json` | Provides sample match results and standings in descending points order. |
| `HW3/src/index.css` | Defines global typography, colors, spacing, and responsive styles. |
| `HW3/src/lib/observability.ts` | Initializes Sentry React with browser tracing when a DSN is configured. |
| `HW3/.env.example` | Documents the `VITE_SENTRY_DSN` environment variable. |
| `HW3/playwright.config.ts` | Configures the browser test runner and its local Vite web server. |
| `HW3/e2e/tracker.spec.ts` | Verifies that the dashboard updates when the latest match changes from loss to draw. |
| `.github/workflows/ci.yml` | Runs TypeScript, ESLint, Vitest, and Playwright checks on pull requests. |
| `HW3/AI_FAILURE_AUDIT.md` | Records three AI-assisted mistakes, their fixes, and verification evidence. |
| `HW3/README.md` | Intended location for architecture, setup, verification, and deployment documentation. |

## Dashboard Contracts

| Feature | Input and behavior |
| --- | --- |
| Losing streak | Accepts match results ordered from oldest to newest. Counts consecutive trailing `loss` results. A win or draw resets the current streak. |
| Standings | Accepts a list of clubs and points ordered by league position. Finds Man Dan FC and displays its position. |
| Relegation comparison | Uses the second-from-bottom entry in the standings and calculates the points difference from Man Dan FC. |
| Data refresh | Fetches `tracker.json` on startup and every five seconds. Keeps the latest successful data when a refresh fails. |
| Fan reactions | Displays a sample post-match reaction in a labeled section. |
| Observability | Uses `VITE_SENTRY_DSN` to enable Sentry tracing and browser performance collection. |

The current data source is a local JSON fixture. Live sports API integration remains dependent on the assignment's data contract.

## Implementation and Verification

1. Create the React and TypeScript application with Vite. Run the local development server and confirm that the dashboard renders.

2. Implement the losing-streak function. Run Vitest cases covering empty results, consecutive losses, and resets after wins and draws.

3. Connect the dashboard to `tracker.json`. Change the latest result from loss to draw and verify that the displayed streak changes from 2 to 0 after the next refresh.

4. Configure Playwright and run the end-to-end test. Stop the existing Vite development process if it blocks the test server. The user confirmed that the test passed.

5. Configure GitHub Actions to run type checking, linting, unit tests, and browser tests on pull requests. The workflow file was created. A successful GitHub Actions run still needs verification.

6. Initialize Sentry before React renders. Configure the DSN through `.env.local`. Browser network requests returned HTTP 200 from Sentry.

7. Use controlled Chromium interactions and layout shifts to inspect telemetry payloads. The SDK generated LCP, INP, and CLS fields. The local test intercepted those requests to inspect the payloads.

8. Run the production build with `npm.cmd run build`. TypeScript compilation and Vite bundling completed successfully.

9. Run Lighthouse Accessibility against the local production preview. The score was 100/100.

10. Check keyboard navigation in Chromium. The dashboard contained zero interactive elements and had an `h1` followed by an `h2`.

## Delivery Status

| Deliverable | Status |
| --- | --- |
| Local dashboard | Verified |
| Losing-streak unit tests | Five passing tests reported |
| Playwright E2E | One passing test reported |
| TypeScript and ESLint | Passed |
| Production build | Passed |
| Lighthouse Accessibility | 100/100 on local production preview |
| Sentry integration | HTTP 200 observed and Web Vitals payload fields verified locally |
| GitHub Actions | Workflow configured, remote run pending verification |
| Public deployment URL | Pending verification |

## Evidence Limits

The dashboard uses sample data and a sample fan reaction. Live match ingestion and live fan stories remain unverified.

The Lighthouse score covers automated accessibility checks. Full WCAG 2.2 AA conformance requires further review.

The INP and CLS payload checks used controlled browser activity. Display of all three metrics in the Sentry dashboard remains unverified.

The local build and browser checks do not establish that GitHub Actions or a public deployment has completed successfully.