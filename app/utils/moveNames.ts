const NAME_POOL: Move[] = [
  { name: 'Osiris', icon: '👁️' },
  { name: 'Anubis', icon: '🐺' },
  { name: 'Thor', icon: '🔨' },
  { name: 'Odin', icon: '🦅' },
  { name: 'Zeus', icon: '⚡' },
  { name: 'Medusa', icon: '🐍' },
  { name: 'Kraken', icon: '🐙' },
  { name: 'Phoenix', icon: '🪶' },
  { name: 'Hydra', icon: '🐉' },
  { name: 'Fire', icon: '🔥' },
  { name: 'Water', icon: '💧' },
  { name: 'Storm', icon: '🌩️' },
  { name: 'Frost', icon: '❄️' },
  { name: 'Earth', icon: '🌍' },
  { name: 'Wind', icon: '🌪️' },
  { name: 'Lava', icon: '🌋' },
  { name: 'Lightning', icon: '⚡' },
  { name: 'Borg', icon: '🤖' },
  { name: 'Cyborg', icon: '🦾' },
  { name: 'Nebula', icon: '🌌' },
  { name: 'Comet', icon: '☄️' },
  { name: 'Black Hole', icon: '🕳️' },
  { name: 'Alien', icon: '👽' },
  { name: 'Laser', icon: '🔦' },
  { name: 'Rocket', icon: '🚀' },
  { name: 'Lizard', icon: '🦎' },
  { name: 'Spock', icon: '🖖' },
  { name: 'Wolf', icon: '🐺' },
  { name: 'Tiger', icon: '🐯' },
  { name: 'Shark', icon: '🦈' },
  { name: 'Eagle', icon: '🦅' },
  { name: 'Scorpion', icon: '🦂' },
  { name: 'Dragon', icon: '🐲' },
  { name: 'Sword', icon: '⚔️' },
  { name: 'Shield', icon: '🛡️' },
  { name: 'Crown', icon: '👑' },
  { name: 'Crystal', icon: '💎' },
  { name: 'Hourglass', icon: '⏳' },
  { name: 'Potion', icon: '🧪' },
  { name: 'Ghost', icon: '👻' },
]

const ADJECTIVES = [
  'Crimson', 'Silent', 'Ancient', 'Golden', 'Shadow',
  'Iron', 'Frozen', 'Electric', 'Mystic', 'Savage',
]

function pickRandom<T>(items: T[]): T | undefined {
  return items[Math.floor(Math.random() * items.length)]
}

function pickUnused(taken: Set<string>): Move {
  const free = NAME_POOL.filter(move => !taken.has(move.name.toLowerCase()))
  const fromPool = pickRandom(free)
  if (fromPool) return { ...fromPool }

  // Готовые имена закончились — собираем «прилагательное + существительное» (Crimson Dragon)
  const combos: Move[] = []
  for (const adjective of ADJECTIVES) {
    for (const base of NAME_POOL) {
      const name = `${adjective} ${base.name}`
      if (!taken.has(name.toLowerCase())) combos.push({ name, icon: base.icon })
    }
  }
  const combo = pickRandom(combos)
  if (combo) return combo

  return { name: `Wildcard ${taken.size + 1}`, icon: '🃏' }
}

/** Придумывает count новых ходов с красивыми именами, не повторяя existingNames */
export function generateMoves(count: number, existingNames: string[]): Move[] {
  const taken = new Set(existingNames.map(name => name.trim().toLowerCase()))
  const result: Move[] = []
  while (result.length < count) {
    const move = pickUnused(taken)
    taken.add(move.name.toLowerCase())
    result.push(move)
  }
  return result
}
