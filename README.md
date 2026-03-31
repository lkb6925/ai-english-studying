# Tap & Know

AI-powered English reading app with contextual word lookup, rainbow rank gamification, and a paywalled wordbook.

## Stack
- Next.js 14 (App Router) + TypeScript (strict)
- Tailwind CSS + shadcn-style UI primitives
- Supabase (Auth + Postgres)
- Claude 3.5 Sonnet (`/api/lookup`)
- Zustand (token rank state)

## Features implemented
1. **Text Viewer**: paste text → reader mode → clickable word tokens.
2. **AI Popup**: click token to call `/api/lookup`, display contextual meanings.
3. **Rainbow Rank**: click token to call `/api/word-click`, increment `click_count`, apply `rank_color` from `rank_rules`.
4. **Wordbook + Paywall**: `/wordbook` fetches grouped words and blurs list for free plan.
5. **Auth page**: `/auth` email/password sign-in and sign-up.

## Environment variables
Create `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
ANTHROPIC_API_KEY=...
# optional demo mode for API calls without auth wiring
NEXT_PUBLIC_DEMO_USER_ID=...
```

## SQL setup
Run `supabase/schema.sql` in Supabase SQL editor.

## Run
```bash
npm install
npm run dev
```
