# Tap & Know

AI-powered English reading + vocabulary gamification app built with **Next.js 14 App Router + TypeScript**.

## Implemented

- Reader UI: paste text → read mode → clickable word tokens.
- AI popup lookup: contextual meanings from Claude API (`/api/lookup`).
- Rainbow Rank System: click tracking in Supabase (`/api/word-click`) using DB-driven `rank_rules`.
- Auth: Supabase email/password login page.
- Wordbook page with rank grouping and free-plan blur paywall.
- Local cache for `word + sentence` lookup results in `localStorage`.

## Stack

- Next.js 14 (App Router)
- TypeScript (strict)
- Tailwind CSS
- shadcn-style UI button + Lucide icons
- Supabase (Auth + Postgres)
- Claude 3.5 Sonnet API
- Zustand (shared vocabulary rank state)

## Environment Variables

Create `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
ANTHROPIC_API_KEY=...
```

## Database Setup (Supabase SQL)

Run:

- `supabase/schema.sql`

This includes:

- `profiles`
- `user_words`
- `rank_rules`
- RLS policies and default rank seed.

## Development

```bash
npm install
npm run dev
```

## Notes

- If `ANTHROPIC_API_KEY` is missing, `/api/lookup` returns a graceful fallback message.
- Rank thresholds come from DB (`rank_rules`) so admins can tune counts without redeploying.
