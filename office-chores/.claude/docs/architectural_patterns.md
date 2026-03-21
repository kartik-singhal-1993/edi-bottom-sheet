# Architectural Patterns

## 1. Domain Hooks (Frontend State Management)

All server state lives in custom hooks in `client/src/hooks/`, each wrapping TanStack Query:

- `useChores.ts` — CRUD for chores
- `useMembers.ts` — CRUD for team members
- `useCalendar.ts` — monthly occurrence fetching + completion toggles

**Pattern:** Each hook exports a query (read) and one or more mutations (write). Mutations explicitly invalidate related query keys to trigger refetches.

```
useMembers.ts:45  → invalidates ['members'] and ['chores'] on delete
useCalendar.ts    → invalidates ['calendar'] on completion toggle
useChores.ts      → invalidates ['chores'] and ['calendar'] on CRUD
```

**Why this matters:** When adding a mutation, always consider which query keys need invalidation. Forgetting to invalidate `['calendar']` when modifying chores will leave the calendar stale.

## 2. Typed API Client

`client/src/api.ts` provides a single generic `request<T>` function. All hooks use this — no raw `fetch` calls in components or hooks.

- Handles `204 No Content` by returning `null`
- Throws on non-OK responses
- Base URL is relative (relies on Vite proxy in dev, same-origin in prod)

## 3. Server-Side Recurrence Expansion

Recurring chores are stored once in the `chores` table with `recurrence_type` and `recurrence_days` (JSON array of weekday numbers). They are **not** pre-materialized into rows.

`server/src/lib/recurrence.ts` — `getOccurrencesInMonth(chore, year, month)` expands a chore into occurrence dates for a given month. The `/api/calendar` route calls this for every chore before returning.

**Implication:** Adding a new recurrence type requires changes in:
1. `server/src/lib/recurrence.ts` — expansion logic
2. `server/src/schema.sql` — if the `recurrence_type` check constraint changes
3. `client/src/components/ChoreModal/RecurrenceFields.tsx` — UI fields
4. `client/src/types.ts` — `RecurrenceType` union

## 4. RESTful Route Modules (Backend)

Each domain has its own Express router file in `server/src/routes/`, mounted in `server/src/index.ts`:

- `GET/POST/PUT/DELETE /api/members` → `routes/members.ts`
- `GET/POST/PUT/DELETE /api/chores` → `routes/chores.ts`
- `GET /api/calendar?year=&month=` → `routes/calendar.ts`
- `POST/DELETE /api/completions` → `routes/completions.ts`

HTTP status conventions used: `201` (created), `204` (deleted), `400` (bad input), `404` (not found), `409` (conflict/duplicate), `500` (db error).

## 5. Idempotent Completions

`chore_completions` has a `UNIQUE(chore_id, occurrence_date)` constraint. `POST /api/completions` treats a duplicate insert as success (returns 200), so the client can safely toggle without de-duplicating. `server/src/routes/completions.ts` documents this explicitly.

## 6. Soft Member Deletion

Deleting a team member sets `assignee_id = NULL` on their chores (no cascade delete). Chores persist but become unassigned. This is enforced via `ON DELETE SET NULL` in `server/src/schema.sql`.

## 7. Component Composition (Frontend)

`App.tsx` owns layout and modal open/close state, passing callbacks (`onEditChore`, `onAddChore`) down to `CalendarView` and `MembersPanel`. There is intentional props-drilling rather than a context for modal state — keep this pattern for modal triggers unless complexity grows significantly.

- `ChoreModal.tsx` — create/edit/delete form; receives an optional `chore` prop (undefined = create mode)
- `RecurrenceFields.tsx` — sub-component rendered inside `ChoreModal` when recurrence is non-`none`
- `ChoreEvent.tsx` — custom event renderer passed to React Big Calendar
