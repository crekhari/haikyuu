# CLAUDE.md

Discord Activity for a Haikyuu draft game. Read docs/MVP.md before any feature work. It holds the rally rule, knobs, stat formula and tuning tables.

## Reviewer
CR reviews every PR himself and is still learning TypeScript. Write code he can read:
- Short functions, explicit types at module boundaries, no clever generics.
- No `any`, no `as` casts except at parse boundaries (with a comment), no `!` except `getElementById('root')`, no `@ts-ignore`. Keep `strict` on.
- PR description: what changed, why, and anything he should look at closely.

## Rules
- `client/src/sim/` stays pure: no React, DOM, fetch or timers. Randomness comes in as a parameter so tests can seed it.
- Secrets live only in the root `.env`, read by `server/`. Never prefix a secret with `VITE_`; that ships it to the browser.
- Game events go through `postEvent` in `client/src/discord/events.ts` → `server/` → channel webhook. When you add an event kind, update `GameEvent` in both `client/src/types.ts` and `server/src/events.ts`.
- Stats come only from `client/public/data/players.csv`. Stat changes must be visible to players.
- Out of MVP scope (docs/MVP.md "Parked"): don't build them.

## Checks
`npm run typecheck && npm run lint && npm run build` must pass before a PR. Add tests (vitest) when you add sim logic.
