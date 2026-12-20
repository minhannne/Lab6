# AI Failure Audit

Project — Lab 6 — Ex4 — Sprint 3 Custom MCP Server, CI Verification, and Playwright MCP

## Failure 1 — The TypeScript version conflicted with the lint tooling

### Detection

Installing ESLint and `typescript-eslint` failed with npm `ERESOLVE`. npm reported that the project had TypeScript 7.1.2 and that `typescript-eslint@8.76.0` required TypeScript `>=4.8.4 <6.1.0`.

### Cause

The initial setup installed TypeScript without a version range. The later lint setup assumed the installed version was compatible with the lint tooling.

### Fix

The AI changed the TypeScript dependency to `~5.9` and installed ESLint with `typescript-eslint@8.76.0` using a compatible dependency tree.

### Verification

The user confirmed that `npm run typecheck` and `npm run lint` passed after the change.

### Lesson

Check peer dependency ranges before combining tools and commit the lockfile so CI installs the same dependency tree.

## Failure 2 — The Social Feed walkthrough skipped the backend

### Detection

The Social Feed opened on port `5173`, but the page reported that it could neither load the feed nor publish a post and pointed to the backend on port `3001`.

### Cause

The AI provided the Vite command for the frontend and skipped the separate backend startup.

### Fix

The user started the backend with `node server.mjs` from `C:\Lab6\Ex1\server`, kept the frontend running, and retried the post.

### Verification

The next screenshot showed `Bai test Playwright` in the live feed. The automated posting flow later passed locally.

### Lesson

Identify every service a browser test depends on and verify that each service is running before recording or automating the flow.

## Failure 3 — The Playwright test waited for an email field before opening the login form

### Detection

Playwright timed out after 30 seconds while waiting for the `Email` textbox. The failure snapshot showed the initial page with `Đăng nhập` and `Đăng ký` buttons.

### Cause

The AI started the automated flow by filling the login form. A fresh browser session first needed to open that form.

### Fix

The test now clicks the `Đăng nhập` button, scopes the form fields to the login dialog, and waits up to 15 seconds for the `Bảng tin` heading. The final revision also removed duplicate navigation and email entry.

### Verification

The user confirmed that the corrected Playwright test passed. The test publishes a post with a unique body and verifies that the post appears in the feed.

### Lesson

Record the flow from a fresh browser session, inspect the page snapshot when a locator times out, and wait for the user-visible result of an asynchronous action.

## Other validation

- `check_env_leaks` returned `structuredContent` and `isError: true` for a synthetic hardcoded key. The result included the file, line, and finding type.
- `audit_wcag_buttons` returned `structuredContent` and `isError: true` for a clickable `div` and an icon-only button without a name. The fixture's text-labelled button was absent from the findings.
- The Playwright MCP snapshot of the signed-in Social Feed showed the `Bảng tin` heading, the `Nội dung` textbox, and the `Ảnh đính kèm` and `Đăng bài` buttons.
- The user confirmed that all four GitHub Actions checks passed for Exercise 3.1. After adding the Sprint 3 tools, the user confirmed that type checking, linting, Vitest, the build, and Playwright E2E all passed locally.

## Evidence limits

The audit draws on screenshots, terminal output, and user confirmations. The two MCP tool checks used synthetic fixtures. The browser snapshot shows the roles and accessible names present in one signed-in state of the local Social Feed. It recorded one console error and one warning whose details were unavailable. The GitHub Actions result applies to the Exercise 3.1 commit. The Sprint 3 changes were verified locally.