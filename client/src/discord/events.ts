import type { GameEvent } from '../types.ts'

// Sends a game event to server/, which posts it to the Discord channel webhook.
// Fire and forget: a failed post must never stall the match playback.
export async function postEvent(event: GameEvent): Promise<void> {
  try {
    await fetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(event),
    })
  } catch (err) {
    console.warn('postEvent failed', err)
  }
}
