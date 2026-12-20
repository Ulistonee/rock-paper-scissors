<script setup lang="ts">
const game = useGameStore()

interface RoundResult {
  playerMove: string
  computerMove: string
  result: Outcome
  key: string
}

const selected = ref<string | null>(null)
const roundId = ref<string | null>(null)
const hmac = ref<string | null>(null)
const roundResult = ref<RoundResult | null>(null)
const loading = ref(false)
const errorMessage = ref<string | null>(null)
const verified = ref<boolean | null>(null)

const resultText: Record<Outcome, string> = {
  win: 'Ты победил!',
  lose: 'Компьютер победил',
  draw: 'Ничья',
}

function getErrorMessage(e: unknown): string {
  if (typeof e === 'object' && e !== null && 'data' in e) {
    const data = e.data
    if (typeof data === 'object' && data !== null && 'statusMessage' in data && typeof data.statusMessage === 'string') {
      return data.statusMessage
    }
  }
  return 'Не удалось связаться с сервером'
}

async function startRound() {
  selected.value = null
  roundResult.value = null
  hmac.value = null
  verified.value = null
  errorMessage.value = null
  loading.value = true
  try {
    const res = await $fetch('/api/round/start', {
      method: 'POST',
      body: { moves: game.moves.map(m => m.name) },
    })
    roundId.value = res.roundId
    hmac.value = res.hmac
  } catch (e) {
    errorMessage.value = getErrorMessage(e)
  } finally {
    loading.value = false
  }
}

function choose(name: string) {
  if (roundResult.value) return
  selected.value = name
}

async function makeMove() {
  if (!selected.value || !roundId.value) return
  errorMessage.value = null
  loading.value = true
  try {
    roundResult.value = await $fetch('/api/round/finish', {
      method: 'POST',
      body: { roundId: roundId.value, playerMove: selected.value },
    })
    game.registerMove()
  } catch (e) {
    errorMessage.value = getErrorMessage(e)
  } finally {
    loading.value = false
  }
}

function verify() {
  if (!roundResult.value || !hmac.value) return
  const recomputed = computeHmac(roundResult.value.key, roundResult.value.computerMove)
  verified.value = recomputed === hmac.value
}

onMounted(startRound)
</script>

<template>
  <main class="game">
    <NuxtLink to="/settings" class="settings-link">⚙️ Настройки</NuxtLink>

    <header class="game__header">
      <span class="counter">Ходов сделано: {{ game.movesCount }}</span>
      <h1 class="game__title">Rock · Paper · Scissors</h1>
      <p class="game__subtitle">Выбери свой ход</p>
    </header>

    <div class="hmac">
      <span class="hmac__label">HMAC хода компьютера</span>
      <code class="hmac__value">{{ hmac ?? '…' }}</code>
    </div>

    <div class="moves">
      <button
        v-for="move in game.moves"
        :key="move.name"
        class="move"
        :class="{ 'move--selected': selected === move.name }"
        :disabled="!!roundResult"
        @click="choose(move.name)"
      >
        <span class="move__icon">{{ move.icon }}</span>
        <span class="move__name">{{ move.name }}</span>
      </button>
    </div>

    <section v-if="roundResult" class="result" :class="`result--${roundResult.result}`">
      <p class="result__title">{{ resultText[roundResult.result] }}</p>
      <p class="result__moves">
        <strong>{{ roundResult.playerMove }}</strong> против <strong>{{ roundResult.computerMove }}</strong>
      </p>
      <div class="hmac">
        <span class="hmac__label">Ключ</span>
        <code class="hmac__value">{{ roundResult.key }}</code>
      </div>

      <button v-if="verified === null" class="verify" @click="verify">
        🔍 Проверить честность
      </button>
      <p v-else-if="verified" class="verify-result verify-result--ok">HMAC совпадает — компьютер выбрал ход до тебя и не менял его
      </p>
      <p v-else class="verify-result verify-result--fail">HMAC не совпадает — ход компьютера был подменён
      </p>
    </section>

    <p v-else-if="selected" class="game__status">
      Твой ход: <strong>{{ selected }}</strong>
    </p>

    <p v-if="errorMessage" class="error">{{ errorMessage }}</p>

    <button v-if="roundResult" class="play" :disabled="loading" @click="startRound">
      Ещё раунд
    </button>
    <button v-else class="play" :disabled="!selected || !roundId || loading" @click="makeMove">
      Сделать ход
    </button>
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
}

.settings-link {
  position: fixed;
  top: 1.25rem;
  right: 1.25rem;
  padding: 0.5rem 1rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.04);
  color: #c4b5fd;
  font-size: 0.875rem;
  font-weight: 600;
  text-decoration: none;
  transition: background 0.15s;
}

.settings-link:hover {
  background: rgba(167, 139, 250, 0.12);
}

.game__header {
  text-align: center;
}

.counter {
  display: inline-block;
  margin-bottom: 1rem;
  padding: 0.25rem 0.75rem;
  border: 1px solid rgba(167, 139, 250, 0.3);
  border-radius: 999px;
  background: rgba(167, 139, 250, 0.08);
  color: #c4b5fd;
  font-size: 0.8125rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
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

.move:disabled {
  cursor: default;
}

.move:hover:not(:disabled) {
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

.hmac {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.375rem;
  max-width: 100%;
}

.hmac__label {
  color: #6b7280;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.hmac__value {
  max-width: 36rem;
  padding: 0.5rem 0.75rem;
  border-radius: 0.5rem;
  background: rgba(255, 255, 255, 0.05);
  color: #c4b5fd;
  font-size: 0.75rem;
  word-break: break-all;
  text-align: center;
}

.result {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  text-align: center;
}

.result__title {
  margin: 0;
  font-size: 1.75rem;
  font-weight: 800;
}

.result--win .result__title { color: #4ade80; }
.result--lose .result__title { color: #f87171; }
.result--draw .result__title { color: #fbbf24; }

.result__moves {
  margin: 0;
  color: #9ca3af;
}

.result__moves strong {
  color: #e5e7eb;
}

.verify {
  padding: 0.5rem 1.25rem;
  border: 1px solid rgba(167, 139, 250, 0.4);
  border-radius: 999px;
  background: transparent;
  color: #c4b5fd;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s;
}

.verify:hover {
  background: rgba(167, 139, 250, 0.12);
}

.verify-result {
  margin: 0;
  font-size: 0.875rem;
}

.verify-result--ok { color: #4ade80; }
.verify-result--fail { color: #f87171; }

.error {
  margin: 0;
  color: #f87171;
}

.play {
  padding: 0.875rem 2.5rem;
  border: none;
  border-radius: 999px;
  background: linear-gradient(135deg, #8b5cf6, #6366f1);
  color: #fff;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 8px 24px rgba(99, 102, 241, 0.35);
  transition: transform 0.15s, box-shadow 0.15s, opacity 0.15s;
}

.play:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 12px 28px rgba(99, 102, 241, 0.5);
}

.play:disabled {
  opacity: 0.35;
  cursor: not-allowed;
  box-shadow: none;
}
</style>
