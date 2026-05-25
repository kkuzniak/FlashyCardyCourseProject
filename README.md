# FlashyCardy

A modern flashcard app for creating decks, studying with flip cards, and generating cards with AI. Built as a hands-on full-stack project with the latest Next.js ecosystem.

**This app was fully created with [vibe coding](https://cursor.com)** — designed and implemented iteratively in Cursor through natural-language prompts, agent-assisted refactors, and project rules rather than a traditional spec-first workflow.

## What it does

- **Decks & cards** — create, edit, and delete decks; add and manage front/back flashcards per deck
- **Study mode** — flip cards, shuffle the deck, track progress, and review until you finish a session
- **AI generation (Pro)** — generate a batch of flashcards from a topic using the Vercel AI SDK and OpenAI structured output
- **Subscriptions** — free tier (up to 3 decks) and Pro (unlimited decks + AI) via Clerk Billing
- **Secure by default** — every query and mutation is scoped to the signed-in user; ownership is verified server-side

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org) (App Router, Server Components, Server Actions) |
| Auth & billing | [Clerk](https://clerk.com) |
| Database | [Neon](https://neon.tech) (serverless Postgres) |
| ORM | [Drizzle ORM](https://orm.drizzle.team) |
| AI | [Vercel AI SDK](https://sdk.vercel.ai) + [OpenAI](https://openai.com) |
| UI | [shadcn/ui](https://ui.shadcn.com) + [Tailwind CSS v4](https://tailwindcss.com) |
| Language | TypeScript |

## Architecture highlights

- Data fetching in **Server Components** via helpers in `src/db/queries/` — no client-side `useEffect` fetching
- Mutations as **Server Actions** with **Zod** validation
- Auth enforced with `auth()` from Clerk; deck ownership checked before any card operation
- Route protection via Clerk middleware in `src/proxy.ts`
- UI built exclusively with **shadcn/ui** components (dark mode)

## Getting started

### Prerequisites

- Node.js 20+
- A [Neon](https://neon.tech) database (free tier works)
- A [Clerk](https://clerk.com) application with Billing enabled for plan gating (optional for local dev without Pro features)
- An [OpenAI API key](https://platform.openai.com) if you want to test AI flashcard generation

### Setup

```bash
# Install dependencies
npm install

# Create .env.local and add the variables listed below

# Push the schema to your database
npm run db:migrate

# Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment variables

```env
DATABASE_URL=                          # Neon connection string
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
OPENAI_API_KEY=                        # Required for AI card generation (Pro)
```

Configure Clerk Billing plans in the Clerk dashboard (`free_user` with `3_deck_limit`, `pro` with `unlimited_decks` and `ai_flashcard_generation`) to match the app’s feature checks.

## Database scripts

```bash
npm run db:generate   # Generate a new migration from schema changes
npm run db:migrate    # Apply pending migrations
npm run db:studio     # Open Drizzle Studio to browse your data
```

## Project structure

```
src/
├── app/
│   ├── actions/          # Server Actions (decks, cards, AI generation)
│   ├── dashboard/        # Deck list
│   ├── decks/[deckId]/   # Deck detail + study session
│   ├── pricing/          # Plans & upgrade
│   ├── layout.tsx
│   └── page.tsx          # Landing / sign-in
├── components/
│   ├── ui/               # shadcn/ui primitives
│   └── …                 # Deck/card dialogs, study UI, pricing, etc.
├── db/
│   ├── schema.ts         # Drizzle tables & types
│   └── queries/          # All database access helpers
├── lib/
│   ├── db.ts             # Drizzle client (Neon)
│   └── utils.ts
└── proxy.ts              # Clerk middleware
```

## Vibe coding notes

This repository is intentionally a **learning and experimentation** codebase: features were added incrementally (auth → CRUD → study mode → billing → AI) with Cursor rules under `.cursor/rules/` guiding patterns (data access, Clerk scoping, shadcn-only UI, etc.). If you fork it, treat the rules and query helpers as the source of truth for how new features should fit in.

## License

Private / course project — use and adapt as you like for learning.
