import { formatEvent, isGameEvent } from './events.ts'

// Cloudflare Worker. Locally `wrangler dev` loads these from the root .env.
// In prod the two secrets come from `wrangler secret put`, the client ID from deploy.
interface Env {
  VITE_DISCORD_CLIENT_ID?: string
  DISCORD_CLIENT_SECRET?: string
  DISCORD_WEBHOOK_URL?: string
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method !== 'POST') return json({ error: 'not found' }, 404)

    // Discord's URL mapping may or may not strip the /api prefix, so accept both.
    const path = new URL(request.url).pathname.replace(/^\/api/, '')
    if (path === '/token') return handleToken(request, env)
    if (path === '/events') return handleEvent(request, env)
    return json({ error: 'not found' }, 404)
  },
}

// Swap the OAuth code from the client for an access token. Needs the client secret.
async function handleToken(request: Request, env: Env): Promise<Response> {
  const body = await readJson(request)
  const code = isObject(body) ? body.code : undefined
  const clientId = env.VITE_DISCORD_CLIENT_ID
  const clientSecret = env.DISCORD_CLIENT_SECRET
  if (typeof code !== 'string' || !clientId || !clientSecret) {
    return json({ error: 'missing code or server config' }, 400)
  }

  const response = await fetch('https://discord.com/api/oauth2/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: 'authorization_code',
      code,
    }),
  })
  if (!response.ok) return json({ error: 'discord token exchange failed' }, 502)

  // Parse boundary: Discord's token response shape.
  const { access_token } = (await response.json()) as { access_token: string }
  return json({ access_token }, 200)
}

// Relay a game event to the channel webhook. The server builds the message text,
// so a client can only trigger the known event kinds, not post arbitrary content.
async function handleEvent(request: Request, env: Env): Promise<Response> {
  if (!env.DISCORD_WEBHOOK_URL) return json({ error: 'DISCORD_WEBHOOK_URL not set' }, 503)

  const body = await readJson(request)
  if (!isGameEvent(body)) return json({ error: 'unknown event' }, 400)

  const response = await fetch(env.DISCORD_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      content: formatEvent(body),
      allowed_mentions: { parse: [] }, // never ping @everyone or users
    }),
  })
  return new Response(null, { status: response.ok ? 204 : 502 })
}

async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json()
  } catch {
    return undefined
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function json(data: unknown, status: number): Response {
  return Response.json(data, { status })
}
