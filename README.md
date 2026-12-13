# Rohan Negi – portfolio (Next.js 16)

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint       # ESLint (eslint-config-next, core-web-vitals)
npm run audit:prod # npm audit, high severity and above, production deps
npm run build
npm run check      # lint + audit + build
```

- Edit `data/profile.js` to change the content. It also feeds `GET /api/profile`.
- `POST /api/contact` validates, rate-limits and logs messages. Wire up an email provider at the TODO.
- Community accounts use MongoDB-backed email/password sessions, verified email and TOTP MFA. Set `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `RESEND_API_KEY`, and `EMAIL_FROM` in the hosting environment to enable account email.
- The DevOps assistant calls Google's Gemini API only from `/api/assistant`. Set `api_key` to a Google AI Studio key and `name` to an available Gemini model (default: `gemini-3.5-flash-lite`) on the server. The assistant has no database tools or mutation routes; quota exhaustion is reported as an out-of-service state.
- Community posts can include one JPEG, PNG, or WebP image up to 2 MB. Images are signature-checked, stored in MongoDB GridFS, and served only when attached to a public post.
- Keep `MongoDb_URI`, `BETTER_AUTH_SECRET`, `RESEND_API_KEY`, and `api_key` server-only. Never prefix them with `NEXT_PUBLIC_` or put real values in `.env.example`.
- Never use API keys copied from public websites or repositories. Create provider keys under the site's own accounts, restrict them where possible, and rotate any key that has been exposed.
- Generate a unique auth secret for each environment, for example with `openssl rand -base64 32`. Resend requires a verified sender domain before account emails can be delivered.
- Next.js 16.5.x gets a security release on 2026-12-15: after it ships, run `npm update next` and `npm audit`.
