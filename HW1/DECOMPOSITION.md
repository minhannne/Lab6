# Decomposition

Project — Lab 6 — Homework 1 — #JusticeForHimassTanVuu Media Social Platform

## Scope

HW1 implements a media newsfeed with React 19, strict TypeScript, Express 5, and Mongoose 8. The frontend includes a Stories carousel, interactive post cards, Firebase sign-in, and a direct upload form. The backend verifies Firebase ID tokens, generates signed Cloudinary upload parameters, and stores completed posts in MongoDB. The frontend shows a temporary post during upload. Pusher Channels sends newly saved posts to other open feed windows.

## File Responsibilities

| File | Responsibility |
| --- | --- |
| `HW1/client/package.json` and `package-lock.json` | Define frontend scripts and dependencies and record resolved versions. |
| `HW1/client/vite.config.ts` | Configures Vite and proxies `/api` requests to the local Express backend on port `3000`. |
| `HW1/client/src/main.tsx` | Mounts the React application with `createRoot` and loads the global stylesheet. |
| `HW1/client/src/App.tsx` | Loads and validates the feed, renders its sections, tracks the temporary post, and merges saved posts and Pusher events by `_id`. Registers and cleans up Pusher subscriptions. |
| `HW1/client/src/Stories.tsx` | Renders the Stories carousel with native Previous and Next buttons and announces the current story through a live region. |
| `HW1/client/src/PostCard.tsx` | Renders a post's caption and media. Manages the local Like toggle and exposes its state through `aria-pressed`. |
| `HW1/client/src/firebase.ts` and `SignIn.tsx` | Initialize Firebase Authentication, validate sign-in input, and display the current account state. |
| `HW1/client/src/UploadMedia.tsx` | Validates the selected file and caption, obtains a Firebase ID token, requests signed upload parameters, and sends the file to Cloudinary using `FormData`. Reports progress and submits the uploaded asset to the post API. |
| `HW1/client/src/index.css` | Styles the feed, media, controls, and keyboard focus indicators. |
| `HW1/server/package.json` and `package-lock.json` | Define backend scripts and dependencies and record resolved versions. |
| `HW1/server/src/server.ts` | Configures Express routes, connects to MongoDB, initializes the Post model, and starts the API. |
| `HW1/server/src/models/post.ts` | Defines the Mongoose Post schema, timestamps, the descending `createdAt` index, and the unique sparse index on the media public ID. |
| `HW1/server/src/require-auth.ts` | Checks the Bearer token with Firebase Admin and makes the verified UID available to protected routes. |
| `HW1/server/src/sign-media-upload.ts` | Generates signed Cloudinary upload parameters and assigns public IDs under a prefix derived from the verified UID. |
| `HW1/server/src/create-post.ts` | Validates the post request, checks the uploaded asset in Cloudinary, saves the post in MongoDB, and publishes an event for a newly inserted post. |
| `HW1/server/src/pusher.ts` | Initializes the Pusher server SDK from backend environment variables. |
| `HW1/PROJECT_RULES.md` and `AI_FAILURE_AUDIT.md` | Document the project conventions, verification steps, and three AI-assisted failures and fixes. |

## API and Event Contracts

| Route or event | Input and behavior |
| --- | --- |
| `GET /api/v2/health` | Returns `{"status":"ok"}` from the running backend. |
| `GET /api/v2/posts` | Returns `{ posts }` with up to 20 posts ordered by newest `createdAt` first. |
| `GET /api/v2/auth/me` | Requires a Firebase Bearer ID token and returns `{ uid }` for the authenticated user. |
| `POST /api/v2/media/sign` | Requires a Firebase Bearer ID token. Returns the Cloudinary upload URL, API key, signed parameters, and signature. |
| `POST /api/v2/posts` | Requires a Firebase Bearer ID token and a JSON body with `caption`, `publicId`, and `mediaType`. Verifies the uploaded asset, saves the post, and returns `{ post }`. Repeating the request for the same media public ID returns the existing post. |
| Pusher channel `hw1-feed`, event `post-created` | Carries the new post's `_id`, caption, media URL, media type, and creation time. The frontend validates the event and merges the post by `_id`. |

Protected routes return `401 Unauthorized` for missing or invalid Firebase ID tokens. The browser sends the media file directly to Cloudinary and sends the asset identifier to Express in the post creation request.

## Implementation and Verification

1. Start the backend from `HW1/server` and the frontend from `HW1/client` with `npm run dev`. Verify the health route, MongoDB connection, and descending `createdAt` index.
2. Call `POST /api/v2/media/sign` and `POST /api/v2/posts` without a token. Both returned `401 Unauthorized` in local checks.
3. Sign in with the Firebase test account, upload a file, and enter a caption. The user verified that Cloudinary served the file and that saved posts remained in the feed after a refresh.
4. Check the temporary post and upload progress. The captured browser state showed the preview, `100%`, and `Đang lưu bài` while the save was in progress.
5. Open the feed in two browser windows and publish a post in one window. The user confirmed that the Pusher synchronization test worked.
6. After the Pusher changes, `npm run build` and `npm run lint` passed in the frontend. `npm exec -- tsc --noEmit` passed in the backend.

## Evidence Limits

Verification used local terminal output, screenshots, and user-confirmed browser tests. The upload screenshot shows the save stage at `100%`. The Stories carousel uses sample content, and the Like toggle stores its state in the post card component. Local checks verified selected keyboard interactions and control states. Full WCAG 2.2 AA conformance was not verified. The frontend build completed with two Rollup warnings about annotations in Zod dependency files.