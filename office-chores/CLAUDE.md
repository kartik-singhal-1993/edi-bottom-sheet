# Office Chores

A full-stack web app for team-based chore scheduling. Teams create recurring chores, assign them to members, and track completion on a monthly calendar.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite, TanStack Query, React Big Calendar |
| Backend | Express 4, TypeScript, better-sqlite3 |
| Database | SQLite (WAL mode) |

## Project Structure

```
office-chores/
├── client/src/
│   ├── api.ts          # Typed fetch wrapper (generic request<T>)
│   ├── types.ts        # Shared frontend types (Chore, TeamMember, etc.)
│   ├── hooks/          # Domain hooks wrapping React Query (useChores, useMembers, useCalendar)
│   └── components/     # CalendarView/, MembersPanel/, ChoreModal/
└── server/src/
    ├── index.ts        # Express app setup, middleware, static serving
    ├── db.ts           # DB connection + schema initialization
    ├── types.ts        # Backend types (ChoreWithAssignee, etc.)
    ├── routes/         # members.ts, chores.ts, calendar.ts, completions.ts
    └── lib/
        └── recurrence.ts   # Occurrence expansion logic (none/daily/weekly)
```

## Essential Commands

```bash
# Development (both client + server)
npm run dev

# Individual services
npm run dev:client    # Vite on :5173 (proxies /api → :3001)
npm run dev:server    # Express on :3001 with hot-reload

# Production build
npm run build
```

Client lint: `cd client && npm run lint`

## Key Behaviors

- **Database**: SQLite file auto-created at `server/chores.db` on first run from `server/src/schema.sql`
- **API proxy**: Vite dev server proxies `/api/*` to `localhost:3001` (`client/vite.config.ts:7`)
- **SPA fallback**: Express serves `client/dist/` in production and falls back to `index.html` for unknown routes (`server/src/index.ts`)
- **Dates**: Stored as UTC strings (`YYYY-MM-DD`) throughout — no timezone conversion
- **Recurrence**: Expanded server-side per calendar month request, not stored as individual rows

## Additional Documentation

| File | When to check |
|---|---|
| `.claude/docs/architectural_patterns.md` | Adding features, understanding data flow, modifying API or state management |

**IMPORTANT**

When you work on a new feature or bug, create a git branch first. then work on the changes in that branch for the remained of the session
