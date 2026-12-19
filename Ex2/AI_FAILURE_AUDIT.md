# AI Failure Audit

Project — Lab 6 — Ex2 — Signed Media Upload with Express 5, Mongoose 8, Cloudinary, Firebase Auth & React

## Failure 1 — The Cloudinary recommendation omitted a signing requirement

### Detection

The user asked whether Cloudinary was allowed for Ex2. Exercise 1.1 and Sprint 2 listed Cloudinary as a direct-upload option. Exercise 1.2 also specified a presigned URL with a lifetime of at most 300 seconds and a signed Content-Type.

### Cause

The AI recommended Cloudinary as an alternative to R2 before checking how Cloudinary handled those two requirements. The signed upload used in the walkthrough sends signed parameters in a POST request. Cloudinary documents an upload signature lifetime of one hour from the signed timestamp.

### Fix

The AI clarified the difference and continued with the Cloudinary option the user selected. The signing endpoint checked the client's declared MIME type and file size before issuing upload parameters. The walkthrough recorded the 300-second expiry and signed Content-Type as unmet criteria for this implementation.

### Verification

The user shared a terminal screenshot showing that the direct Cloudinary upload returned `public_id` and `secure_url`. The user later reported that the post API returned an ID and author information. These checks confirmed the upload and save flow. Compliance with the two presigned PUT criteria remained unresolved.

### Lesson

Check each provider's signing contract against the exercise requirements before recommending it. A successful upload verifies the flow, while expiry and signed headers require their own checks.

## Failure 2 — A duplicate import prevented Express from starting

### Detection

Node stopped with `SyntaxError: Identifier 'createImageUpload' has already been declared` when the user ran `node --env-file=.env server.mjs`.

### Cause

The walkthrough supplied a replacement import when it added `getUploadedImage`. The edited file contained both the original import and the replacement. Both declared `createImageUpload` in the same module.

### Fix

The AI identified the two lines in the pasted file and showed the corrected import block. The user removed the original line and kept one import containing both `createImageUpload` and `getUploadedImage`.

### Verification

After the correction, the user reported that `POST /api/v2/posts` returned a post ID and author information. The image already uploaded to Cloudinary was reused for that test.

### Lesson

For incremental edits, show the final import block and call out the exact line to remove. Run `node --check server.mjs` before restarting the server.

## Failure 3 — The Firebase login walkthrough missed how to paste into the PowerShell prompt

### Detection

The Firebase login test initially returned HTTP 400. A later attempt failed with `curl: (3) URL rejected: Bad query`. The user then shared a screenshot showing `^V` at the Web API Key prompt when they pressed Ctrl+V.

### Cause

The AI's walkthrough omitted the paste shortcut for the active terminal prompt. In that session, Ctrl+V entered `^V` instead of pasting the copied value. The screenshot established the paste problem, though the exact input sent during the earlier HTTP 400 attempt was unavailable.

### Fix

The AI instructed the user to clear `^V`, copy only the API key value from `firebaseConfig`, and paste it with Ctrl+Shift+V in the VS Code terminal. The revised command also URL-encoded the key before adding it to the query string and prompted for the demo password with masked input.

### Verification

The user shared terminal output showing `Dang nhap Firebase thanh cong`. The login script printed that message only after Firebase returned an ID token.

### Lesson

Give the terminal-specific paste shortcut when asking for interactive input. Show how to copy the value without its surrounding configuration syntax and report the login result without printing the token.

## Other validation

- The user reported that the Multer avatar endpoint accepted a valid image and returned the expected HTTP 400 for a text file with a `.png` extension and HTTP 413 for a 6 MB file.
- The user confirmed that `POST /api/v2/media/sign` returned HTTP 401 when the request omitted a Firebase ID token.
- The Sprint 2 frontend was provided with Firebase sign-in, Cloudinary upload progress, and a request to save the post in MongoDB.

## Evidence limits

Testing was performed locally. The conversation contains the Cloudinary upload and Firebase login confirmations, along with the user's reports about post creation and avatar validation. The combined Firebase and Zod HTTP status output and the final browser-based upload and save screenshot had not been supplied when this audit was written.