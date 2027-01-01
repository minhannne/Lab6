# AI Failure Audit

Project — Lab 6 — Homework 6 — Man Dan FC Quality Gates and Observability

## Failure 1 — The initial Vitest version did not support the required Node.js version

### Detection

The AI initially installed Vitest 5 and successfully ran the unit tests on Node.js 24. A review of the installed package metadata showed that Vitest 5 required Node.js 22 or newer, while the homework's GitHub Actions example specified Node.js 20.

### Cause

The AI selected the latest Vitest version without checking its Node.js compatibility against the CI configuration in the assignment.

### Fix

The AI changed Vitest to a version supporting Node.js 20. After checking npm audit results, the AI updated Vitest to 4.1.12, which also declared support for Node.js 20 and resolved the reported dependency vulnerabilities.

### Verification

The TypeScript check, ESLint check, and all eight Vitest tests passed locally. The final npm audit reported zero vulnerabilities.

The tests were verified locally on Node.js 24. Execution on Node.js 20 remains subject to verification through GitHub Actions.

### Lesson

Check the Node.js engine requirements of development dependencies before installing them. A successful local test run can still leave a compatibility issue in CI.

## Failure 2 — The GitHub Actions workflow was initially created in the wrong directory

### Detection

The AI initially created `.github/workflows/ci.yml` inside `HW6`. A Git inspection showed that the repository root was `C:\Lab6`, while the application was located in `C:\Lab6\HW6`.

GitHub Actions requires workflow files to be located under `.github/workflows` at the repository root.

### Cause

The AI assumed that the application directory was also the Git repository root and created the workflow relative to the current working directory.

### Fix

The AI created `.github/workflows/hw6-ci.yml` at the repository root and removed the misplaced workflow from `HW6`.

The workflow was configured to run application commands in the `HW6` directory and use `HW6/package-lock.json` for npm caching.

### Verification

The workflow file was confirmed at `C:\Lab6\.github\workflows\hw6-ci.yml`.

The equivalent local TypeScript, lint, Vitest, and Playwright checks passed. GitHub Actions execution remains unverified until the workflow is committed and pushed.

### Lesson

Check the Git repository root with `git rev-parse --show-toplevel` before creating GitHub Actions workflows. Configure the working directory explicitly when an application lives in a subdirectory.

## Failure 3 — Playwright could not locate the installed Chromium browser

### Detection

The first Playwright run failed with a `browserType.launch` error stating that the Chromium headless shell executable did not exist.

The installation output showed that Chromium had been downloaded, but the subsequent test process searched for it under a different sandbox directory.

### Cause

The browser installation and test execution used different sandbox-specific paths for the default Playwright browser cache.

### Fix

The AI installed Chromium with `PLAYWRIGHT_BROWSERS_PATH` set to an explicit workspace directory and used the same environment variable when running Playwright.

The AI also added tests for a draw breaking the losing streak, a win resetting the streak, and an empty match history.

### Verification

All five Playwright tests passed using the explicit browser cache path.

The final verification used a separately managed Vite server because the Windows test run stalled during server teardown. The final run completed with exit code 0.

### Lesson

Use a consistent browser cache path across Playwright installation and execution in environments with changing sandbox directories. Verify both browser launch and test-run completion.

## Other validation

- TypeScript type checking passed.
- ESLint passed.
- All eight Vitest tests passed.
- All five Playwright tests passed.
- The production build passed.
- Sentry accepted a test event with HTTP status 200.
- Sentry BrowserTracing was configured to collect Core Web Vitals.
- Lighthouse reported an Accessibility score of 100 and a Performance score of 100.
- Lighthouse measured LCP at 0.8 seconds and CLS at 0.
- The final npm audit reported zero vulnerabilities.

## Evidence limits

The local tests ran on Node.js 24. The Node.js 20 GitHub Actions workflow still requires a successful run on GitHub.

The Sentry test event confirmed ingestion, but complete LCP, INP, and CLS reporting in the Sentry dashboard has not been independently verified.

The Lighthouse scores came from a local production preview. Scores may vary across browsers, devices, and network conditions.

The Playwright tests used sample match results and standings. The boundary tests simulated different match histories by intercepting the sample data module.