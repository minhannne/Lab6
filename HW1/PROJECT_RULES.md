# Project Rules

Project — Lab 6 — Homework 1 — #JusticeForHimassTanVuu Media Social Platform

## Project Structure

- Keep the React 19 and Vite frontend in `HW1/client/` and the Express 5 backend in `HW1/server/`. Use ES modules and keep TypeScript strict mode enabled in both packages.
- Keep the React entry point in `client/src/main.tsx` and start the app with `createRoot`. Keep the feed, Stories, post cards, sign-in form, and upload form in their respective frontend components.
- Keep the Express entry point in `server/src/server.ts` and the Mongoose 8 `Post` model in `server/src/models/post.ts`. Keep authentication, upload signing, post creation, and Pusher configuration in their respective backend modules.
- Commit both `package-lock.json` files. Keep `node_modules/`, `dist/`, and local environment files out of Git.

## Local Setup and Environment

- Run `npm ci` separately from `HW1/client` and `HW1/server`.
- Configure MongoDB, Firebase project ID, Cloudinary, and Pusher in `server/.env`. Put the Firebase web app configuration and the Pusher key and cluster in `client/.env.local`.
- Keep `CLOUDINARY_API_SECRET` and `PUSHER_SECRET` in the backend environment. Omit secrets, passwords, and Firebase ID tokens from screenshots, commits, and submissions.
- Start the backend with `npm run dev` from `HW1/server`. It runs on port `3000`. Start the frontend with `npm run dev` from `HW1/client` and open the local URL Vite prints. The Vite `/api` proxy forwards requests to the backend.
- Use a dedicated Firebase Email/Password test account. Restart the relevant development server after editing its environment file.

## Backend, Authentication, and Uploads

- Keep `timestamps: true` on the `Post` schema and maintain the `{ createdAt: -1 }` index. Return the latest posts first from `GET /api/v2/posts`.
- Validate user input with Zod. Verify Firebase Bearer ID tokens with Firebase Admin before processing any mutation. Return HTTP `401` for missing or invalid tokens and derive the author's UID from the verified token.
- Keep `POST /api/v2/media/sign` protected. Generate Cloudinary signed parameters on the backend, then upload the file directly from the browser using native `FormData`.
- Before storing a post, verify that its media belongs to the authenticated user and check the asset details with Cloudinary. Use the Cloudinary media identifier to make repeated save requests idempotent.
- Keep the implementation free of GridFS dependencies and retired Heroku endpoints.

## Feed, Stories, and Real-Time Updates

- Keep `_id` as the React key for saved posts. Render uploaded images and videos inside their post cards.
- Show an optimistic post with a preview and upload progress. Replace it with the saved post when the request succeeds. Remove the temporary post and show an error when the request fails.
- Publish a Pusher event after inserting a new post. Apply the incoming post to the feed, deduplicate by `_id`, and remove event handlers and subscriptions when the feed unmounts.
- Use native buttons for Stories navigation and post actions. Give controls accessible names, keep keyboard focus visible, and use `aria-pressed` for the Like toggle.

## Verification and Submission

- Run `npm run lint` and `npm run build` from `HW1/client`. Run `npm exec -- tsc --noEmit` from `HW1/server`.
- Check that `GET /api/v2/health` returns `{"status":"ok"}` and MongoDB lists the `{ createdAt: -1 }` index. Confirm that protected POST routes return `401` when called without a token.
- Sign in with the test account, upload a file, and verify that the preview and progress appear while the operation runs. Refresh the page and confirm that the saved post and its media remain visible.
- Open the feed in two browser windows. Publish in the first window and verify that the post appears exactly once in the second without a refresh.
- Verify keyboard navigation, visible focus, and Like toggle behavior. Inspect the browser console and record any remaining accessibility or runtime issues.
- Describe the application structure in `DECOMPOSITION.md`. Record the three verified AI failures and their fixes in `AI_FAILURE_AUDIT.md`. Keep the evidence screenshots with the submission and record the checks that were actually performed.