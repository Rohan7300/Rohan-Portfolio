# Portfolio Plan

## Completed

- Replaced the previous eye background with a photographic, editorial-style portfolio design using the existing Bricolage Grotesque and IBM Plex Sans fonts.
- Added shared navigation for Home, About, Journal, and Contact.
- Built a home page with a full-width hero, selected work, and a swipeable project gallery with previous/next controls.
- Added an About page with experience, skills, and education.
- Added a Journal page with articles on release engineering, Kubernetes, and observability.
- Added a MongoDB-backed discussion board with public threads, replies, and authenticated image attachments; posting requires a verified email and enabled authenticator MFA.
- Added a Contact page with email and LinkedIn links and the existing contact form.
- Added responsive layouts, reduced-motion support, and accessible navigation and gallery controls.
- Verified lint and production build; Home, About, Journal, and Contact routes return HTTP 200.

## Phase 2 — Completed

- Linked each About-page skill to its official documentation in a new tab, including individual AWS services.
- Updated Journal article blocks to use responsive, optimized images with descriptive alt text.
- Allowed only the Unsplash image host through Next image optimization and the site's image Content Security Policy.
- Verified the skills data still exposes labels as strings through `/api/profile`.

## Follow-up

- Add Resend and Google AI Studio credentials to the production secret manager, verify the sender domain, and run real email-verification, password-reset, and assistant-answer tests.
- Add chatbot usage budgets, answer-quality checks, and operational monitoring before making it available at higher traffic.
- Add moderation, report/flag workflows, and an admin review queue before opening public posting broadly.
- Add retention/deletion controls for community content.

## Phase 3 — MongoDB Community

- Connected the server-side MongoDB driver using `MongoDb_URI` from ignored `.env.local`; sanitized `.env.example` to contain a placeholder only.
- Created the `rohan_portfolio` database and `community_posts` collection with a creation-time index.
- Replaced browser-local post/reply storage with shared MongoDB-backed GET, POST, and reply endpoints.
- Added input-size/content validation, same-origin checks, basic in-memory rate limits, and a public-board disclaimer.
- Pinned the patched MongoDB driver and updated the minimum Node.js runtime to `20.19` to avoid known critical driver advisories.
- Image uploads were later completed in Phase 6 using MongoDB GridFS.

## Phase 4 — Shared Abuse Controls

- Moved post and reply rate limits from process memory into atomic MongoDB fixed-window counters.
- Added a MongoDB TTL index so old rate-limit counters expire automatically; IP addresses are hashed before storage.
- Kept image upload, verified accounts, and admin moderation as separate future work.

## Phase 5 — Accounts and Assistant

- Added MongoDB-backed email/password accounts, email verification, password reset, persistent sessions, and logout through Better Auth.
- Added authenticator-app TOTP MFA, single-use recovery codes, trusted-device sessions, and an account security screen.
- Required a verified email and enabled MFA on the server before users can post or reply; post authors now come from the verified session, not request data.
- Added a DevOps assistant panel and a server-only Gemini API route using `gemini-3.5-flash-lite`, with bounded text input, quota-specific errors, request limits, no model tools, and no database imports.
- Documented server-only `BETTER_AUTH_SECRET`, `RESEND_API_KEY`, `EMAIL_FROM`, and `api_key` configuration. Provider credentials are intentionally not stored in the repository.
- Verified full checks and fail-closed behavior with missing mail/AI credentials; live email and generated AI answers need configured provider keys.
- Deferred moderation/admin review and community retention controls.

## Phase 6 — Community Image Attachments

- Added an image picker and local preview to the authenticated community composer, with required alt text.
- Added authenticated multipart post support and 2 MB limits for JPEG, PNG, and WebP files; the server verifies file signatures instead of trusting browser MIME labels.
- Stored image bytes in MongoDB GridFS and serves them only when referenced by a public community post, with restrictive response headers.
- Kept Resend and OpenAI credentials server-only; no public or third-party API keys are used.
- Tested GridFS delivery against a temporary image and removed the test post and file afterward.
