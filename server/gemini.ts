import { z } from 'zod'
import { ServiceError } from './http.js'

const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/interactions'
const TIMEOUT_MS = 10_000

/**
 * Tried in order. On the free plan, models are often busy and the first allows
 * only five requests a minute, shared by all visitors.
 */
const models = [
  { model: 'gemini-helium', thinking: 'low' },
  { model: 'gemini-3.5-flash-lite', thinking: 'minimal' },
  { model: 'gemini-3.1-flash-lite', thinking: 'minimal' },
] as const

const replySchema = z.object({
  status: z.string(),
  steps: z.array(
    z.object({
      type: z.string(),
      content: z.array(z.object({ text: z.string().optional() })).optional(),
    }),
  ),
})

const failureSchema = z.object({ error: z.object({ code: z.coerce.string() }) })

/** Google's codes for a request or an answer its safety checks stopped. */
const refusals = ['safety', 'jailbreak', 'prohibited_content', 'blocklist', 'content_blocked', 'spii']

interface Question<T> {
  instructions: string
  input: string
  /** The shape the answer must have. Also sent to Gemini as a JSON schema. */
  schema: z.ZodType<T>
}

async function askModel<T>(
  { model, thinking }: (typeof models)[number],
  { instructions, input, schema }: Question<T>,
): Promise<T> {
  const apiKey = process.env.GEMINI_API_KEY?.trim()
  if (!apiKey) throw new ServiceError('not_configured', 'GEMINI_API_KEY is missing')

  let status: number
  let body: unknown
  try {
    const response = await fetch(GEMINI_URL, {
      method: 'POST',
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        model,
        store: false,
        system_instruction: instructions,
        input,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: z.toJSONSchema(schema),
        },
        generation_config: { thinking_level: thinking, max_output_tokens: 4000 },
      }),
    })
    status = response.status
    body = await response.json()
  } catch (error) {
    const reason = error instanceof Error ? error.name : 'unknown error'
    throw new ServiceError('ai_busy', `${model} did not answer (${reason})`)
  }

  if (status !== 200) {
    const failure = failureSchema.safeParse(body)
    const code = failure.success ? failure.data.error.code : 'no code'
    if (refusals.includes(code)) throw new ServiceError('ai_refused', `${model}: ${code}`)
    if (status === 401 || status === 403) {
      throw new ServiceError('not_configured', `Gemini rejected the API key (${status} ${code})`)
    }
    throw new ServiceError('ai_busy', `${model} answered ${status} ${code}`)
  }

  const answer = schema.safeParse(readAnswer(body))
  if (!answer.success) throw new ServiceError('ai_busy', `${model} sent an unusable answer`)
  return answer.data
}

/** Finds the JSON in a finished reply. Anything unexpected becomes undefined. */
function readAnswer(body: unknown): unknown {
  const reply = replySchema.safeParse(body)
  // Any other status means the answer was cut off.
  if (!reply.success || reply.data.status !== 'completed') return undefined
  const text = reply.data.steps
    .filter((step) => step.type === 'model_output')
    .flatMap((step) => step.content ?? [])
    .map((part) => part.text ?? '')
    .join('')
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}

/** Asks Gemini a question and returns an answer of exactly the given shape. */
export async function askGemini<T>(question: Question<T>): Promise<T> {
  let failure: unknown
  for (const choice of models) {
    try {
      return await askModel(choice, question)
    } catch (error) {
      // Another model can't help with a bad key or a refused request.
      if (!(error instanceof ServiceError) || error.code !== 'ai_busy') throw error
      console.warn('[ai]', error.message)
      failure = error
    }
  }
  throw failure
}
