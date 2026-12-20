export type Outcome = 'win' | 'lose' | 'draw'

export function outcome(a: number, b: number, n: number): Outcome {
  const half = Math.floor(n / 2)
  const distance = (a - b + n) % n
  if (distance === 0) return 'draw'
  return distance <= half ? 'win' : 'lose'
}
