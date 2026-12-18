# Decomposition

Project — Lab 6 — Ex1 — React 19, Firebase Auth & Real-Time Feed

## Scope

Ex1 combines Exercise 0.1 and Exercise 0.2 in one React 19 and TypeScript application. Users register and sign in with Firebase Email/Password, then view the feed and create posts with text, an image, or both.

Express handles the feed API, Multer handles uploads, and Pusher Channels sends each new post to connected tabs. This is a local lab setup with one shared feed.

## File Responsibilities

| File | Responsibility |
| --- | --- |
| `src/main.tsx` | Mounts the React application with `createRoot` from `react-dom/client`. |
| `tsconfig.app.json` | Enables `"strict": true` for the React source files. |
| `src/firebase.ts` | Initializes the modular Firebase SDK from Vite environment variables and exports `auth`. |
| `src/App.tsx` | Tracks Firebase auth state, validates registration and login fields with Zod, handles sign-out, and shows the feed after sign-in. |
| `src/Feed.tsx` | Loads posts, submits native `FormData`, validates API and event payloads, merges posts by `_id`, and manages the Pusher connection. |
| `vite.config.ts` | Proxies requests beginning with `/posts` to the local Express server at `http://127.0.0.1:3001`, including image requests. |
| `server/server.mjs` | Serves the feed and uploaded images, validates new posts, and publishes a Pusher event after storing a post. |
| `.env.local` | Holds the Firebase Web App configuration and the Pusher client key and cluster. |
| `server/.env.local` | Holds the Pusher app ID, key, secret, and cluster used by Express. |
| `AI.md` | Records three issues encountered during the walkthrough and how they were resolved. |

## HTTP API Contract

| Endpoint and input | Output and behavior |
| --- | --- |
| `GET /posts` | Returns `200` with an array of posts, newest first. An empty feed returns `[]`. |
| `POST /posts` with multipart fields `text` and optional `image` | Trims the text and accepts up to 1,000 characters. A post needs text or an image. Images can be JPEG, PNG, or WebP and must be at most 4 MB. Returns `201` with the created post, `400` for invalid input, or `413` for an oversized upload. |
| `GET /posts/:id/image` | Returns the stored image with its content type, or `404` if no image exists for that ID. |

Each post contains `_id`, `text`, `imageUrl`, and `createdAt`. Express generates `_id` as a UUID and `createdAt` as an ISO timestamp. The `imageUrl` field is either a relative `/posts/:id/image` URL or `null`. The browser sets the multipart boundary when sending native `FormData`.

## Authentication and Realtime Lifecycle

1. `App.tsx` subscribes to Firebase auth state in an effect and returns the unsubscribe callback. Changes to username, email, or password inputs leave the subscription in place.
2. Registration validates the display name, email, and password with Zod, creates a Firebase user, and saves the display name. Login validates the credentials and signs in with the same Firebase project.
3. When the signed-in feed mounts, it subscribes to Pusher's public `posts` channel. It fetches the feed after the subscription succeeds, with a fallback fetch if setup takes longer than three seconds.
4. When the user posts, Express stores the new record and publishes `post-created` with that post as its payload. The sender also receives the created post in the HTTP response.
5. React merges the HTTP response and incoming events by `_id`. The `post-created` handler updates the feed without fetching `/posts`. Each rendered article uses `key={post._id}`.
6. When the feed unmounts, cleanup aborts the pending feed request, clears the timer, calls `channel.unbind_all()`, unsubscribes from `posts`, and calls `pusher.disconnect()`.

## Accessibility and Form Handling

- Registration and login use a native `<dialog>` opened with `showModal()`. The dialog uses `aria-labelledby` to identify its title.
- The auth and feed forms use `useId()` to link each label to its input with `htmlFor`.
- The forms use `onSubmit` and native buttons. Errors are rendered with `role="alert"`.

## Implementation and Verification

1. From `Ex1/server`, run `node --env-file=.env.local server.mjs`. From `Ex1`, run `npm run dev` and open the URL shown by Vite.
2. Register a test account, sign out, and sign in again with the same email and password. Verify that the feed appears after sign-in.
3. Submit a post with text and a supported image. Verify that both appear in the feed.
4. Open two signed-in tabs. In the receiving tab, check that the WebSocket initiated by `Feed.tsx` shows status `101` in DevTools.
5. After the receiving tab loads the feed, clear its Network log and create a post from the other tab. Verify that the new post appears once in each tab and that receiving `post-created` causes no extra `GET /posts` request.
6. Run `npm run build` from `Ex1` to check TypeScript and generate the Vite build.

## Evidence Limits

The user confirmed signing in, viewing an uploaded image, and receiving a new post across two tabs. A screenshot showed WebSocket status `101`. The final build and Network checks were reported by the user. The terminal output and the final Network capture were not shared.

Express stores posts and images in memory, so restarting the backend clears the feed. Firebase gates the feed UI. The local Express routes and the Pusher channel have no per-user authorization.