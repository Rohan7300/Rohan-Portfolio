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
- Next.js 16.5.x gets a security release on 2026-12-15: after it ships, run `npm update next` and `npm audit`.
