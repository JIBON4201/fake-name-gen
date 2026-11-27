# Fake Name Generator

AI-powered single-page website that generates random human names using the OpenRouter API.

## Tech stack

- Next.js 16 (App Router), TypeScript
- Tailwind CSS v4
- npm

## Getting started

```bash
npm install
cp .env.example .env.local
# Edit .env.local and set OPENROUTER_API_KEY and OPENROUTER_MODEL
npm run dev
```

Open http://localhost:3000.

## Scripts

- `npm run dev` — start development server
- `npm run build` — production build
- `npm run start` — production server
- `npm run lint` — run ESLint

## Architecture

- `src/app/api/generate-names/route.ts` — secure backend endpoint (`POST /api/generate-names`). All OpenRouter calls happen server-side; the API key is never exposed to the browser.
- `src/app/page.tsx` + `src/components/NameGenerator.tsx` — client UI: generator form and results.
- `src/lib/countries.ts` — supported countries, genders, and quantity limits.
- `src/lib/rate-limit.ts` — in-memory fixed-window rate limiter (25 requests per minute per IP).

## Security

- `OPENROUTER_API_KEY` is read only in the API route (Node.js server environment).
- No OpenRouter calls from frontend code.
- Request body validated (gender, country, quantity 1–50).
- Request size capped at 100 KB.
- 30-second upstream timeout.
- Generic error messages returned to clients; internals logged server-side without secrets.

## SEO

Page title, meta description, canonical URL (`NEXT_PUBLIC_SITE_URL`), Open Graph, and Twitter card metadata are defined in `src/app/layout.tsx`.
