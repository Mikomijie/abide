import { db } from '../lib/supabase'
import type { CareRow } from './care'

export type Week = { week_start: string; total: number }
export type Care = { rows: CareRow[]; weeks: Week[]; now: number }

export async function loadCare(classId: string): Promise<{ data: Care | null; error: unknown }> {
  const [rows, weeks] = await Promise.all([db().rpc('class_care', { p_class_id: classId }), db().rpc('class_weeks', { p_class_id: classId })])
  const error = rows.error ?? weeks.error
  return error ? { data: null, error } : { data: { rows: rows.data as CareRow[], weeks: weeks.data as Week[], now: Date.now() }, error: null }
}
