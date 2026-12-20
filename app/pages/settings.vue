<script setup lang="ts">
import { VueDraggable } from 'vue-draggable-plus'

interface DraftMove extends Move {
  id: number
}

const game = useGameStore()

// Черновик: правим копию, в стор попадает только по кнопке «Сохранить»
let nextId = 0
const draft = ref<DraftMove[]>(game.moves.map(move => ({ ...move, id: nextId++ })))

const names = computed(() => draft.value.map(move => move.name.trim()))
const validation = computed(() => validateMoves(names.value))
const canAdd = computed(() => draft.value.length + 2 <= MAX_MOVES)
const half = computed(() => Math.floor(draft.value.length / 2))

const outcomeSymbol: Record<Outcome, string> = {
  win: '✓',
  lose: '✗',
  draw: '—',
}

// 1 ход, 2 хода, 5 ходов, 11 ходов, 21 ход
function pluralMoves(n: number): string {
  const lastTwo = n % 100
  const last = n % 10
  if (last === 1 && lastTwo !== 11) return 'ход'
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return 'хода'
  return 'ходов'
}

function addMoves() {
  if (!canAdd.value) return
  const fresh = generateMoves(2, names.value)
  draft.value.push(...fresh.map(move => ({ ...move, id: nextId++ })))
}

function removeMove(id: number) {
  draft.value = draft.value.filter(move => move.id !== id)
}

async function save() {
  if (!validation.value.ok) return
  game.setMoves(draft.value.map(move => ({ name: move.name.trim(), icon: move.icon })))
  await navigateTo('/')
}
</script>

