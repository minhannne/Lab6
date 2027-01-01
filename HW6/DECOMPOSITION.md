# Decomposition

Project — Lab 6 — Homework 6 — Man Dan FC Quality Gates and Observability

## Scope

HW6 implements a React and TypeScript application that tracks Man Dan FC's consecutive losing streak and position in the standings.

The application uses GitHub Actions for automated quality checks, Vitest for unit testing, Playwright for end-to-end testing, and Sentry for error monitoring and Core Web Vitals collection.

The dashboard uses sample match results and standings. It calculates the losing streak from the most recent match and identifies whether Man Dan FC is second from bottom.

## File Responsibilities

| File | Responsibility |
| --- | --- |
| `package.json` | Defines dependencies and commands for development, building, type checking, linting, and testing. |
| `package-lock.json` | Records resolved npm dependency versions for reproducible installations. |
| `tsconfig.json` | Defines TypeScript project references. |
| `tsconfig.app.json` | Defines TypeScript checks for the React application. |
| `vite.config.ts` | Configures Vite and the React plugin. |
| `index.html` | Defines the HTML entry point, page title, and document language. |
| `src/main.tsx` | Initializes observability and renders the React application. |
| `src/App.tsx` | Displays the losing streak, recent match results, and standings. |
| `src/App.css` | Defines dashboard styles and responsive layouts. |
| `src/index.css` | Defines global styles. |
| `src/lib/losingStreak.ts` | Counts consecutive losses starting from the latest match. |
| `src/lib/standings.ts` | Checks whether a team occupies the second-from-bottom position. |
| `src/lib/sampleResults.ts` | Provides sample match results in chronological order. |
| `src/lib/observability.ts` | Initializes Sentry with the configured DSN and BrowserTracing integration. |
| `src/lib/losingStreak.test.ts` | Tests losing-streak calculations using Vitest. |
| `src/lib/standings.test.ts` | Tests second-from-bottom calculations using Vitest. |
| `playwright.config.ts` | Configures Chromium, the application URL, and the Playwright web server. |
| `e2e/dashboard.spec.ts` | Tests dashboard rendering, narrow-screen layout, and losing-streak boundary cases. |
| `../.github/workflows/hw6-ci.yml` | Runs the quality pipeline from the Git repository root using Node.js 20. |
| `.env.local` | Stores the local Sentry DSN through `VITE_SENTRY_DSN`. |
| `.gitignore` | Excludes local environment files, dependencies, build output, and Playwright reports. |
| `AI_FAILURE_AUDIT.md` | Records the three observed AI failures, fixes, and verification results when saved. |

## Component Contracts

| Component | Input and behavior | Expected output |
| --- | --- | --- |
| `getLosingStreak` | Takes match results ordered from oldest to newest. Counts backward until it encounters a win or draw. | Returns the number of consecutive losses at the end of the list. |
| `isSecondFromBottom` | Takes an ordered standings list and a team name. Checks the second-to-last entry when at least two teams exist. | Returns a boolean. |
| Dashboard | Uses sample match results and standings with the two calculation functions. | Displays the streak, recent results, rank, and second-from-bottom status. |
| Sentry integration | Reads `VITE_SENTRY_DSN` and initializes BrowserTracing when a DSN is configured. | Captures errors and supports collection of LCP, INP, and CLS. |
| Vitest | Runs the unit tests under `src`. | Reports assertions and test results. |
| Playwright | Opens the dashboard in Chromium and checks visible content. Boundary tests intercept the sample results module. | Verifies dashboard behavior for normal and boundary cases. |
| GitHub Actions | Runs on push and pull request events using Node.js 20. | Executes installation, type checking, linting, unit tests, and end-to-end tests. |

## Implementation and Verification

1. Initialize the React and TypeScript application with Vite. Verify that the development server displays the application.

2. Implement the losing-streak function. Test empty results, a latest win or draw, an interrupted losing streak, and a list containing only losses.

3. Implement the second-from-bottom function. Test the second-to-bottom team, the bottom team, a missing team, and lists containing fewer than two teams.

4. Connect both functions to the dashboard. Display the current streak, team rank, recent match results, and standings using sample data.

5. Configure Playwright to test the dashboard in Chromium. Verify normal rendering and narrow-screen layout. Add tests for a draw interrupting the streak, a latest win resetting the streak, and an empty match history.

6. Create the GitHub Actions workflow at the repository root. Configure its working directory as `HW6` and use Node.js 20. Run `npm ci`, type checking, linting, Vitest, and Playwright.

7. Integrate Sentry React and BrowserTracing. Configure the local DSN and send a test event. Verify that the Sentry ingestion endpoint accepts the event.

8. Run Lighthouse against the production preview. Compare the Accessibility score against the required minimum of 95.

9. Record the three observed AI failures and their fixes in the audit document.

## Delivery Status

| Deliverable | Status |
| --- | --- |
| React and TypeScript build | Passed with `npm run build`. |
| TypeScript checks | Passed with `npm run typecheck`. |
| ESLint | Passed with `npm run lint`. |
| Losing-streak calculation | Verified by unit tests and browser checks. |
| Second-from-bottom calculation | Verified by unit tests and the sample dashboard. |
| Vitest | All 8 tests passed locally. |
| Playwright | All 5 tests passed in the final local verification. |
| GitHub Actions | Workflow configured. A successful GitHub run remains unverified. |
| Sentry connection | Test event accepted with HTTP 200. |
| Core Web Vitals | BrowserTracing configured. Dashboard reporting remains unverified. |
| Lighthouse Accessibility | 100/100 in the local production preview. |
| Lighthouse Performance | 100/100 in the local production preview. |
| Dependency audit | npm reported zero vulnerabilities after dependency updates. |
| AI failure audit | Three failures documented in the provided audit text. |

## Evidence Limits

The local checks ran on Node.js 24. The workflow specifies Node.js 20, and its execution on GitHub Actions remains unverified.

The dashboard uses illustrative match results and standings. Playwright boundary tests supply controlled sample results through browser request interception.

The Sentry test confirmed that the ingestion endpoint accepted an event. Complete LCP, INP, and CLS reporting in the Sentry dashboard has not been independently verified.

The Lighthouse report measured LCP at 0.8 seconds and CLS at 0. Results came from a local production preview and may vary across devices and network conditions.

The final Playwright verification used a separately managed Vite server after the Windows test runner stalled during server teardown.