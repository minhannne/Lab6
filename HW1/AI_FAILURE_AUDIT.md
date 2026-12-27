# AI Failure Audit

Project — Lab 6 — Homework 1 — #JusticeForHimassTanVuu Media Social Platform

## Failure 1 — The backend module configuration rejected the Express import

### Detection

VS Code flagged `import express from "express";` in `server/src/server.ts`. Running `npm.cmd exec -- tsc --noEmit` reported one error on that line, with a diagnostic referring to the TypeScript module settings.

### Cause

The AI used ES module import syntax in the starter code but omitted `"type": "module"` from the backend's `package.json`. TypeScript therefore treated the file as CommonJS and rejected the import under the generated configuration.

### Fix

From `HW1/server`, the user ran `npm.cmd pkg set "type=module"` and reran the TypeScript check. The Express import stayed the same.

### Verification

The user confirmed that the backend started and `GET /api/v2/health` returned `{"status":"ok"}` after the change.

### Lesson

Set the Node.js package module type and TypeScript module options together, then type-check the first server file before adding routes.

## Failure 2 — The backend setup omitted Git ignore rules

### Detection

VS Code showed `server/node_modules` among the new items in the working tree. The backend setup had created a package and installed dependencies without adding a `.gitignore` for that directory.

### Cause

The AI's setup instructions covered npm and TypeScript but omitted ignore rules for installed dependencies, build output, and local environment files.

### Fix

The user added `HW1/server/.gitignore` with rules for `node_modules/`, `dist/`, `.env`, and `.env.*`, plus an exception for `.env.example`.

### Verification

The user ran `git check-ignore -v node_modules/ .env`. The terminal output showed `node_modules/` matching line 1 and `.env` matching line 3 of `HW1/server/.gitignore`.

### Lesson

Add Git ignore rules when scaffolding each package. Use `git check-ignore -v` to verify that Git applies the intended rules before staging files.

## Failure 3 — The first optimistic upload update failed the frontend build

### Detection

Running `npm.cmd run build` reported `TS2322` in `UploadMedia.tsx` because `string | undefined` was assigned to the temporary post's caption. The same build reported `TS6133` in `App.tsx` for an unused copy of `handlePosted`.

### Cause

The AI referenced the Zod parse result directly inside a nested progress callback instead of storing the validated caption in a local constant after the success check. The edit also inserted a duplicate `handlePosted` inside the feed-loading effect.

### Fix

The AI stored the validated caption in `captionText` and reused it in the progress callback and the save request. It removed the duplicate handler and kept the component-level handler that receives the saved post.

### Verification

The next `npm.cmd run build` completed successfully. A browser screenshot showed the temporary post, its media preview, and the progress bar at `100%` while the app displayed `Đang lưu bài`.

### Lesson

Capture validated values before using them in asynchronous callbacks. After wiring a callback, check that the component uses the intended handler and run the full TypeScript build.

## Other validation

- The user confirmed that the backend connected to MongoDB and completed the step that checks the `{ createdAt: -1 }` index.
- `POST /api/v2/media/sign` and `POST /api/v2/posts` returned `401 Unauthorized` when called without a Firebase token.
- The user signed in with a Firebase test account, uploaded media to Cloudinary, and confirmed that saved posts remained in the feed after refreshing the page.
- The user confirmed that the Pusher test worked across two browser windows.
- After the Pusher changes, the frontend build and lint passed, and the backend passed `npm.cmd exec -- tsc --noEmit`.

## Evidence limits

This audit draws on screenshots, terminal output, and user confirmations from the local HW1 workflow. The upload screenshot captures the save stage at `100%`. The Pusher result is based on the user's browser test. The frontend build still reported two Rollup warnings about annotations in Zod dependency files. These checks do not establish full WCAG 2.2 AA conformance.