<template>
  <main class="settings">
    <header class="settings__header">
      <NuxtLink to="/" class="back">← К игре</NuxtLink>
      <h1 class="settings__title">Настройки</h1>
      <p class="settings__subtitle">
        Перетаскивай ходы, чтобы менять правила. Каждый ход бьёт
        <strong>{{ half }}</strong> {{ pluralMoves(half) }} перед собой (по кругу)
        и проигрывает стольким же после себя.
      </p>
    </header>

    <VueDraggable
      v-model="draft"
      tag="ul"
      class="list"
      handle=".item__handle"
      :animation="150"
      ghost-class="item--ghost"
    >
      <li v-for="(move, index) in draft" :key="move.id" class="item">
        <span class="item__handle" title="Перетащить">⠿</span>
        <span class="item__index">{{ index + 1 }}</span>
        <span class="item__icon">{{ move.icon }}</span>
        <input
          v-model="move.name"
          class="item__input"
          :maxlength="MAX_MOVE_NAME_LENGTH"
          placeholder="Название хода"
        >
        <button class="item__remove" title="Удалить" @click="removeMove(move.id)">✕</button>
      </li>
    </VueDraggable>

    <button class="add" :disabled="!canAdd" @click="addMoves">
      + Добавить 2 хода
    </button>

    <section class="preview">
      <h2 class="preview__title">Кто кого бьёт</h2>
      <div v-if="validation.ok" class="preview__scroll">
        <table class="table">
          <thead>
            <tr>
              <th />
              <th v-for="move in draft" :key="move.id" :title="move.name">{{ move.icon }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(rowMove, row) in draft" :key="rowMove.id">
              <th class="table__row-head">{{ rowMove.icon }} {{ rowMove.name }}</th>
              <td
                v-for="(colMove, col) in draft"
                :key="colMove.id"
                :class="`cell--${outcome(row, col, draft.length)}`"
                :title="`${rowMove.name} против ${colMove.name}`"
              >
                {{ outcomeSymbol[outcome(row, col, draft.length)] }}
              </td>
            </tr>
          </tbody>
        </table>
        <p class="preview__hint">Строка против столбца: ✓ — победа, ✗ — поражение</p>
      </div>
      <p v-else class="preview__hint">Таблица появится, когда список ходов станет корректным</p>
    </section>

    <footer class="actions">
      <p v-if="!validation.ok" class="error">{{ validation.error }}</p>
      <div class="actions__buttons">
        <NuxtLink to="/" class="cancel">Отмена</NuxtLink>
        <button class="save" :disabled="!validation.ok" @click="save">Сохранить</button>
      </div>
    </footer>
  </main>
</template>

<style scoped>
.settings {
  max-width: 40rem;
  margin: 0 auto;
  padding: 3rem 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.back {
  color: #a78bfa;
  font-size: 0.875rem;
  text-decoration: none;
}

.back:hover {
  text-decoration: underline;
}

.settings__title {
  margin: 0.75rem 0 0;
  font-size: 2rem;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.settings__subtitle {
  margin: 0.5rem 0 0;
  color: #9ca3af;
  line-height: 1.5;
}

.settings__subtitle strong {
  color: #e5e7eb;
}

.list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem 0.75rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 0.875rem;
  background: rgba(255, 255, 255, 0.04);
}

.item--ghost {
  opacity: 0.4;
  border-style: dashed;
  border-color: #a78bfa;
}

.item__handle {
  color: #6b7280;
  font-size: 1.25rem;
  cursor: grab;
  user-select: none;
}

.item__handle:active {
  cursor: grabbing;
}

.item__index {
  width: 1.5rem;
  color: #6b7280;
  font-size: 0.8125rem;
  font-variant-numeric: tabular-nums;
  text-align: right;
}

.item__icon {
  font-size: 1.5rem;
}

.item__input {
  flex: 1;
  min-width: 0;
  padding: 0.5rem 0.625rem;
  border: 1px solid transparent;
  border-radius: 0.5rem;
  background: transparent;
  color: inherit;
  font: inherit;
  font-weight: 600;
}

.item__input:hover {
  border-color: rgba(255, 255, 255, 0.1);
}

.item__input:focus {
  outline: none;
  border-color: #a78bfa;
  background: rgba(167, 139, 250, 0.08);
}

.item__remove {
  width: 2rem;
  height: 2rem;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: #6b7280;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
}

.item__remove:hover {
  background: rgba(248, 113, 113, 0.12);
  color: #f87171;
}

.add {
  align-self: flex-start;
  padding: 0.625rem 1.25rem;
  border: 1px dashed rgba(167, 139, 250, 0.5);
  border-radius: 999px;
  background: transparent;
  color: #c4b5fd;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s;
}

.add:hover:not(:disabled) {
  background: rgba(167, 139, 250, 0.1);
}

.add:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.preview__title {
  margin: 0 0 0.75rem;
  font-size: 1rem;
  font-weight: 700;
}

.preview__scroll {
  overflow-x: auto;
}

.preview__hint {
  margin: 0.5rem 0 0;
  color: #6b7280;
  font-size: 0.8125rem;
}

.table {
  border-collapse: separate;
  border-spacing: 3px;
  font-size: 0.875rem;
}

.table th {
  padding: 0.25rem 0.5rem;
  font-weight: 600;
  white-space: nowrap;
}

.table__row-head {
  text-align: left;
}

.table td {
  width: 2rem;
  height: 2rem;
  border-radius: 0.375rem;
  text-align: center;
  font-weight: 700;
}

.cell--win { background: rgba(74, 222, 128, 0.15); color: #4ade80; }
.cell--lose { background: rgba(248, 113, 113, 0.15); color: #f87171; }
.cell--draw { background: rgba(255, 255, 255, 0.05); color: #6b7280; }

.actions {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.actions__buttons {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 1rem;
}

.error {
  margin: 0;
  color: #f87171;
  text-align: right;
}

.cancel {
  color: #9ca3af;
  text-decoration: none;
  font-weight: 600;
}

.cancel:hover {
  color: #e5e7eb;
}

.save {
  padding: 0.75rem 2rem;
  border: none;
  border-radius: 999px;
  background: linear-gradient(135deg, #8b5cf6, #6366f1);
  color: #fff;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 8px 24px rgba(99, 102, 241, 0.35);
  transition: transform 0.15s, opacity 0.15s;
}

.save:hover:not(:disabled) {
  transform: translateY(-2px);
}

.save:disabled {
  opacity: 0.35;
  cursor: not-allowed;
  box-shadow: none;
}
</style>
