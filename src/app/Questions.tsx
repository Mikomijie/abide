import { useState } from 'react'
import { statusTone } from '../components/status'
import { db } from '../lib/supabase'
import { QuestionIcon } from '../components/Icons'
import { Empty } from './cards'
import { card } from './styles'
import { formatDate } from './format'
import { FormAlert, LoadError, Loading, SecondaryButton, TextArea } from './ui'
import { useLoad } from './useLoad'

type Row = {
  id: string
  question: string
  answer: string
  needs_care: boolean
  reply: string | null
  created_at: string
  profiles: { full_name: string } | null
}

/** What students chose to send, and anything that needs a person. The rest stays private to them. */
export function Questions({ classId }: { classId: string }) {
  const { data, failed, reload, setData } = useLoad<Row[]>(`questions:${classId}`, () =>
    db()
      .from('question_log')
      .select('id, question, answer, needs_care, reply, created_at, profiles(full_name)')
      .eq('class_id', classId)
      .order('created_at', { ascending: false })
      .limit(60)
      .then(({ data, error }) => ({ data: data as unknown as Row[] | null, error })),
  )
  if (!data) return failed ? <LoadError what="the questions" retry={reload} /> : <Loading label="Loading questions…" />
  if (!data.length)
    return (
      <Empty Icon={QuestionIcon} title="No questions yet" action={<SecondaryButton onClick={reload}>Refresh</SecondaryButton>}>
        When a student sends you a question, it shows here and you can reply.
      </Empty>
    )
  // Unanswered care first, then unanswered questions, then the ones already replied to.
  const rank = (r: Row) => (r.reply ? 2 : r.needs_care ? 0 : 1)
  return (
    <div className="max-w-[46rem]">
      <ul className="space-y-3">
        {[...data]
          .sort((a, b) => rank(a) - rank(b))
          .map((row) => (
            <Question key={row.id} row={row} onReplied={(reply) => setData((old) => old.map((r) => (r.id === row.id ? { ...r, reply } : r)))} />
          ))}
      </ul>
    </div>
  )
}

function Question({ row, onReplied }: { row: Row; onReplied: (reply: string) => void }) {
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const name = row.profiles?.full_name ?? 'A student'

  async function reply() {
    const words = text.trim()
    if (busy) return
    if (!words) return setError('Write your reply first.')
    setBusy(true)
    setError('')
    const { error: problem } = await db().rpc('reply_to_question', { p_question_id: row.id, p_reply: words })
    setBusy(false)
    if (problem) setError('Your reply did not send. Check your connection and try again.')
    else onReplied(words)
  }

  return (
    <li className={card}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-ink-muted">
          {name}, {formatDate(row.created_at)}
        </p>
        {row.needs_care && <span className={`rounded-control px-2.5 py-0.5 text-sm font-semibold ${statusTone['Needs care']}`}>Needs a personal check in</span>}
      </div>
      <h3 className="mt-2 text-lg [overflow-wrap:anywhere]">{row.question}</h3>
      {row.needs_care && !row.reply && <p className="mt-2 prose-width">Please call or visit them today if you can. Do not rely on a message here alone.</p>}
      <details className="mt-1">
        <summary className="flex min-h-11 cursor-pointer items-center text-sm font-medium text-link hover:text-primary">What Abide told them</summary>
        <p className="prose-width text-ink-muted">{row.answer}</p>
      </details>
      {row.reply ? (
        <div className="mt-3 rounded-control bg-sage/12 px-4 py-3">
          <p className="text-sm font-semibold text-sage-text">You replied</p>
          <p className="mt-1 whitespace-pre-line [overflow-wrap:anywhere]">{row.reply}</p>
        </div>
      ) : (
        <div className="mt-3">
          <TextArea label="Your reply" hint="Only this student will see it." rows={2} maxLength={4000} value={text} onChange={(e) => setText(e.target.value)} />
          {error && (
            <div className="mt-3">
              <FormAlert>{error}</FormAlert>
            </div>
          )}
          <SecondaryButton onClick={() => void reply()} className="mt-4">
            {busy ? 'Sending…' : 'Send reply'}
          </SecondaryButton>
        </div>
      )}
    </li>
  )
}
