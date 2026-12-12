import { db } from '../lib/supabase'

/* Calls to our own server functions in /api, with the person's access token. */

const words: Record<string, string> = {
  signin: 'Please sign out and log in again, then try once more.',
  too_big: 'That file is too big. Choose one under 3MB, or paste the text instead.',
  too_long: 'This is too long for one lesson. Keep it under about 4,000 words, or share it as two teachings.',
  limit: 'Abide has used its AI requests for now. Wait a minute and try again. If it still says this, try tomorrow.',
  slow: 'Abide is thinking slowly, try again.',
  unreadable: 'We could not read the words in that one. No problem, you can type or paste them below.',
  not_found: 'We could not find that. It may have been removed. Refresh the page and try again.',
}

export class ApiError extends Error {}

export async function callApi<T>(name: string, body: unknown): Promise<T> {
  const { data } = await db().auth.getSession()
  let response: Response
  try {
    response = await fetch(`/api/${name}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session?.access_token ?? ''}` },
      body: JSON.stringify(body),
    })
  } catch {
    throw new ApiError('We couldn’t reach Abide. Check your connection and try again.')
  }
  const reply = (await response.json().catch(() => ({ error: response.status === 504 ? 'slow' : 'failed' }))) as T & { error?: string }
  if (!response.ok) throw new ApiError(words[reply.error ?? ''] ?? 'Something went wrong on our side. Please try again in a moment.')
  return reply
}

export const errorWords = (error: unknown) =>
  error instanceof ApiError ? error.message : 'Something went wrong on our side. Please try again in a moment.'
