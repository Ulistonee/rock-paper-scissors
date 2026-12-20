export interface Move {
  name: string
  icon: string
}

export const useGameStore = defineStore('game', () => {
  const moves = ref<Move[]>([
    { name: 'Rock', icon: '🪨' },
    { name: 'Paper', icon: '📄' },
    { name: 'Scissors', icon: '✂️' },
  ])

  const movesCount = ref(0)

  function registerMove() {
    movesCount.value++
  }

  function setMoves(newMoves: Move[]) {
    moves.value = newMoves.map(move => ({ name: move.name, icon: move.icon }))
  }

  return { moves, movesCount, registerMove, setMoves }
})
