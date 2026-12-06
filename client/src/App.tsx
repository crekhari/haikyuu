import { useEffect, useState } from 'react'
import { setupDiscordSdk, type DiscordAuth } from './discord/sdk.ts'

type Phase = 'connecting' | 'draft' | 'match' | 'error'

export default function App() {
  const [phase, setPhase] = useState<Phase>('connecting')
  const [auth, setAuth] = useState<DiscordAuth | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setupDiscordSdk()
      .then((result) => {
        setAuth(result)
        setPhase('draft')
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : String(err))
        setPhase('error')
      })
  }, [])

  if (phase === 'connecting') return <p>Connecting to Discord…</p>
  if (phase === 'error') return <p>Could not start the Activity: {error}</p>

  return (
    <main>
      <h1>Haikyuu Draft</h1>
      <p>Signed in as {auth?.user.username}</p>
      {/* TODO(MVP): draft screen, then Court playback. See docs/MVP.md. */}
      <p>Phase: {phase}</p>
    </main>
  )
}
