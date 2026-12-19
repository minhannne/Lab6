# Project Rules

Project — Lab 6 — Ex2 — Signed Direct Media Upload with Express 5, Mongoose 8, Cloudinary, Firebase Auth & React

## Project Structure

- Keep the Express backend at the `Ex2` root and the React and Vite frontend in `Ex2/client`. Install backend dependencies from `Ex2` and browser dependencies from `Ex2/client`.
- Keep Firebase Admin middleware in `middleware/requireFirebaseAuth.mjs`, Cloudinary integration in `services/cloudinary.mjs`, the post model in `models/Post.mjs`, and the avatar router in `routes/avatar.mjs`.
- Keep Firebase Web initialization in `client/src/firebase.js`, the sign-in form and `ImageUpload` component in `client/src/App.jsx`, and the development proxy in `client/vite.config.js`.
- Keep `PROJECT_RULES.md`, `DECOMPOSITION.md`, and `AI_FAILURE_AUDIT.md` at the `Ex2` root. Commit the npm lockfiles and exclude `node_modules/`, `dist/`, and files containing local secrets from Git.

## Local Setup and Environment

- From `Ex2`, run `node --env-file=.env server.mjs`. In a separate terminal at `Ex2/client`, run `npm run dev` and open the local URL printed by Vite.
- Bind Express to `127.0.0.1:3000` and proxy `/api` from Vite to that address during development.
- Keep the MongoDB URI, Cloudinary credentials, Firebase Admin credential path, and avatar test token in the backend `.env`. Keep the Firebase Admin JSON key outside the repository. Restart Express after changing backend environment values.
- Use the Firebase Web App configuration in the browser and the Firebase Admin SDK on the server. Keep the Cloudinary API Secret and Firebase Admin private key out of frontend files and builds.

## Authentication

- Enable Firebase Email/Password and use a dedicated test account for the local demo.
- Subscribe to `onAuthStateChanged` in a React effect and return the unsubscribe callback. Show the upload form after sign-in and remove it on sign-out.
- Send a Firebase ID token as `Authorization: Bearer <token>` when calling `POST /api/v2/media/sign` and `POST /api/v2/posts`. Verify the token before processing either request and return `401` for missing or invalid credentials.
- Set `authorUid` from the verified token's `uid`. The avatar route uses a separate local test token for Exercise 1.2.

## Signed Upload and Post Persistence

- Validate signing requests with Zod. Accept `image/jpeg`, `image/png`, and `image/webp`, with a declared size from 1 byte through 5 MB. Return `400` for invalid metadata.
- Generate a unique Cloudinary `public_id` on the backend and sign the upload parameters. Send the file and returned fields from the browser directly to Cloudinary using `FormData`. Let the browser set the multipart header and boundary.
- Track actual upload progress with `XMLHttpRequest` and show 100% after Cloudinary confirms the upload. Submit the post only after the upload succeeds.
- Send `publicId` and `caption` to the post API. Look up the image on Cloudinary, validate its reported format and byte size, and save the returned `secure_url` as `mediaUrl`. Allow up to 500 characters for the caption.
- Keep the Mongoose schema strict, enable timestamps, and use the compound index on `authorUid` and descending `createdAt` for queries that list an author's newest posts.
- Document the limitation of the Cloudinary choice when checking Exercise 1.2. The standard signed POST flow has a one-hour signature window and leaves the presigned PUT criteria for a maximum 300-second expiry and signed `Content-Type` unmet.

## Avatar Validation

- Receive one multipart file in the `avatar` field through Multer memory storage. Set the file size limit to 5 MB.
- Check the uploaded buffer for JPEG, PNG, or WebP magic bytes. Return `400` for an invalid file signature and `413` when Multer rejects an oversized file.

## Accessibility and Forms

- Use labeled native inputs and submit buttons. Display validation errors in the interface with `role="alert"` and progress messages with `role="status"`.
- Give the progress bar an accessible label and disable submission while the request is in progress.

## Verification and Submission

- Check the signing endpoint with a missing token, unsupported MIME type, declared size above 5 MB, and valid metadata. Expect `401`, `400`, `400`, and `200` respectively.
- Check the avatar endpoint with a supported image, a text file with a `.png` extension, and a file above 5 MB. Expect `200`, `400`, and `413` respectively.
- Sign in on the React web page and publish a test image with a caption. Verify that the page shows 100% upload progress, the saved image and caption, and the post ID.
- Run `npm run build` from `Ex2/client` to verify the Vite build. Keep any screenshots focused on the relevant results and out of views that display credentials or tokens.
- Record walkthrough failures, fixes, and observed results in `AI_FAILURE_AUDIT.md`. Identify which results are visible in evidence and which were reported during the walkthrough.