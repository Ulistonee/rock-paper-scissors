const WINDOW_MS = 60 * 1000
const MAX_REQUESTS_PER_WINDOW = 10

const hits = new Map<string, number[]>()

function cleanup(now: number) {
  for (const [key, times] of hits) {
    if (times.every(time => now - time >= WINDOW_MS)) hits.delete(key)
  }
}

export function checkRateLimit(key: string): boolean {
  const now = Date.now()
  if (hits.size > 1000) cleanup(now)

  const recent = (hits.get(key) ?? []).filter(time => now - time < WINDOW_MS)
  if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
    hits.set(key, recent)
    return false
  }

  recent.push(now)
  hits.set(key, recent)
  return true
}
