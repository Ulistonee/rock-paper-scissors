import Groq from 'groq-sdk'

const MODEL = 'openai/gpt-oss-120b'
const MAX_QUESTION_LENGTH = 500
const MAX_HISTORY_MESSAGES = 10
const MAX_HISTORY_MESSAGE_LENGTH = 2000
const HISTORY_REMINDER = 'Отвечай на следующий вопрос только по таблице <moves> из первого системного сообщения. '
  + 'Если ответы выше ей противоречат — они устарели или ошибочны, не повторяй их.'

// Клиент создаём при первом запросе: без GROQ_API_KEY конструктор Groq выбрасывает ошибку,
// и если создавать его сразу, без ключа ломался бы весь роут, а не только ответ бота
let client: Groq | null = null

function getClient(): Groq | null {
  if (client) return client
  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) return null
  client = new Groq({ apiKey, timeout: 30 * 1000, maxRetries: 1 })
  return client
}

function isChatMessage(value: unknown): value is ChatMessage {
  return typeof value === 'object' && value !== null
    && 'role' in value && (value.role === 'user' || value.role === 'assistant')
    && 'content' in value && typeof value.content === 'string'
}

function parseHistory(input: unknown): ChatMessage[] {
  if (!Array.isArray(input)) return []
  const messages = input
    .filter(isChatMessage)
    .slice(-MAX_HISTORY_MESSAGES)
    .map(message => ({ role: message.role, content: message.content.slice(0, MAX_HISTORY_MESSAGE_LENGTH) }))

  const firstUser = messages.findIndex(message => message.role === 'user')
  return firstUser === -1 ? [] : messages.slice(firstUser)
}

export default defineEventHandler(async (event) => {
  const ip = getRequestIP(event, { xForwardedFor: true }) ?? 'unknown'
  if (!checkRateLimit(ip)) {
    throw createError({ statusCode: 429, statusMessage: 'Слишком много вопросов — подожди минуту' })
  }

  const body = await readBody<{ question?: unknown, moves?: unknown, history?: unknown }>(event)

  const question = typeof body?.question === 'string' ? body.question.trim() : ''
  if (question === '') {
    throw createError({ statusCode: 400, statusMessage: 'Вопрос не должен быть пустым' })
  }
  if (question.length > MAX_QUESTION_LENGTH) {
    throw createError({ statusCode: 400, statusMessage: `Вопрос длиннее ${MAX_QUESTION_LENGTH} символов` })
  }

  const validation = validateMoves(body?.moves)
  if (!validation.ok) {
    throw createError({ statusCode: 400, statusMessage: validation.error })
  }

  const groq = getClient()
  if (!groq) {
    throw createError({ statusCode: 503, statusMessage: 'Помощник недоступен: на сервере не настроен ключ API' })
  }

  const history = parseHistory(body?.history)

  // Напоминание рядом с вопросом: ответы выше могли устареть или быть ошибочными
  const reminder: Groq.Chat.ChatCompletionMessageParam[] = history.length > 0
    ? [{ role: 'system', content: HISTORY_REMINDER }]
    : []

  try {
    const response = await groq.chat.completions.create({
      model: MODEL,
      reasoning_effort: 'low',
      max_completion_tokens: 2048,
      messages: [
        { role: 'system', content: buildAssistantPrompt(validation.moves) },
        ...history,
        ...reminder,
        { role: 'user', content: question },
      ],
    })

    const answer = response.choices[0]?.message.content?.trim() ?? ''
    return { answer: answer || 'Не получилось сформулировать ответ — попробуй переспросить.' }
  } catch (error) {
    console.error('[assistant]', error)

    if (error instanceof Groq.AuthenticationError || error instanceof Groq.PermissionDeniedError) {
      throw createError({ statusCode: 503, statusMessage: 'Помощник недоступен: на сервере неверный ключ API' })
    }
    if (error instanceof Groq.RateLimitError) {
      throw createError({ statusCode: 503, statusMessage: 'Лимит бесплатного тарифа исчерпан — попробуй позже' })
    }
    if (error instanceof Groq.APIConnectionTimeoutError) {
      throw createError({ statusCode: 504, statusMessage: 'Помощник слишком долго думал — попробуй ещё раз' })
    }
    if (error instanceof Groq.APIError) {
      throw createError({ statusCode: 502, statusMessage: 'Помощник временно недоступен' })
    }
    throw error
  }
})
