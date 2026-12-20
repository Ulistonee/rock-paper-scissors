// POST /api/round/finish
// Тело запроса: { roundId: string, playerMove: string }
// Ответ:        { playerMove, computerMove, result, key } — теперь раскрываем секреты
export default defineEventHandler(async (event) => {
  const body = await readBody<{ roundId?: unknown, playerMove?: unknown }>(event)

  if (typeof body?.roundId !== 'string' || typeof body?.playerMove !== 'string') {
    throw createError({ statusCode: 400, statusMessage: 'Нужны roundId и playerMove' })
  }

  // 1. Достаём раунд (и он сразу удаляется — второй раз завершить не получится)
  const round = takeRound(body.roundId)
  if (!round) {
    throw createError({ statusCode: 404, statusMessage: 'Раунд не найден или уже завершён — начни новый' })
  }

  // 2. Ход игрока должен быть из того же списка, что и на старте раунда
  const playerIndex = round.moves.indexOf(body.playerMove)
  if (playerIndex === -1) {
    throw createError({ statusCode: 400, statusMessage: `Хода «${body.playerMove}» нет в этом раунде` })
  }
  const computerIndex = round.moves.indexOf(round.computerMove)

  // 3. Считаем результат с точки зрения игрока
  const result = outcome(playerIndex, computerIndex, round.moves.length)

  // 4. Раскрываем ход компьютера и ключ — игрок может проверить HMAC
  return {
    playerMove: body.playerMove,
    computerMove: round.computerMove,
    result,
    key: round.key,
  }
})
