import { DiscordSDK } from '@discord/embedded-app-sdk'

const clientId = import.meta.env.VITE_DISCORD_CLIENT_ID

export const discordSdk = new DiscordSDK(clientId)

export type DiscordAuth = Awaited<ReturnType<typeof discordSdk.commands.authenticate>>

// Handshake with the Discord client, then OAuth. The code-for-token swap runs on
// server/ because it needs the client secret, which must never ship to the browser.
export async function setupDiscordSdk(): Promise<DiscordAuth> {
  await discordSdk.ready()

  const { code } = await discordSdk.commands.authorize({
    client_id: clientId,
    response_type: 'code',
    state: '',
    prompt: 'none',
    scope: ['identify', 'guilds'],
  })

  const res = await fetch('/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code }),
  })
  if (!res.ok) throw new Error(`Token exchange failed: ${res.status}`)
  const { access_token } = (await res.json()) as { access_token: string }

  return discordSdk.commands.authenticate({ access_token })
}
