# AI Failure Audit

Project — Lab 6 — Homework 4 — Evidence Feed with Cloudinary Signed Direct Upload

## Failure 1 — The TypeScript configuration omitted `rootDir`

### Detection

VS Code marked `outDir` in `server/tsconfig.json` as an error. The diagnostic identified `./src` as the common source directory and required an explicit `rootDir`.

### Cause

The AI supplied a TypeScript configuration that specified `outDir` and included `src`, but omitted `rootDir`.

### Fix

The user added `"rootDir": "src"` under `compilerOptions` in `server/tsconfig.json`.

### Verification

The backend later passed `tsc --noEmit` with the corrected configuration.

### Lesson

Use the project's installed TypeScript compiler to check a proposed configuration before relying on it in later steps.

## Failure 2 — The registration form hid the Firebase error

### Detection

The registration form displayed a generic message asking the user to check their email and password. The message gave no indication that the Firebase configuration could be responsible.

### Cause

The AI's initial `catch` block displayed the same message for every error. During the diagnostic edit, `handleAuth` was also missing a closing brace, so the updated component could not compile.

### Fix

The AI restored the missing brace and enabled the form to display the original error message temporarily for troubleshooting.

### Verification

The frontend TypeScript check passed. On the next registration attempt, the user saw `auth/api-key-not-valid`, which identified the Firebase API key as the issue to investigate.

### Lesson

Distinguish configuration failures from invalid credentials. Verify that a diagnostic edit compiles before asking the user to retry.

## Failure 3 — The Firebase web app used an invalid API key

### Detection

Firebase returned `auth/api-key-not-valid` when the user tried to register.

### Cause

The Firebase configuration used by the frontend contained an API key that Firebase rejected. The available evidence does not establish whether the original value was a placeholder, a copy error, or a key from another project.

### Fix

The user copied the web app configuration from Firebase Console into `client/src/firebase.ts` and restarted the Vite development server.

### Verification

The user confirmed that the page displayed the registration success message and that the new account appeared under **Authentication → Users** in Firebase Console.

### Lesson

Copy the configuration from the intended Firebase web app and test registration as soon as the frontend is connected. Share error codes when troubleshooting and keep credential values out of chat and screenshots.

## Other validation

- Direct checks of the Express routes returned HTTP 401 for both missing and invalid Firebase tokens on `POST /sign-cloudinary` and `POST /posts`.
- The user uploaded a test image from the browser and opened the image hosted on Cloudinary.
- The user confirmed that the post card appeared, the **Verify Evidence** state toggled, and a new post remained visible after refreshing the page.
- The post card uses a native button with `aria-pressed` and an image with `loading="lazy"`.
- Backend and frontend TypeScript checks passed. Targeted ESLint checks passed for the changed frontend files.

## Evidence limits

The route checks exercised the Express handlers directly. The browser upload and post persistence results were confirmed by the user.

Cloudinary documents a one-hour signing window. An upload attempt using an expired signature was not tested.

Full WCAG 2.2 AA conformance was not assessed. The production build was not confirmed because the build command could not write to a temporary directory in the verification environment.