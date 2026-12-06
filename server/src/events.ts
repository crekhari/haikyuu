// Mirrors GameEvent in client/src/types.ts. Keep the two in sync.
export type GameEvent =
  | { kind: 'draftPick'; team: string; player: string; pick: number }
  | { kind: 'matchStart'; home: string; away: string }
  | { kind: 'setEnd'; set: number; home: number; away: number }
  | { kind: 'matchEnd'; winner: string; setsHome: number; setsAway: number }

const KINDS = new Set(['draftPick', 'matchStart', 'setEnd', 'matchEnd'])

// Shallow check: known kind only. Tighten per field when the MVP sends real events.
export function isGameEvent(body: unknown): body is GameEvent {
  return (
    typeof body === 'object' &&
    body !== null &&
    'kind' in body &&
    typeof body.kind === 'string' &&
    KINDS.has(body.kind)
  )
}

export function formatEvent(event: GameEvent): string {
  switch (event.kind) {
    case 'draftPick':
      return `🏐 Pick ${event.pick}: **${event.team}** takes **${event.player}**`
    case 'matchStart':
      return `📣 Match start: **${event.home}** vs **${event.away}**`
    case 'setEnd':
      return `Set ${event.set} ends ${event.home}–${event.away}`
    case 'matchEnd':
      return `🏆 **${event.winner}** wins ${event.setsHome}–${event.setsAway}`
    default: {
      const unreachable: never = event
      return unreachable
    }
  }
}
