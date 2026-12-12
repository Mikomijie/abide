import { z } from 'zod'
import { Problem, type Caller } from './http.js'

/*
 * The only place that talks to OpenRouter. Every reply is JSON, checked
 * against a schema. Invalid, slow or rate limited replies are tried again, up
 * to 3 tries in all. Each try counts towards the free daily limit, so each
 * one is counted with use_ai().
 */

const TRIES = 3
const TIMEOUT_MS = 25_000

type Content = string | ({ type: 'text'; text: string } | { type: 'image_url'; image_url: { url: string } })[]

type Ask<T> = {
  caller: Caller
  kind: 'ask' | 'lesson' | 'ocr'
  system: string
  content: Content
  schema: z.ZodType<T>
  /** Extra rules a schema cannot say. Return false to try again. */
  accept?: (value: T) => boolean
  maxTokens: number
  /** How long the model may think first. Less is quicker. */
  effort?: 'minimal' | 'low'
}

/** Some free models refuse size rules in a schema, so those stay in our own check. */
function plainSchema(schema: z.ZodType): unknown {
  const drop = new Set(['$schema', 'minLength', 'maxLength', 'minItems', 'maxItems', 'minimum', 'maximum', 'pattern'])
  const walk = (node: unknown): unknown => {
    if (Array.isArray(node)) return node.map(walk)
    if (!node || typeof node !== 'object') return node
    const kept = Object.entries(node).flatMap(([k, v]) => (drop.has(k) ? [] : [[k, walk(v)] as const]))
    // Strict mode wants every object closed.
    return { ...Object.fromEntries(kept), ...('properties' in node && { additionalProperties: false }) }
  }
  return walk(z.toJSONSchema(schema, { io: 'input' }))
}

function readJson(text: string): unknown {
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')
  if (start < 0 || end < start) return undefined
  try {
    return JSON.parse(text.slice(start, end + 1))
  } catch {
    return undefined
  }
}

const pause = (ms: number) => new Promise((done) => setTimeout(done, ms))

export async function askModel<T>({ caller, kind, system, content, schema, accept, maxTokens, effort = 'low' }: Ask<T>): Promise<T> {
  const key = process.env.OPENROUTER_API_KEY
  const model = kind === 'ocr' ? process.env.OPENROUTER_VISION_MODEL : process.env.OPENROUTER_MODEL
  if (!key || !model) throw new Problem('setup', 500)

  for (let attempt = 1; attempt <= TRIES; attempt++) {
    const { data: allowed, error } = await caller.db.rpc('use_ai', { p_kind: kind })
    if (error) throw new Problem('failed', 500)
    if (!allowed) throw new Problem(attempt === 1 ? 'limit' : 'slow', attempt === 1 ? 429 : 503)

    let why: string
    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(TIMEOUT_MS),
        body: JSON.stringify({
          model,
          temperature: 0.3,
          max_tokens: maxTokens,
          reasoning: { effort },
          // Only free models that can follow a JSON schema. The smallest one (Liquid's) rambles
          // until it is cut off and would waste the few requests there are in a day.
          provider: { require_parameters: true, ignore: ['liquid'] },
          response_format: { type: 'json_schema', json_schema: { name: 'reply', strict: true, schema: plainSchema(schema) } },
          messages: [
            { role: 'system', content: system },
            { role: 'user', content },
          ],
        }),
      })
      if (response.ok) {
        const reply = (await response.json()) as { model?: string; choices?: { finish_reason?: string; message?: { content?: string | null } }[] }
        const parsed = schema.safeParse(readJson(reply.choices?.[0]?.message?.content ?? ''))
        if (parsed.success && (accept?.(parsed.data) ?? true)) return parsed.data
        // Field names only, never the words themselves.
        const fields = parsed.success ? 'not accepted' : parsed.error.issues.slice(0, 4).map((i) => `${i.path.join('.') || 'reply'} ${i.code}`).join(', ')
        why = `${reply.model ?? 'unknown model'}, ended ${reply.choices?.[0]?.finish_reason}, ${fields}`
      } else {
        why = `status ${response.status}`
        if (response.status === 401 || response.status === 402 || response.status === 403) {
          console.error('openrouter:', why)
          throw new Problem('setup', 500)
        }
        if (response.status === 429) {
          if ((await response.text()).includes('per-day')) throw new Problem('limit', 429)
          await pause(1200)
        }
      }
    } catch (error) {
      if (error instanceof Problem) throw error
      const cause = error instanceof Error ? (error.cause as { code?: string } | undefined)?.code : ''
      why = error instanceof Error ? `${error.name} ${cause ?? ''}`.trim() : 'error'
    }
    console.warn(`openrouter: ${kind} try ${attempt} of ${TRIES}, ${why}`)
  }
  throw new Problem('slow', 503)
}
