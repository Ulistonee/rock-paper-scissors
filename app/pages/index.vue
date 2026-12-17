<script setup lang="ts">
// Пока ходы захардкожены — позже они придут из Pinia-стора (настройки)
const moves = [
  { name: 'Rock', icon: '🪨' },
  { name: 'Paper', icon: '📄' },
  { name: 'Scissors', icon: '✂️' },
]

const selected = ref<string | null>(null)

function choose(name: string) {
  selected.value = name
}
</script>

<template>
  <main class="game">
    <header class="game__header">
      <h1 class="game__title">Rock · Paper · Scissors</h1>
      <p class="game__subtitle">Выбери свой ход</p>
    </header>

    <div class="moves">
      <button
        v-for="move in moves"
        :key="move.name"
        class="move"
        :class="{ 'move--selected': selected === move.name }"
        @click="choose(move.name)"
      >
        <span class="move__icon">{{ move.icon }}</span>
        <span class="move__name">{{ move.name }}</span>
      </button>
    </div>

    <p v-if="selected" class="game__status">
      Твой ход: <strong>{{ selected }}</strong>
    </p>
  </main>
</template>

<style scoped>
.game {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2.5rem;
  padding: 2rem;
  background: radial-gradient(circle at top, #1e1b4b 0%, #0b0b14 60%);
  color: #e5e7eb;
  font-family: system-ui, -apple-system, sans-serif;
}

.game__header {
  text-align: center;
}

.game__title {
  margin: 0;
  font-size: clamp(1.75rem, 4vw, 2.5rem);
  font-weight: 800;
  letter-spacing: -0.02em;
}

.game__subtitle {
  margin: 0.5rem 0 0;
  color: #9ca3af;
}

.moves {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 1rem;
}

.move {
  width: 8rem;
  height: 9rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 1.25rem;
  background: rgba(255, 255, 255, 0.04);
  color: inherit;
  cursor: pointer;
  transition: transform 0.15s, border-color 0.15s, background 0.15s;
}

.move:hover {
  transform: translateY(-4px);
  border-color: rgba(167, 139, 250, 0.6);
  background: rgba(167, 139, 250, 0.08);
}

.move--selected {
  border-color: #a78bfa;
  background: rgba(167, 139, 250, 0.15);
  box-shadow: 0 0 24px rgba(167, 139, 250, 0.35);
}

.move__icon {
  font-size: 2.5rem;
}

.move__name {
  font-weight: 600;
}

.game__status {
  margin: 0;
  color: #9ca3af;
}

.game__status strong {
  color: #e5e7eb;
}
</style>
