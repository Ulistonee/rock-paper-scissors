import { createHmac, randomBytes, randomInt, randomUUID } from 'node:crypto'

export default defineEventHandler(async (event) => {
  const body = await readBody<{ moves?: unknown }>(event)

  const error = validateMoves(body?.moves)
  if (error) {
    throw createError({ statusCode: 400, statusMessage: error })
  }
  const moves = body.moves as string[]

  // 1. Компьютер выбирает ход — криптографически случайно
  const computerMove = moves[randomInt(moves.length)]!

  // 2. Секретный ключ 256 бит
  const keyBytes = randomBytes(32)
  const key = keyBytes.toString('hex') // игроку потом покажем ключ в hex

  // 3. HMAC-SHA3-256(key, ход) — «отпечаток», который покажем игроку заранее.
  //    Важно: в HMAC идут сами байты ключа, а не hex-строка
  const hmac = createHmac('sha3-256', keyBytes).update(computerMove).digest('hex')

  // 4. Прячем секреты у себя до конца раунда
  const roundId = randomUUID()
  saveRound(roundId, { moves, computerMove, key })

  return { roundId, hmac }
})
