export const MAX_MOVES = 25
export const MAX_MOVE_NAME_LENGTH = 30

/**
 * Проверяет список названий ходов.
 * Возвращает текст ошибки или null, если всё в порядке.
 * Используется и на сервере (round/start), и в настройках (кнопка «Сохранить»).
 */
export function validateMoves(names: unknown): string | null {
  if (!Array.isArray(names)) return 'Список ходов должен быть массивом'
  if (names.length < 3) return 'Ходов должно быть не меньше 3'
  if (names.length % 2 === 0) return 'Количество ходов должно быть нечётным'
  if (names.length > MAX_MOVES) return `Ходов должно быть не больше ${MAX_MOVES}`

  const seen = new Set<string>()
  for (const name of names) {
    if (typeof name !== 'string' || name.trim() === '') return 'Названия ходов не должны быть пустыми'
    if (name.length > MAX_MOVE_NAME_LENGTH) return `Название «${name}» длиннее ${MAX_MOVE_NAME_LENGTH} символов`
    const key = name.trim().toLowerCase()
    if (seen.has(key)) return `Ход «${name}» встречается дважды`
    seen.add(key)
  }

  return null
}
