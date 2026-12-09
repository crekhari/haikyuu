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
server/          Cloudflare Worker: OAuth token exchange, webhook relay
docs/            MVP spec
```

## Local

1. `npm install` at the repo root (installs both workspaces).
2. `cp .env.example .env` and fill it in. The webhook URL and client secret go here only.
3. `npm run dev`, then open http://localhost:5173 in a browser. Outside Discord the client uses the mock SDK and a fake user. The Worker runs under `wrangler dev` on 3001.

## Prod

Push to main. `deploy-client` publishes client/ to GitHub Pages, `deploy-server` publishes server/ to Cloudflare Workers. Each runs only when its folder changes. The build SHA shows in the bottom right corner.

One-time setup:
- Cloudflare: `npx wrangler login` in server/, then `npx wrangler secret put DISCORD_CLIENT_SECRET` and `npx wrangler secret put DISCORD_WEBHOOK_URL`.
- GitHub repo settings: Pages source = GitHub Actions. Actions variable `VITE_DISCORD_CLIENT_ID`, Actions secret `CLOUDFLARE_API_TOKEN`.
- Discord Developer Portal, Activities > URL Mappings: `/` → `crekhari.github.io/haikyuu`, `/api` → `haikyuu-api.<subdomain>.workers.dev`. The Worker accepts paths with or without the `/api` prefix.

## Scripts

| Command | Does |
|---|---|
| `npm run dev` | client and Worker together |
| `npm run typecheck` | `tsc` on both workspaces |
| `npm run lint` | oxlint on the client |
| `npm run build` | client to `client/dist/` |

CI runs typecheck, lint and build on every PR.
