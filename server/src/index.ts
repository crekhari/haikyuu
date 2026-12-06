import express from 'express'
import { formatEvent, isGameEvent } from './events.ts'

const PORT = Number(process.env.PORT ?? 3001)
const CLIENT_ID = process.env.VITE_DISCORD_CLIENT_ID
const CLIENT_SECRET = process.env.DISCORD_CLIENT_SECRET
const WEBHOOK_URL = process.env.DISCORD_WEBHOOK_URL

const app = express()
app.use(express.json())

// Swap the OAuth code from the client for an access token. Needs the client secret.
app.post('/api/token', async (req, res) => {
  const code: unknown = req.body?.code
  if (typeof code !== 'string' || !CLIENT_ID || !CLIENT_SECRET) {
    res.status(400).json({ error: 'missing code or server config' })
    return
  }

  const response = await fetch('https://discord.com/api/oauth2/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      grant_type: 'authorization_code',
      code,
    }),
  })
  if (!response.ok) {
    res.status(502).json({ error: 'discord token exchange failed' })
    return
  }
  const { access_token } = (await response.json()) as { access_token: string }
  res.json({ access_token })
})

// Relay a game event to the channel webhook. The server builds the message text,
// so a client can only trigger the known event kinds, not post arbitrary content.
app.post('/api/events', async (req, res) => {
  if (!WEBHOOK_URL) {
    res.status(503).json({ error: 'DISCORD_WEBHOOK_URL not set' })
    return
  }
  if (!isGameEvent(req.body)) {
    res.status(400).json({ error: 'unknown event' })
    return
  }

  const response = await fetch(WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      content: formatEvent(req.body),
      allowed_mentions: { parse: [] }, // never ping @everyone or users
    }),
  })
  res.status(response.ok ? 204 : 502).end()
})

app.listen(PORT, () => {
  console.log(`server listening on http://localhost:${PORT}`)
})
