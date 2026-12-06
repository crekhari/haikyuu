# haikyuu

Haikyuu mega draft as a Discord Activity. Players draft rosters, then everyone in the voice channel watches a simulated volleyball match. Spec: [docs/MVP.md](docs/MVP.md).

## Layout

```
client/          Vite + React + TS, runs inside Discord's iframe
  public/data/   players.csv (89 players, the MVP stat source)
  src/discord/   SDK handshake and OAuth (sdk.ts), webhook events (events.ts)
  src/sim/       pure match logic
  src/data/      CSV loading and parsing
  src/components/ Court, PlayerCard
  src/types.ts   shared types
server/          Express: OAuth token exchange, webhook relay
docs/            MVP spec
```

## Setup

1. `npm install` at the repo root (installs both workspaces).
2. `cp .env.example .env` and fill it in. The webhook URL and client secret go here only.
3. Discord Developer Portal, in your app:
   - OAuth2: copy the client ID and secret, add redirect `https://127.0.0.1`.
   - Activities: enable them. URL Mappings: prefix `/` → your tunnel host (no `https://`).
4. `npm run dev` starts the client on 5173 and the server on 3001.
5. `cloudflared tunnel --url http://localhost:5173` (install with `brew install cloudflared`). Put its host in the URL mapping. The host changes on every run.
6. Join a voice channel and launch the Activity.

## Scripts

| Command | Does |
|---|---|
| `npm run dev` | client and server together |
| `npm run typecheck` | `tsc` on both workspaces |
| `npm run lint` | oxlint on the client |
| `npm run build` | client to `client/dist/` |

CI runs typecheck, lint and build on every PR.
