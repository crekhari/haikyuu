// Shared shapes for the MVP. See docs/MVP.md for the rules behind them.

export type Position = 'OP' | 'OH' | 'S' | 'M' | 'L'
export type Action = 'bump' | 'set' | 'spike'

// One row of public/data/players.csv after parsing.
export type Player = {
  player: string
  position: Position
  avgPickRank: number
  blocks?: number // 0 to 6, missing for some rows
}

// The two tuning knobs.
export type Knobs = {
  threshold: number // margin needed to end a rally; higher = longer rallies
  spread: number // dice sd; higher = more upsets
}

export type ExchangeResult =
  | { kind: 'attackerScores' }
  | { kind: 'defenderScores' }
  | { kind: 'ballUp' }

// Events relayed to the Discord channel webhook through server/.
// server/src/events.ts formats each kind; keep the two in sync.
export type GameEvent =
  | { kind: 'draftPick'; team: string; player: string; pick: number }
  | { kind: 'matchStart'; home: string; away: string }
  | { kind: 'setEnd'; set: number; home: number; away: number }
  | { kind: 'matchEnd'; winner: string; setsHome: number; setsAway: number }
