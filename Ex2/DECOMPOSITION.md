# Decomposition

Project — Lab 6 — Ex2 — Signed Direct Media Upload with Express 5, Mongoose 8, Cloudinary, Firebase Auth & React

## Scope

Ex2 combines Exercise 1.1, Exercise 1.2, and Sprint 2. A signed-in user selects an image, enters a caption, and sees the upload progress in React. Express verifies the user's Firebase ID token and issues signed Cloudinary upload parameters. The browser uploads the image directly to Cloudinary, then asks Express to save the post. MongoDB stores the author's UID, the image URL, the caption, and timestamps.

A separate avatar endpoint uses Multer to accept one image up to 5 MB and check its file signature. The lab runs locally with Vite and Express, while Firebase and Cloudinary provide authentication and media storage.

## File Responsibilities

| File | Responsibility |
| --- | --- |
| `client/src/main.jsx` | Mounts the React application. |
| `client/src/firebase.js` | Initializes the Firebase Web SDK and exports `auth`. |
| `client/src/App.jsx` | Tracks Firebase auth state and handles sign-in and sign-out. Its `ImageUpload` component validates the selected image, requests upload parameters, reports progress, and displays the saved post. |
| `client/src/App.css` | Styles the login form, upload form, progress indicator, and saved post. |
| `client/vite.config.js` | Proxies `/api` requests to Express at `http://127.0.0.1:3000` during local development. |
| `server.mjs` | Starts Express after connecting to MongoDB, mounts the avatar router, validates signing requests with Zod, and saves posts using verified Firebase UIDs. |
| `middleware/requireFirebaseAuth.mjs` | Reads the Bearer token, verifies it with Firebase Admin, attaches the decoded claims to `req.user`, and returns `401` for missing or invalid credentials. |
| `services/cloudinary.mjs` | Generates signed upload parameters with a unique `public_id` and looks up uploaded image metadata through Cloudinary. |
| `models/Post.mjs` | Defines the strict Mongoose schema with `authorUid`, `mediaUrl`, `caption`, timestamps, and a compound index on `authorUid` and descending `createdAt`. |
| `routes/avatar.mjs` | Uses the local lab token, accepts one multipart `avatar` file through Multer, and checks JPEG, PNG, or WebP magic bytes. |
| `.env` | Holds the MongoDB URI, Cloudinary credentials, path to the Firebase Admin credential file, and avatar test token. |
| `AI_FAILURE_AUDIT.md` | Records three issues from the walkthrough, their fixes, and the available verification evidence. |

## HTTP API Contract

| Endpoint and input | Output and behavior |
| --- | --- |
| `GET /health` | Returns `200` with `{ "status": "ok" }` when Express is running. |
| `POST /api/v2/media/sign` with a Firebase Bearer token and JSON fields `contentType` and `size` | Accepts `image/jpeg`, `image/png`, or `image/webp` and an integer size from 1 byte through 5 MB. Returns `200` with `uploadUrl` and signed `fields`, `400` for invalid metadata, or `401` for a missing or invalid token. |
| `POST /api/v2/posts` with a Firebase Bearer token and JSON fields `publicId` and optional `caption` | Looks up the Cloudinary image by its UUID-shaped public ID, checks its reported size and format, and saves its `secure_url`. Returns `201` with the created post, `400` for invalid input or unacceptable image metadata, or `401` for a missing or invalid token. The caption may contain up to 500 characters. |
| `POST /api/v2/media/avatar` with the local lab Bearer token and one multipart file field named `avatar` | Returns `200` with `status: "accepted"` and the file size in bytes, `400` for a missing file or invalid image signature, `413` when the file exceeds 5 MB, or `401` for a missing or invalid lab token. |

A saved post contains `_id`, `authorUid`, `mediaUrl`, `caption`, `createdAt`, and `updatedAt`. Express derives `authorUid` from the Firebase ID token and obtains `mediaUrl` from Cloudinary.

## Authentication and Upload Lifecycle

1. `App.jsx` subscribes to Firebase auth state and removes the subscription when the component unmounts. The demo account is created in Firebase Console and signs in with Email/Password.
2. `ImageUpload` checks the selected image's MIME type and size, gets a Firebase ID token, and sends an authenticated request to `/api/v2/media/sign`. Express verifies the token before Zod checks the request body.
3. The browser appends the image and signed fields to native `FormData` and posts them directly to Cloudinary using `XMLHttpRequest`. It updates the progress bar from upload events and shows 100% when Cloudinary confirms success.
4. React sends the returned `public_id` and the caption to `/api/v2/posts` with a Firebase ID token.
5. Express verifies the token, retrieves the image metadata from Cloudinary, and saves the post in MongoDB. React displays the saved image, caption, and post ID from the response.

## Accessibility and Form Handling

- The login and upload forms use native controls with visible labels. Both support keyboard submission.
- The file input offers JPEG, PNG, and WebP as accepted formats. Client-side checks give immediate feedback, and Express validates the signing request independently.
- The upload progress bar has an accessible label. Status messages use `role="status"` and errors use `role="alert"`.
- The submit button is disabled while its request is in progress to prevent repeated submission through the form.

## Implementation and Verification

1. From `Ex2`, run `node --env-file=.env server.mjs`. From `Ex2/client`, run `npm run dev` and open the local URL shown by Vite.
2. Sign in with the Firebase demo account. Choose a JPEG, PNG, or WebP image under 5 MB, enter a caption, and submit the form.
3. Verify that the progress reaches 100% and the page shows the saved image, caption, and post ID.
4. Test `/api/v2/media/sign` without a token and expect `401`. Repeat with a valid Firebase token and check that an unsupported MIME type and a declared size above 5 MB each return `400`. Valid metadata should return `200`.
5. Test `/api/v2/media/avatar` with a supported image, a text file named with a `.png` extension, and a file larger than 5 MB. Expect `200`, `400`, and `413` respectively.
6. Run `npm run build` from `Ex2/client` to verify that Vite can generate the frontend build.

## Evidence Limits

The user shared evidence that Cloudinary returned an uploaded image URL and that Firebase demo login succeeded. The user reported receiving a saved post ID, getting `401` without a token, and passing the avatar checks. The combined signing endpoint status output, final browser upload screenshot, and frontend build output had not been supplied when this document was written.

The Cloudinary implementation uses signed POST parameters. Cloudinary documents a one-hour validity period for the standard upload signature. The presigned PUT requirements of an expiry at or below 300 seconds and a cryptographically bound `Content-Type` remain unmet in this implementation. Zod checks the declared upload metadata, and the post endpoint checks the stored image metadata before saving the post.