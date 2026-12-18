# Project Rules

Project — Lab 6 — Ex1 — React 19, Firebase Auth & Real-Time Feed

## Project Structure

- Keep the React and Vite app at the `Ex1` root and the Express API in `Ex1/server`. Install browser dependencies such as `pusher-js` at the root and backend dependencies such as `pusher` and `multer` in `server`.
- Keep the React entry point in `src/main.tsx`, Firebase initialization in `src/firebase.ts`, authentication and dialogs in `src/App.tsx`, and feed state and Pusher subscriptions in `src/Feed.tsx`.
- Keep the posts API, upload handling, and event publishing in `server/server.mjs`. Keep the development proxy in `vite.config.ts`.
- Keep `PROJECT_RULES.md`, `DECOMPOSITION.md`, and `AI.md` at the `Ex1` root. Exclude `node_modules/`, `dist/`, and local environment files from Git.

## Local Setup and Environment

- From `Ex1/server`, run `node --env-file=.env.local server.mjs`. In a separate terminal at `Ex1`, run `npm run dev` and open the URL printed by Vite.
- Proxy `/posts` and its image requests to `http://127.0.0.1:3001` during local development.
- Keep the Firebase Web App configuration and the Pusher client key and cluster in `Ex1/.env.local`. Treat every `VITE_*` value as visible to the browser.
- Keep `PUSHER_APP_ID`, `PUSHER_KEY`, `PUSHER_SECRET`, and `PUSHER_CLUSTER` in `Ex1/server/.env.local`. Use values from the same Channels app on both sides. Restart the affected process after changing its environment file.

## React, TypeScript, and Authentication

- Mount React 19 with `createRoot` from `react-dom/client` and keep `"strict": true` in `tsconfig.app.json`.
- Use the modular Firebase SDK and enable the Email/Password provider in Firebase Authentication. Use TypeScript types and Zod schemas for registration and login inputs.
- Subscribe to `onAuthStateChanged` in an effect and return its unsubscribe callback. Keep username, email, and other input values out of the effect's dependencies so typing leaves the listener in place.
- Show the feed after sign-in and unmount it on sign-out.

## Feed and Uploads

- Load the initial feed through `GET /posts`. Submit new posts through `POST /posts` with native browser `FormData`, using `text` and `image` as field names. Let the browser set the multipart header and boundary.
- Trim text on the backend and allow up to 1,000 characters. Require text or an image. Accept JPEG, PNG, and WebP images up to 4 MB.
- Use `post._id` as the React list key. Store posts and images in memory for this local lab, where restarting the server clears test data.

## Real-Time Delivery

- Publish `post-created` on the Pusher `posts` channel when Express creates a post. Send the new post as the event payload.
- Merge the initial feed, POST responses, and incoming events by `_id`. Handle each `post-created` event by merging that post into React state without fetching the full collection again.
- When the feed unmounts, abort any pending feed load, clear the fallback timer, call `channel.unbind_all()`, unsubscribe from `posts`, and call `pusher.disconnect()`.

## Accessibility and Forms

- Use native `<dialog>` elements for sign-in and registration. Give each dialog an accessible name and associate labels with their inputs using `useId()` and `htmlFor`.
- Use native form `onSubmit` handlers and semantic `<button>` elements for form and feed actions. Display validation and request errors in the interface.
- Use CSS for centering and keep debugging logs outside JSX render expressions.

## Verification and Submission

- Test registration, sign-out, and sign-in with a test account. Submit a post with text and a supported image and check that both appear.
- Open two signed-in tabs and post from the first tab. Confirm the second tab receives one copy without a reload. In DevTools, verify the Pusher socket shows `101` and receiving the event triggers no additional `GET /posts`.
- Run `npm run build` from `Ex1` to check the TypeScript and Vite build.
- Record walkthrough issues, fixes, and observed results in `AI.md`. Identify results confirmed by screenshots and those reported by the user.