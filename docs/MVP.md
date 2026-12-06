# Haikyuu Draft: MVP

Redesign of Cryselle's Haikyuu mega draft game.

## Sources
- Group's sheet: "Haikyuu Mega Sheet". Mega Drafts 5 to 7 are the most relevant.
- `client/public/data/players.csv`: 89 players with position, consensus value (average pick rank over 12 drafts) and blocks (0 to 6, where filled). This is the MVP stat source.
- Discord thread with Cryselle (Dec 5, 2026): rules for draft order, voting and /rankings.

## Reasoning chain

```mermaid
flowchart TD
  C["Complaint: they play it like fantasy,<br/>but nothing is at stake"]
  L1["L1 Nothing happens after the draft<br/>(no outcome event)<br/>FRONTIER NODE"]
  L2["L2 Draft is solved<br/>(same top 3 in drafts 5, 6, 7)"]
  L3["L3 Fun needs uncertainty that<br/>resolves after you commit"]
  C --> L1 --> L2 --> L3

  L1 -->|"audience view:<br/>watch it happen live"| ACT["Host as a Discord Activity<br/>(web app in iframe, shared<br/>instance for voice channel)"]
  ACT --> SIM["Simulate a real volleyball match<br/>(randomness comes from players acting)"]
  SIM --> RALLY["Rally = bump, set, spike per side<br/>Who wins the exchange? Numbers + one roll"]
  RALLY --> MATH["Math connected to the node:<br/>weighted sums, contest models,<br/>Bernoulli roll, compounding, Monte Carlo"]
  MATH --> KNOBS["Two knobs:<br/>threshold = rally length<br/>dice spread = upset rate"]
  RALLY --> STATS["Static player stats<br/>from the sheet only"]
  STATS -.->|"gap 1"| FIT["Static stats can re-solve the draft<br/>unless roster fit matters"]
  KNOBS -.->|"gap 2"| FAIR["Knob changes mid-game favor one side"]
  STATS -.->|"gap 3"| DATA["1 to 5 canon scale ties,<br/>missing charts, two versions"]
  L1 -.->|"gap 4"| SPEC["Spectators lost their role (voting)"]
```

## MVP spec
- **Platform:** a Discord Activity in a voice channel, so everyone watches the same match.
- **Flow:** draft, then a simulated match shown live.
- **UI:** a cute court view of the bump, set, spike turns, plus a basic player card.
- **Rally rule (margin of success):** each exchange, the attack rolls against the defense.
  - Attack beats defense by more than the threshold: the attacker scores.
  - Defense wins by more than the threshold: the defender scores.
  - Otherwise the ball stays up and the other side attacks.
- **Knobs:** threshold (rally length) and dice spread (upset rate). They can change between games or during games, but see gap 2.
- **Stats:** static, built only from the sheet. Stat changes must be shown to the players.
  - Overall strength = consensus value, rescaled (Ushijima 1.08 is the top).
  - Action stat = overall strength × a position weight. Write one weight table: setter for set, libero for receive and dig, middle for block, wings and opposite for attack.
  - Blocks (0 to 6) is an optional bonus where filled.
  - Known tradeoff: same position plus similar value plays almost the same.
- **Channel events:** draft picks and match results post to the channel through the webhook (`server/`).

## Numbers for tuning
Small rally edges compound. These assume every rally is independent:

| Win a rally | Win a set | Win a best-of-5 |
|---|---|---|
| 51% | 56% | 61% |
| 52% | 61% | 71% |
| 55% | 76% | 91% |
| 60% | 93% | 99.6% |

The threshold also shifts balance. Test: strengths 4.0 vs 3.6, dice spread (sd) 1:

| Threshold | Exchanges per rally | Stronger side wins the rally |
|---|---|---|
| 0.5 | 1.4 | 64% |
| 1.0 | 2.0 | 68% |
| 1.5 | 3.3 | 71% |
| 2.0 | 5.7 | 74% |
| 2.5 | 11.4 | 78% |

Rally length follows a geometric distribution: average exchanges = 1 ÷ (chance to end).

## Parked (not MVP)
- Gaps 1 to 4 in the diagram.
- Episode or chapter metadata: combos, counters, named techniques, per-character spread (for example Bokuto's slumps), character versions. Source would be manga chapters, which someone has to tag.
- The group's own skill table ("Arbitrary Player Rankings": 7 skills on a 0 to 6 scale; only blocks is filled).
- Old system findings, for reference only:
  - The real draft order is 1→N, N→1, N→1, 1→N, repeating (not plain snake).
  - Draft 7 Rank Total skips pool E.
  - Name typos silently zero out picks.
  - Team score barely moves ranking points.
