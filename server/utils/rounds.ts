// Хранилище раундов в памяти сервера: roundId → секреты раунда.
// Ход компьютера и ключ живут только здесь, пока игрок не сделает свой ход.

export interface Round {
  moves: string[]        // порядок ходов на момент старта — по нему потом считается результат
  computerMove: string
  key: string            // секретный ключ HMAC (hex)
  expiresAt: number
}

const ROUND_TTL_MS = 10 * 60 * 1000 // раунд «протухает» через 10 минут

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

/** Достаёт раунд и сразу удаляет его — каждый раунд можно завершить только один раз */
export function takeRound(id: string): Round | null {
  const round = rounds.get(id)
  rounds.delete(id)
  if (!round || round.expiresAt < Date.now()) return null
  return round
}
