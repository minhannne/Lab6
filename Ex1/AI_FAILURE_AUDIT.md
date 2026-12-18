# AI Failure Audit

Project — Lab 6 — Ex1 — React 19, Firebase Auth & Real-Time Feed

## Failure 1 — The TypeScript scaffold omitted an explicit strict setting

### Detection

The user pasted `tsconfig.app.json` after the AI asked them to check TypeScript strict mode. The file contained several lint-related compiler options, and `compilerOptions` had no explicit `strict` entry.

### Cause

The exercise called for strict TypeScript. The scaffold's app configuration omitted the explicit setting, so the walkthrough needed to show where to add it.

### Fix

The AI provided a complete `tsconfig.app.json` with `"strict": true` inside `compilerOptions` and preserved the other settings the user supplied.

### Verification

The user confirmed completing the configuration step and later reported completing the final build and feed checks. The terminal output was not shared.

### Lesson

Inspect the generated app configuration and set required compiler options explicitly. Record the build result as a separate check.

## Failure 2 — The frontend could not resolve the Pusher client import

### Detection

VS Code marked `pusher-js` with a red underline in `src/Feed.tsx` after the user added the import.

### Cause

The walkthrough used two Pusher packages in separate npm projects. The `pusher` package had been installed under `Ex1/server`. The browser code imports `pusher-js` from the frontend project, so the working directory mattered for installation.

### Fix

The AI directed the user to run `npm install pusher-js` and `npm ls pusher-js --depth=0` from the `Ex1` root, where `vite.config.ts` is located.

### Verification

The user confirmed the import issue was fixed. A later Network screenshot showed `Feed.tsx` opening a WebSocket connection with status `101`.

### Lesson

For projects with separate frontend and backend packages, put the working directory next to every installation command and identify the package each side imports.

## Failure 3 — The Pusher connection used a sample key

### Detection

DevTools showed failed Pusher requests. In the Socket view, the connection initiated by `Feed.tsx` contained the literal placeholder `gia_tri_key` in its URL.

### Cause

The frontend environment template had been copied with the sample value still in `VITE_PUSHER_KEY`. Vite passed that value to the browser client.

### Fix

The AI directed the user to replace the sample key with the app's actual key, set the frontend cluster to `ap1`, check that the backend values came from the same Channels app, and restart both processes. The Pusher secret stayed in the backend environment file.

### Verification

After the change, the user shared a screenshot showing status `101` for the WebSocket initiated by `Feed.tsx`. The user then confirmed that a post created in one tab appeared automatically in the second tab.

### Lesson

Mark sample values clearly and verify environment changes after restarting the affected processes. Check both the connection status and delivery of an application event.

## Other validation

- The user confirmed signing in with a Firebase Email/Password test account after the registration test.
- The user confirmed that submitting a post with text and an image displayed both in the feed.
- The feed merges posts by `_id` and uses the same identifier as the React list key. The `post-created` handler updates state directly, and the effect cleanup calls `channel.unbind_all()` and `pusher.disconnect()`.

## Evidence limits

The checks were performed locally. The user reported completing the final build and Network checks. Build output and a Network capture for the final `GET /posts` check were not supplied. The exact VS Code diagnostic for the import was also unavailable. The lab backend stores test posts and images in memory, so restarting it clears that data.