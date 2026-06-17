## Cursor Cloud specific instructions

This is a Next.js 16 (App Router, TypeScript, Tailwind v4) + Supabase project.

- Dependencies are installed automatically by the startup update script (`npm install`).
- Standard commands live in `package.json`: `npm run dev`, `npm run build`, `npm run lint`, `npm start`.
- `npm run dev`/`npm run build` use Turbopack and serve on port 3000.
- Supabase is wired via `@supabase/ssr` in `src/utils/supabase/` (`client.ts` for browser, `server.ts` for server components). `src/utils/supabase/config.ts` falls back to placeholder URL/key when env vars are missing, so `npm run build` and `npm run dev` pass WITHOUT real Supabase credentials. Do not "fix" this by making the build require env vars.
- Real Supabase credentials go in `.env.local` (copy from `.env.example`): `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Without them the app serves demo gear data (`src/lib/gear.ts`); the homepage badge and `/api/health` report `supabaseConfigured: false`.
- Health check: `GET /api/health` returns app + Supabase config status.

<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->
