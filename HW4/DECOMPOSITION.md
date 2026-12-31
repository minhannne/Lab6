# Decomposition

Project — Lab 6 — Homework 4 — #JusticeForHimassTanVuu Evidence Feed with Cloudinary Signed Direct Upload

## Scope

HW4 implements an evidence feed with a React and TypeScript frontend, an Express backend, Firebase Authentication, and Cloudinary image storage.

Users sign in, select an image, and write a caption. The backend verifies the Firebase ID token and issues signed upload parameters. The browser uploads the image directly to Cloudinary, then sends the image URL and caption to the backend to create a post.

The backend stores post metadata in a local JSON file. The feed displays the image, caption, author, and date. The **Verify Evidence** button toggles a local UI state for each card.

## File Responsibilities

| File | Responsibility |
| --- | --- |
| `HW4/client/package.json` and `package-lock.json` | Define frontend commands, dependencies, and resolved package versions. |
| `HW4/client/src/App.tsx` | Mounts the authentication form and the evidence upload and feed interface. |
| `HW4/client/src/firebase.ts` | Initializes the Firebase web app and exports the authentication instance. |
| `HW4/client/src/AuthForm.tsx` | Handles registration and sign-in with email and password. |
| `HW4/client/src/EvidenceUpload.tsx` | Tracks authentication state, loads posts, requests signed parameters, uploads images to Cloudinary, and saves posts through the backend. |
| `HW4/client/src/components/EvidencePostCard.tsx` | Renders the author, date, image, caption, and verification toggle. |
| `HW4/client/src/types/post.ts` | Defines the frontend `Post` type. |
| `HW4/client/src/App.css` | Styles the post cards, images, and keyboard focus indicator. |
| `HW4/server/package.json` and `package-lock.json` | Define backend dependencies and resolved package versions. |
| `HW4/server/tsconfig.json` | Configures strict TypeScript checks with `src` as the source root and `dist` as the output directory. |
| `HW4/server/src/index.ts` | Starts Express on port 3001 and mounts the signing and post routes. |
| `HW4/server/src/middleware/auth.ts` | Initializes Firebase Admin, checks Bearer ID tokens, and makes the verified user available to protected routes. |
| `HW4/server/src/routes/cloudinarySign.ts` | Issues signed Cloudinary upload parameters for the `evidence-feed` folder. |
| `HW4/server/src/routes/posts.ts` | Validates post submissions, saves posts, and returns the feed. |
| `HW4/server/evidence-posts.json` | Stores local post metadata. The backend creates this file when the first post is saved. |
| `HW4/server/.env` and `serviceAccountKey.json` | Supply local Cloudinary and Firebase Admin credentials to the backend. |
| `HW4/server/.gitignore` | Excludes local credentials, generated files, and the post data file from Git. |

## Application Contracts

| Feature | Input and behavior |
| --- | --- |
| Authentication | Firebase Authentication handles email and password registration and sign-in. Protected API requests include `Authorization: Bearer <Firebase ID token>`. |
| Upload signing | `POST /sign-cloudinary` returns `signature`, `timestamp`, `folder`, `apiKey`, `cloudName`, and `ttl: 3600` to an authenticated caller. The API secret stays on the server. |
| Unauthorized requests | Protected routes return HTTP 401 when the token is missing or invalid. |
| Direct image upload | The browser sends the image and signed parameters to Cloudinary using `FormData` and reads the returned `secure_url`. |
| Post creation | `POST /posts` accepts a Cloudinary image URL and a caption of 1–500 characters after trimming. The backend checks that the URL matches the configured Cloudinary environment and derives the author label from the verified Firebase user. |
| Feed retrieval | `GET /posts` returns saved posts to authenticated users, newest first. Posts persist across page reloads. |
| Post card | Shows the author, date, image, and caption. The image uses native lazy loading. The verification button exposes its toggle state through `aria-pressed`. |

## Implementation and Verification

1. Scaffold the React and TypeScript frontend with Vite and initialize the Express backend. The user confirmed that both applications started locally.

2. Configure Firebase Authentication for email and password. The user registered successfully and confirmed that the account appeared in Firebase Console.

3. Add Firebase Admin middleware and mount the Cloudinary signing route. Direct Express route checks returned HTTP 401 for requests with a missing or invalid token.

4. Connect the upload form to the signing route and Cloudinary. The user uploaded a test image and confirmed that the uploaded image opened successfully.

5. Render uploaded images in `EvidencePostCard`. The user confirmed that the card displayed the image, author, date, and caption, and that **Verify Evidence** toggled its state.

6. Add authenticated post creation and retrieval. The user created a new post and confirmed that it remained visible after refreshing the page.

7. Run TypeScript checks for the frontend and backend and targeted ESLint checks on the changed frontend files. These checks passed. The full production build could not complete in the verification environment because the build command lacked permission to write to a temporary directory.

## Delivery Status

| Deliverable | Status |
| --- | --- |
| Firebase registration | Verified in the browser and Firebase Console |
| Cloudinary signed direct upload | Verified through a successful browser upload |
| HTTP 401 for missing and invalid tokens | Verified through direct Express route checks |
| Post creation and persistence | Verified by creating a post and refreshing the page |
| Evidence card and verification toggle | Verified in the browser |
| TypeScript and targeted ESLint | Passed |
| One-hour signature validity | Documented by Cloudinary; expiry was not tested end to end |
| Full WCAG 2.2 AA conformance | Not assessed |
| Production build | Not confirmed due to a temporary-directory write restriction |

## Evidence Limits

The tested flow used the local development servers. The HTTP 401 checks exercised the Express routes directly. The user confirmed the successful upload, card interaction, and persistence in the browser.

The signing response reports `ttl: 3600`. Cloudinary enforces the validity window using the signed timestamp. An upload attempt with an expired signature was not tested.

The verification toggle represents UI state only. It does not establish the authenticity of the image or persist across reloads. Post metadata is stored in a local JSON file, and image files are stored in Cloudinary.