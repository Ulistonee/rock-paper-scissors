import { createHmac, randomBytes, randomInt, randomUUID } from 'node:crypto'

export default defineEventHandler(async (event) => {
  const body = await readBody<{ moves?: unknown }>(event)

  const validation = validateMoves(body?.moves)
  if (!validation.ok) {
    throw createError({ statusCode: 400, statusMessage: validation.error })
  }
  const { moves } = validation

  const computerMove = moves[randomInt(moves.length)]
  if (computerMove === undefined) {
    throw createError({ statusCode: 500, statusMessage: 'Не удалось выбрать ход компьютера' })
  }

  const keyBytes = randomBytes(32)
  const key = keyBytes.toString('hex')

  const hmac = createHmac('sha3-256', keyBytes).update(computerMove).digest('hex')

  const roundId = randomUUID()
  saveRound(roundId, { moves, computerMove, key })

  return { roundId, hmac }
})
