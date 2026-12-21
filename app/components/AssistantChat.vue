<script setup lang="ts">
const game = useGameStore()

const isOpen = ref(false)
const messages = ref<ChatMessage[]>([])
const input = ref('')
const loading = ref(false)
const errorMessage = ref<string | null>(null)
const listEl = ref<HTMLElement | null>(null)

const suggestions = computed(() => {
  const [first, second] = game.moves
  const result: string[] = []
  if (first) result.push(`Кого побеждает ${first.name}?`)
  if (first) result.push(`Какие ходы побеждают ${first.name}?`)
  if (first && second) result.push(`Бьёт ли ${second.name} ${first.name}?`)
  return result
})

const moveNames = computed(() => game.moves.map(move => move.name).join(', '))

// Ходы изменились (сохранили настройки) — старые ответы больше не верны, начинаем разговор заново
watch(moveNames, () => {
  messages.value = []
  errorMessage.value = null
})

async function scrollToBottom() {
  await nextTick()
  if (listEl.value) listEl.value.scrollTop = listEl.value.scrollHeight
}

async function ask(text: string) {
  const question = text.trim()
  if (!question || loading.value) return

  const history = messages.value.slice()
  messages.value.push({ role: 'user', content: question })
  input.value = ''
  errorMessage.value = null
  loading.value = true
  await scrollToBottom()

  try {
    const res = await $fetch('/api/assistant', {
      method: 'POST',
      body: { question, moves: game.moves.map(move => move.name), history },
    })
    messages.value.push({ role: 'assistant', content: res.answer })
  } catch (e) {
    messages.value.pop()
    input.value = question
    errorMessage.value = getErrorMessage(e)
  } finally {
    loading.value = false
    await scrollToBottom()
  }
}
</script>

<template>
  <div class="assistant">
    <section v-if="isOpen" class="panel">
      <header class="panel__header">
        <span class="panel__title">🤖 AI-помощник</span>
        <button class="panel__close" title="Закрыть" @click="isOpen = false">✕</button>
      </header>

      <p class="panel__moves" :title="moveNames">Отвечаю по ходам: {{ moveNames }}</p>

      <div ref="listEl" class="panel__messages">
        <div v-if="messages.length === 0" class="empty">
          <p class="empty__text">Спроси меня о правилах или стратегии. Например:</p>
          <button
            v-for="suggestion in suggestions"
            :key="suggestion"
            class="chip"
            :disabled="loading"
            @click="ask(suggestion)"
          >
            {{ suggestion }}
          </button>
        </div>

        <p
          v-for="(message, index) in messages"
          :key="index"
          class="bubble"
          :class="`bubble--${message.role}`"
        >
          {{ message.content }}
        </p>

        <p v-if="loading" class="bubble bubble--assistant bubble--thinking">Думаю…</p>
      </div>

      <p v-if="errorMessage" class="panel__error">{{ errorMessage }}</p>

      <form class="panel__form" @submit.prevent="ask(input)">
        <input
          v-model="input"
          class="panel__input"
          placeholder="Задай вопрос…"
          maxlength="500"
          :disabled="loading"
        >
        <button class="panel__send" :disabled="loading || !input.trim()">➤</button>
      </form>
    </section>

    <button v-else class="fab" title="AI-помощник" @click="isOpen = true">💬</button>
  </div>
</template>

<style scoped>
.assistant {
  position: fixed;
  right: 1.25rem;
  bottom: 1.25rem;
  z-index: 10;
}

.fab {
  width: 3.5rem;
  height: 3.5rem;
  border: none;
  border-radius: 50%;
  background: linear-gradient(135deg, #8b5cf6, #6366f1);
  font-size: 1.5rem;
  cursor: pointer;
  box-shadow: 0 8px 24px rgba(99, 102, 241, 0.45);
  transition: transform 0.15s;
}

.fab:hover {
  transform: scale(1.08);
}

.panel {
  width: min(22rem, calc(100vw - 2.5rem));
  height: min(30rem, calc(100vh - 2.5rem));
  display: flex;
  flex-direction: column;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 1.25rem;
  background: rgba(17, 16, 35, 0.92);
  backdrop-filter: blur(12px);
  box-shadow: 0 20px 48px rgba(0, 0, 0, 0.5);
  overflow: hidden;
}

.panel__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.875rem 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.panel__title {
  font-weight: 700;
}

.panel__close {
  border: none;
  background: transparent;
  color: #9ca3af;
  cursor: pointer;
}

.panel__close:hover {
  color: #e5e7eb;
}

.panel__moves {
  margin: 0;
  padding: 0.5rem 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  color: #6b7280;
  font-size: 0.75rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.panel__messages {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 1rem;
  overflow-y: auto;
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.5rem;
}

.empty__text {
  margin: 0 0 0.25rem;
  color: #9ca3af;
  font-size: 0.875rem;
}

.chip {
  padding: 0.375rem 0.75rem;
  border: 1px solid rgba(167, 139, 250, 0.4);
  border-radius: 999px;
  background: transparent;
  color: #c4b5fd;
  font-size: 0.8125rem;
  text-align: left;
  cursor: pointer;
}

.chip:hover:not(:disabled) {
  background: rgba(167, 139, 250, 0.12);
}

.bubble {
  max-width: 85%;
  margin: 0;
  padding: 0.5rem 0.75rem;
  border-radius: 0.875rem;
  font-size: 0.875rem;
  line-height: 1.45;
  white-space: pre-wrap;
}

.bubble--user {
  align-self: flex-end;
  background: linear-gradient(135deg, #8b5cf6, #6366f1);
  color: #fff;
  border-bottom-right-radius: 0.25rem;
}

.bubble--assistant {
  align-self: flex-start;
  background: rgba(255, 255, 255, 0.07);
  border-bottom-left-radius: 0.25rem;
}

.bubble--thinking {
  color: #9ca3af;
  font-style: italic;
}

.panel__error {
  margin: 0;
  padding: 0 1rem 0.5rem;
  color: #f87171;
  font-size: 0.8125rem;
}

.panel__form {
  display: flex;
  gap: 0.5rem;
  padding: 0.75rem;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.panel__input {
  flex: 1;
  min-width: 0;
  padding: 0.625rem 0.875rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.04);
  color: inherit;
  font: inherit;
  font-size: 0.875rem;
}

.panel__input:focus {
  outline: none;
  border-color: #a78bfa;
}

.panel__send {
  width: 2.5rem;
  border: none;
  border-radius: 50%;
  background: #8b5cf6;
  color: #fff;
  cursor: pointer;
}

.panel__send:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}
</style>
