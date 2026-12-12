import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/*
 * Shared by every function in /api. A request must carry the person's own
 * Supabase access token. The database client acts as that person, with the
 * publishable key, so Row Level Security decides what they can reach.
 */

/** A problem with a code the app turns into friendly words. */
export class Problem extends Error {
  constructor(
    readonly code: 'signin' | 'bad_request' | 'too_big' | 'too_long' | 'not_found' | 'limit' | 'slow' | 'unreadable' | 'setup' | 'failed',
    readonly status: number,
  ) {
    super(code)
  }
}

export type Caller = { userId: string; db: SupabaseClient }

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  })

async function identify(request: Request): Promise<Caller> {
  const token = /^Bearer (\S+)$/.exec(request.headers.get('authorization') ?? '')?.[1]
  if (!token) throw new Problem('signin', 401)
  const url = process.env.VITE_SUPABASE_URL
  const key = process.env.VITE_SUPABASE_KEY
  if (!url || !key) throw new Problem('setup', 500)
  const db = createClient(url, key, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })
  const { data, error } = await db.auth.getUser(token)
  if (error || !data.user) throw new Problem('signin', 401)
  return { userId: data.user.id, db }
}

/** Wraps a POST handler: size limit, sign in check, JSON in and out, safe errors. */
export function route(maxBytes: number, run: (body: unknown, caller: Caller) => Promise<unknown>) {
  return async (request: Request): Promise<Response> => {
    try {
      if (Number(request.headers.get('content-length') ?? 0) > maxBytes) throw new Problem('too_big', 413)
      const caller = await identify(request)
      const text = await request.text()
      if (text.length > maxBytes) throw new Problem('too_big', 413)
      let body: unknown
      try {
        body = JSON.parse(text)
      } catch {
        throw new Problem('bad_request', 400)
      }
      return json(await run(body, caller))
    } catch (error) {
      if (error instanceof Problem) return json({ error: error.code }, error.status)
      // The name only: messages can carry people's words.
      console.error('api error:', error instanceof Error ? error.name : 'unknown')
      return json({ error: 'failed' }, 500)
    }
  }
}
