import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/*
 * Reads the Project URL and publishable key from .env.local (never hardcoded).
 * The publishable key is meant for browsers: Row Level Security in
 * supabase/schema.sql decides what each signed-in person can read and write.
 * The secret / service_role key must never be used in this front end.
 */
const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const key = import.meta.env.VITE_SUPABASE_KEY?.trim()

const isPlaceholder = (value?: string) =>
  !value || value.includes('your-project-ref') || value === 'your-publishable-key'

export const supabaseConfigured = !isPlaceholder(url) && !isPlaceholder(key)

export const supabase: SupabaseClient | null = supabaseConfigured
  ? createClient(url!, key!, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    })
  : null

/** The client, for code that only runs once supabaseConfigured is known true. */
export function db(): SupabaseClient {
  if (!supabase) throw new Error('Supabase is not configured. Fill in .env.local.')
  return supabase
}
