# Portfolio Plan

## Completed

- Replaced the previous eye background with a photographic, editorial-style portfolio design using the existing Bricolage Grotesque and IBM Plex Sans fonts.
- Added shared navigation for Home, About, Journal, and Contact.
- Built a home page with a full-width hero, selected work, and a swipeable project gallery with previous/next controls.
- Added an About page with experience, skills, and education.
- Added a Journal page with articles on release engineering, Kubernetes, and observability.
- Added a discussion-board prototype with display names, text and image posts, and replies. Preview data is stored in the visitor's browser only.
- Added a Contact page with email and LinkedIn links and the existing contact form.
- Added responsive layouts, reduced-motion support, and accessible navigation and gallery controls.
- Verified lint and production build; Home, About, Journal, and Contact routes return HTTP 200.

## Phase 2 — Completed

- Linked each About-page skill to its official documentation in a new tab, including individual AWS services.
- Updated Journal article blocks to use responsive, optimized images with descriptive alt text.
- Allowed only the Unsplash image host through Next image optimization and the site's image Content Security Policy.
- Verified the skills data still exposes labels as strings through `/api/profile`.

## Follow-up

- Connect the discussion board to MongoDB so posts and replies are shared across visitors and devices.
- Add real authentication and secure sessions before enabling accounts or presenting the local display-name flow as login.
- Decide how uploaded images will be stored and moderated when the community backend is added.
