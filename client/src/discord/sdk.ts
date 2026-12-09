import { DiscordSDK, DiscordSDKMock, type IDiscordSDK } from '@discord/embedded-app-sdk'

const clientId = import.meta.env.VITE_DISCORD_CLIENT_ID

// Discord adds frame_id to the URL when it loads the Activity. Without it we are
// in a plain browser tab (local dev), so we use the mock SDK and fake sign-in.
export const inDiscord = new URLSearchParams(window.location.search).has('frame_id')

export const discordSdk: IDiscordSDK = inDiscord
  ? new DiscordSDK(clientId)
  : new DiscordSDKMock(clientId, 'mock_guild', 'mock_channel', null)

export type DiscordAuth = Awaited<ReturnType<IDiscordSDK['commands']['authenticate']>>

// Handshake with the Discord client, then OAuth. The code-for-token swap runs on
// server/ because it needs the client secret, which must never ship to the browser.
export async function setupDiscordSdk(): Promise<DiscordAuth> {
  await discordSdk.ready()

  // The mock returns a fake user and has no real code to swap, so skip the server.
  if (!inDiscord) return discordSdk.commands.authenticate({ access_token: 'mock_token' })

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
