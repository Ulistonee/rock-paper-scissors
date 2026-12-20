export default defineEventHandler(async (event) => {
  const body = await readBody<{ roundId?: unknown, playerMove?: unknown }>(event)

  if (typeof body?.roundId !== 'string' || typeof body?.playerMove !== 'string') {
    throw createError({ statusCode: 400, statusMessage: 'Нужны roundId и playerMove' })
  }

  const round = takeRound(body.roundId)
  if (!round) {
    throw createError({ statusCode: 404, statusMessage: 'Раунд не найден или уже завершён — начни новый' })
  }

  const playerIndex = round.moves.indexOf(body.playerMove)
  if (playerIndex === -1) {
    throw createError({ statusCode: 400, statusMessage: `Хода «${body.playerMove}» нет в этом раунде` })
  }
  const computerIndex = round.moves.indexOf(round.computerMove)

  const result = outcome(playerIndex, computerIndex, round.moves.length)

  return {
    playerMove: body.playerMove,
    computerMove: round.computerMove,
    result,
    key: round.key,
  }
})
