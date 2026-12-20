export interface Round {
  moves: string[]
  computerMove: string
  key: string
  expiresAt: number
}

const ROUND_TTL_MS = 10 * 60 * 1000

const rounds = new Map<string, Round>()

function removeExpired() {
  const now = Date.now()
  for (const [id, round] of rounds) {
    if (round.expiresAt < now) rounds.delete(id)
  }
}

export function saveRound(id: string, round: Omit<Round, 'expiresAt'>) {
  removeExpired()
  rounds.set(id, { ...round, expiresAt: Date.now() + ROUND_TTL_MS })
}

export function takeRound(id: string): Round | null {
  const round = rounds.get(id)
  rounds.delete(id)
  if (!round || round.expiresAt < Date.now()) return null
  return round
}
