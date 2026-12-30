# Daily Progress Tracker

[![CI](https://github.com/twayibsmk/Daily-Progress-Tracker/actions/workflows/ci.yml/badge.svg)](https://github.com/twayibsmk/Daily-Progress-Tracker/actions/workflows/ci.yml)

A goal and habit tracker that shows your consistency across a whole year, a week or a single day.

![Year view showing a colour-coded grid for each month](docs/year-view.png)

*Screenshots use sample data.*

## Features

- **Goals** with categories (Health, Learning, Work, Personal, Finance) and colour labels
- **Year view:** every day colour-coded as complete, partial or empty
- **Week and day views** for checking off goals and writing daily notes
- **Stats:** today's count, current streak, completion rate and year progress
- **Accounts** with email and password; row-level security keeps each user's data private

![Week view with daily checklists and notes](docs/week-view.png)

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | React 19, TanStack Start and TanStack Router |
| Language | TypeScript |
| Styling | Tailwind CSS 4 |
| Backend | Supabase (PostgreSQL and Auth) |
| Tooling | Vite, ESLint, Prettier, GitHub Actions |
| Deploy target | Cloudflare Workers |

## Getting started

**Prerequisites:** Node.js 22+ and a [Supabase](https://supabase.com) project.

1. Clone and install

   ```bash
   git clone https://github.com/twayibsmk/Daily-Progress-Tracker.git
   cd Daily-Progress-Tracker
   npm ci
   ```

2. Set up the database: run the SQL file in [`supabase/migrations`](supabase/migrations) in your project's SQL editor.

3. Configure the environment: copy `.env.example` to `.env` and fill in your project URL and publishable (anon) key.

4. Start the dev server

   ```bash
   npm run dev
   ```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Type-check without emitting |
| `npm run format` | Format with Prettier |

## Project structure

```
src/
├── components/tracker/   # Year, week, day, goals and stats views
├── components/ui/        # Shared UI primitives
├── contexts/             # Authentication state
├── hooks/                # Data loading and updates
├── integrations/supabase # Database client and types
└── routes/               # Pages (tracker and sign-in)
supabase/migrations/      # Database schema and security policies
```

## Author

**Twayib** · [@twayibsmk](https://github.com/twayibsmk)
