export const MAX_MOVES = 25
export const MAX_MOVE_NAME_LENGTH = 30

export type ValidateMovesResult =
  | { ok: true, moves: string[] }
  | { ok: false, error: string }

export function validateMoves(names: unknown): ValidateMovesResult {
  if (!Array.isArray(names)) return { ok: false, error: 'Список ходов должен быть массивом' }
  if (names.length < 3) return { ok: false, error: 'Ходов должно быть не меньше 3' }
  if (names.length % 2 === 0) return { ok: false, error: 'Количество ходов должно быть нечётным' }
  if (names.length > MAX_MOVES) return { ok: false, error: `Ходов должно быть не больше ${MAX_MOVES}` }

  const moves: string[] = []
  const seen = new Set<string>()
  for (const name of names) {
    if (typeof name !== 'string' || name.trim() === '') {
      return { ok: false, error: 'Названия ходов не должны быть пустыми' }
    }
    if (name.length > MAX_MOVE_NAME_LENGTH) {
      return { ok: false, error: `Название «${name}» длиннее ${MAX_MOVE_NAME_LENGTH} символов` }
    }
    const key = name.trim().toLowerCase()
    if (seen.has(key)) return { ok: false, error: `Ход «${name}» встречается дважды` }
    seen.add(key)
    moves.push(name)
  }

  return { ok: true, moves }
}
