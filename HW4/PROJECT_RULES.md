# Project Rules

Project — Lab 6 — Homework 4 — #JusticeForHimassTanVuu Evidence Feed with Cloudinary Signed Direct Upload

## Project Structure

- Keep the React frontend in `client/` and the Express backend in `server/`.
- Keep Firebase client initialization in `client/src/firebase.ts` and the registration and sign-in form in `client/src/AuthForm.tsx`.
- Keep the upload form and feed in `client/src/EvidenceUpload.tsx`. Keep the post card in `client/src/components/EvidencePostCard.tsx` and its type in `client/src/types/post.ts`.
- Keep the Express entry point in `server/src/index.ts`, Firebase authentication middleware in `server/src/middleware/auth.ts`, and API routes under `server/src/routes/`.
- Use strict TypeScript checks and follow the frontend ESLint configuration.
- Commit both `package-lock.json` files. Keep `node_modules/`, `dist/`, local environment files, Firebase service account files, and generated post data out of Git.

## Local Setup and Environment

- Use Node.js 24 for the local setup documented here.
- From `HW4/server/`, install dependencies and start the backend.

  ```powershell
  npm.cmd ci
  npx.cmd tsx watch src/index.ts
  ```

- From `HW4/client/`, install dependencies and start Vite in a separate terminal.

  ```powershell
  npm.cmd ci
  npm.cmd run dev
  ```

- Open the local URL printed by Vite. Keep the backend running on port `3001` while testing the feed.
- Enable the Email/Password sign-in provider in Firebase. Use the Firebase web app configuration in `client/src/firebase.ts` and the service account from the same Firebase project in `server/serviceAccountKey.json`.
- Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in `server/.env`. Use credentials from the same Cloudinary product environment.
- Keep the Firebase service account file and Cloudinary API secret on the server. Restart the backend after changing its credentials or environment variables.

## Authentication and API Rules

- Send the signed-in user's Firebase ID token in the `Authorization: Bearer <token>` header.
- Check tokens with Firebase Admin before issuing upload signatures, creating posts, or reading the feed. Return HTTP 401 when a token is missing or invalid.
- Use `POST /sign-cloudinary` to issue signed Cloudinary upload parameters. Generate the timestamp and signature on the server for the `evidence-feed` folder.
- Return the signature, timestamp, folder, API key, cloud name, and `ttl: 3600`. The Cloudinary API secret stays on the server.
- Request fresh signed parameters for a new upload. Cloudinary applies the one-hour validity window using the signed timestamp.

## Upload and Feed Rules

- Upload images directly from the browser to Cloudinary using `FormData` and the parameters returned by the signing endpoint.
- Create the post through `POST /posts` after Cloudinary returns a successful response with a `secure_url`.
- Validate that the image URL belongs to the configured Cloudinary environment and that the trimmed caption contains 1–500 characters.
- Derive the author label from the verified Firebase user. Generate the post ID and creation date on the backend.
- Store post metadata in `server/evidence-posts.json`. Return saved posts newest first through `GET /posts`.
- Display the author's name, date, image, and caption. Use the post `_id` as the React list key.

## Accessibility

- Label the file and caption inputs. Give each post semantic structure with `<article>`, a heading, and `<time>`.
- Use descriptive image alternative text and set `loading="lazy"` on post images.
- Use a native button for **Verify Evidence**, keep its label stable, and reflect the toggle state through `aria-pressed`. This state is local to the card.
- Check that keyboard users can reach and activate all controls and see where focus is. Review contrast and semantic structure against WCAG 2.2 AA.
- Keep browser console output free of debug statements. Record automated and manual accessibility results separately.

## Verification and Submission

- Run `npx.cmd tsc --noEmit` from `server/`. Run `npm.cmd run lint` and `npm.cmd run build` from `client/`.
- Check that `POST /sign-cloudinary` and `POST /posts` return HTTP 401 for missing and invalid tokens.
- Sign in and upload a test image with a caption. Confirm that Cloudinary returns the image and the feed displays the resulting post.
- Refresh the page and check that the new post remains visible. Toggle **Verify Evidence** with both the mouse and the keyboard.
- Test an expired signature before marking the one-hour expiry behavior as verified end to end.
- Maintain `DECOMPOSITION.md` with file responsibilities, application contracts, and delivery status.
- Maintain `AI_FAILURE_AUDIT.md` with three observed failures, their causes, fixes, verification, and lessons.
- Record actual test results and identify checks that are still pending.