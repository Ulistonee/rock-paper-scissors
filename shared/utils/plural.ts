export function pluralMoves(n: number): string {
  const lastTwo = n % 100
  const last = n % 10
  if (last === 1 && lastTwo !== 11) return 'ход'
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return 'хода'
  return 'ходов'
}
