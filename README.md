# FlashyCardy

A modern flashcard app built to practice full-stack development with the latest Next.js ecosystem — authentication, database access, server actions, and a clean component-driven UI all in one project.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router, Server Components, Server Actions) |
| Auth | [Clerk](https://clerk.com) |
| Database | [Neon](https://neon.tech) (serverless Postgres) |
| ORM | [Drizzle ORM](https://orm.drizzle.team) |
| UI | [shadcn/ui](https://ui.shadcn.com) + [Tailwind CSS v4](https://tailwindcss.com) |
| Language | TypeScript |

## Features

- **Authentication** — sign up / sign in via Clerk, all routes protected by middleware
- **Deck management** — create, view, and delete flashcard decks scoped to the logged-in user
- **Card management** — add front/back cards to any deck
- **Dashboard** — overview of your decks and recent study activity
- **Type-safe DB access** — Drizzle ORM with inferred TypeScript types, zero raw SQL

## Project Highlights

- All data fetching lives in **Server Components** — no `useEffect` data fetching
- All mutations are implemented as **Server Actions** with Zod validation
- Auth is enforced server-side via `auth()` — client-supplied user IDs are never trusted
- Clean separation between UI components and data access logic

## Getting Started

### Prerequisites

- Node.js 20+
- A [Neon](https://neon.tech) database (free tier works)
- A [Clerk](https://clerk.com) application (free tier works)

### Setup

```bash
# Install dependencies
npm install

# Copy environment variables and fill in your keys
cp .env.example .env.local

# Push the schema to your database
npm run db:migrate

# Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Variables

```env
DATABASE_URL=          # Neon connection string
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
```

## Database Scripts

```bash
npm run db:generate   # Generate a new migration from schema changes
npm run db:migrate    # Apply pending migrations
npm run db:studio     # Open Drizzle Studio to browse your data
```

## Project Structure

```
src/
├── app/
│   ├── dashboard/    # Protected dashboard page
│   └── page.tsx      # Landing / sign-in page
├── components/
│   ├── ui/           # shadcn/ui primitives
│   └── navbar.tsx
├── db/
│   └── schema.ts     # Drizzle table definitions & inferred types
└── lib/
    ├── db.ts         # Drizzle client
    └── utils.ts      # cn() helper
```
