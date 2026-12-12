import { db } from '../lib/supabase'

/*
 * What stays on the phone: the last copy of each opened screen, and writes that
 * are waiting for network. Cleared when someone signs out or another person
 * signs in, because phones are shared.
 */
const PREFIX = 'abide:'
const OUTBOX = 'outbox'
const USER = 'user'

export function getSaved<T>(key: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(PREFIX + key) ?? 'null') as T | null
  } catch {
    return null
  }
}

export function setSaved(key: string, value: unknown) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    // The phone is full or storage is blocked. The app still works online.
  }
}

export function clearSaved() {
  try {
    for (const key of Object.keys(localStorage)) if (key.startsWith(PREFIX)) localStorage.removeItem(key)
  } catch {
    // Storage is blocked, so there is nothing to clear.
  }
}

/** Call with each signed in person. A different person never sees what the last one saved. */
export function claimPhone(userId: string) {
  if (getSaved<string>(USER) === userId) return
  clearSaved()
  setSaved(USER, userId)
}

type Write = { table: string; values: Record<string, unknown>; onConflict?: string }

/**
 * Saves a small change. It is written down on the phone first, then sent, so
 * nothing is lost when the network drops. Resolves to false while it waits.
 */
export function send(table: string, values: Record<string, unknown>, onConflict?: string) {
  // The sample class is only looked at. Nothing done there is written anywhere.
  if ([values.class_id, values.lesson_id, values.card_id].some((id) => typeof id === 'string' && id.startsWith('sample'))) return Promise.resolve(true)
  setSaved(OUTBOX, [...(getSaved<Write[]>(OUTBOX) ?? []), { table, values, onConflict }])
  return flush()
}

let sending: Promise<boolean> | null = null

/** Sends everything waiting, oldest first. True when nothing is left. */
export async function flush(): Promise<boolean> {
  for (;;) {
    sending ??= sendAll().finally(() => {
      sending = null
    })
    const sent = await sending
    // Something may have been added just as the last round ended.
    if (!sent || !getSaved<Write[]>(OUTBOX)?.length) return sent
  }
}

async function sendAll() {
  for (;;) {
    const [next] = getSaved<Write[]>(OUTBOX) ?? []
    if (!next) return true
    const table = db().from(next.table)
    const { error, status } = await (next.onConflict ? table.upsert(next.values, { onConflict: next.onConflict }) : table.insert(next.values))
    // No network, an old session or a busy server: keep it and try again later.
    if (error && (!status || status === 401 || status >= 500)) return false
    // Sent, or refused for good. Read the list again: more may have been added.
    setSaved(OUTBOX, (getSaved<Write[]>(OUTBOX) ?? []).slice(1))
  }
}

/** Tells the class leader this person was here. Opening counts once an hour. */
export function logActivity(classId: string, type: 'open' | 'answer' | 'quiz' | 'review') {
  if (type === 'open') {
    const key = `opened:${classId}`
    const last = getSaved<number>(key) ?? 0
    if (Date.now() - last < 3_600_000) return
    setSaved(key, Date.now())
  }
  void send('activity', { class_id: classId, type })
}
