import { useState, type FormEvent } from 'react'
import { SourceChip } from '../../components/AppScreens'
import { db } from '../../lib/supabase'
import { callApi, errorWords } from '../api'
import { AppLink } from '../router'
import { FormAlert, PrimaryButton, SecondaryButton, TextArea } from '../ui'
import { isSample } from './sample-id'

type Reply = { id: string | null; answer: string; refused: boolean; needs_care: boolean; sources: { id: string; title: string; session?: boolean }[] }
type Turn = { question: string; reply: Reply }

/** A calm place to ask. Answers come only from the class's published lessons. */
export function AskBox({ classId, lessonId = null, sessionId, chips = [] }: { classId: string; lessonId?: string | null; sessionId?: string; chips?: string[] }) {
  const [turns, setTurns] = useState<Turn[]>([])
  const [question, setQuestion] = useState('')
  const [asking, setAsking] = useState('')
  const [error, setError] = useState('')

  async function ask(words: string) {
    if (asking) return
    if (words.length < 3) return setError('Write your question first.')
    setError('')
    setAsking(words)
    try {
      const reply: Reply = isSample(classId)
        ? (await import('./sample')).sampleAnswer(words)
        : await callApi<Reply>('ask', { class_id: classId, lesson_id: lessonId, ...(sessionId && { session_id: sessionId }), question: words })
      setTurns((old) => [...old, { question: words, reply }])
      setQuestion('')
    } catch (problem) {
      setError(errorWords(problem))
    }
    setAsking('')
  }

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    void ask(question.trim())
  }

  return (
    <div>
      <p className="text-ink-muted">{sessionId ? 'Answers come only from the notes for this session.' : 'Answers come only from what your leader has taught.'}</p>

      <div aria-live="polite" className="mt-4 space-y-5 empty:hidden">
        {turns.map((turn, i) => (
          <div key={i} className="space-y-3">
            <Asked>{turn.question}</Asked>
            <Answer reply={turn.reply} />
          </div>
        ))}
        {asking && (
          <div className="space-y-3">
            <Asked>{asking}</Asked>
            <p className="text-ink-muted">{sessionId ? 'Looking in the notes' : 'Looking in your lessons'}</p>
          </div>
        )}
      </div>

      {chips.length > 0 && !turns.length && !asking && (
        <ul className="mt-4 flex flex-wrap gap-2">
          {chips.map((chip) => (
            <li key={chip}>
              <button type="button" onClick={() => void ask(chip)} className="min-h-11 rounded-full border border-border-strong px-4 py-1.5 text-left text-sm font-medium text-primary hover:border-primary">
                {chip}
              </button>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={submit} noValidate className="mt-4">
        <TextArea label="Your question" rows={2} maxLength={600} value={question} onChange={(e) => setQuestion(e.target.value)} />
        {error && (
          <div className="mt-3">
            <FormAlert>{error}</FormAlert>
          </div>
        )}
        <PrimaryButton type="submit" className="mt-3 w-full" busy={Boolean(asking)} busyLabel="Asking" arrow>
          Ask
        </PrimaryButton>
      </form>
    </div>
  )
}

function Asked({ children }: { children: string }) {
  return <p className="ml-auto w-fit max-w-[92%] rounded-card bg-primary-tint px-4 py-3 text-primary [overflow-wrap:anywhere]">{children}</p>
}

function Answer({ reply }: { reply: Reply }) {
  const ending = 'Ask your facilitator.'
  const points = reply.refused && reply.answer.endsWith(ending)
  return (
    <div className={reply.refused ? 'demo-panel is-entering border-l-2 border-primary pl-4' : 'demo-panel is-entering'}>
      <p className="prose-width">{points ? reply.answer.slice(0, -ending.length) : reply.answer}</p>
      {points && <p className="mt-2 font-semibold text-primary">{ending}</p>}
      {reply.sources.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="text-sm text-ink-muted">{reply.sources[0]!.session ? 'From the session' : 'From the lesson'}</span>
          {reply.sources.map((s) => (
            <AppLink key={s.id} href={`/app/${s.session ? 'session' : 'lesson'}/${s.id}`} className="inline-flex min-h-11 items-center no-underline">
              <SourceChip>{s.title}</SourceChip>
            </AppLink>
          ))}
        </div>
      )}
      {reply.refused && !reply.needs_care && reply.id && <SendOn id={reply.id} />}
    </div>
  )
}

/** Passes one question to the leader. Until this is tapped, only the student can see it. */
export function SendOn({ id }: { id: string }) {
  const [state, setState] = useState<'' | 'sending' | 'sent' | 'failed'>('')
  async function pass() {
    if (state === 'sending') return
    setState('sending')
    const { error } = await db().rpc('send_question', { p_question_id: id })
    setState(error ? 'failed' : 'sent')
  }
  if (state === 'sent')
    return (
      <p role="status" className="mt-3 font-semibold text-sage-text">
        Sent. Their reply will show here.
      </p>
    )
  return (
    <div className="mt-4">
      <SecondaryButton onClick={() => void pass()}>{state === 'sending' ? 'Sending…' : 'Send this to my facilitator'}</SecondaryButton>
      {state === 'failed' && (
        <p role="alert" className="mt-2 text-sm text-error">
          It did not send. Check your connection and tap again.
        </p>
      )}
    </div>
  )
}
