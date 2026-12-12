import { useState } from 'react'
import { navyButton, primaryButton } from '../components/layout'
import { statusTone } from '../components/status'
import { db } from '../lib/supabase'
import { byNeed, caredFor, nudgeText, type Cared, type CareRow } from './care'
import { card, textLink } from './cards'
import { languages, type Language } from './language'
import { AppLink } from './router'
import { LoadError, Loading, SecondaryButton, TextArea, TextButton } from './ui'
import { useLoad } from './useLoad'

type Week = { week_start: string; total: number }
type Care = { rows: CareRow[]; weeks: Week[]; now: number }

async function loadCare(classId: string): Promise<{ data: Care | null; error: unknown }> {
  const [rows, weeks] = await Promise.all([db().rpc('class_care', { p_class_id: classId }), db().rpc('class_weeks', { p_class_id: classId })])
  const error = rows.error ?? weeks.error
  return error ? { data: null, error } : { data: { rows: rows.data as CareRow[], weeks: weeks.data as Week[], now: Date.now() }, error: null }
}

/** Who may need a hello this week, with the reason beside every name. */
export function CareList({ classId }: { classId: string }) {
  const { data, failed, loading, reload, setData } = useLoad(`care:${classId}`, () => loadCare(classId))
  const [note, setNote] = useState('')
  const [openNudge, setOpenNudge] = useState('')

  if (!data) return <div className={card}>{failed ? <LoadError what="your students" retry={reload} /> : <Loading label="Loading your students…" />}</div>

  const people = data.rows.map((r) => caredFor(r, data.now)).sort(byNeed)
  const waiting = people.filter((p) => p.status !== 'On track').length
  // One gold button on the screen: for the person who needs it first.
  const first = people.find((p) => p.status !== 'On track')?.student_id
  const change = (id: string, values: Partial<CareRow>) => setData((old) => ({ ...old, rows: old.rows.map((r) => (r.student_id === id ? { ...r, ...values } : r)) }))

  return (
    <section aria-labelledby="week-title" className={card}>
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <h2 id="week-title" className="text-xl">
          This week
        </h2>
        <TextButton onClick={reload} aria-disabled={loading}>
          Refresh
        </TextButton>
      </div>
      {people.length === 0 ? (
        <p className="mt-3 text-ink-muted">No one has joined yet. Share your join code with the class, then tap Refresh.</p>
      ) : (
        <>
          <p className="mt-1 text-ink-muted">
            {waiting === 0 ? 'Everyone is on track.' : waiting === 1 ? 'One person may need a hello.' : `${waiting} people may need a hello.`}
          </p>
          <Weeks weeks={data.weeks} />
          <p role="status" className="sr-only">
            {note}
          </p>
          <ul className="mt-5 border-y border-border">
            {people.map((p) => (
              <Person
                key={p.student_id}
                person={p}
                classId={classId}
                first={p.student_id === first}
                nudging={openNudge === p.student_id}
                onNudge={() => setOpenNudge(openNudge === p.student_id ? '' : p.student_id)}
                onNudged={() => change(p.student_id, { last_nudge_at: new Date().toISOString() })}
                onCheckedIn={() => {
                  change(p.student_id, { last_check_in_at: new Date().toISOString(), needs_care_at: null })
                  setNote(`${p.full_name} is now on track.`)
                  setOpenNudge('')
                }}
              />
            ))}
          </ul>
        </>
      )}
      <p className="mt-5 text-sm text-ink-muted">Abide points the way. Care, doctrine and judging growth stay with you.</p>
    </section>
  )
}

/** Activity in the last eight weeks: bars only, with the numbers in words for everyone. */
function Weeks({ weeks }: { weeks: Week[] }) {
  if (!weeks.some((w) => w.total)) return null
  const most = Math.max(...weeks.map((w) => w.total))
  const now = weeks.at(-1)?.total ?? 0
  const before = weeks.at(-2)?.total ?? 0
  return (
    <div className="mt-5 flex items-end gap-4">
      <svg viewBox="0 0 124 36" width="124" height="36" className="shrink-0" aria-hidden="true">
        {weeks.map((w, i) => {
          const height = w.total ? Math.max(3, (w.total / most) * 34) : 1.5
          return <rect key={w.week_start} x={i * 16} y={36 - height} width="12" height={height} rx="2" className={i === weeks.length - 1 ? 'fill-gold' : 'fill-border-strong'} />
        })}
      </svg>
      <p className="text-sm text-ink-muted">
        Class activity over {weeks.length} weeks. {now} this week so far, {before} last week.
      </p>
    </div>
  )
}

type PersonProps = {
  person: Cared
  classId: string
  first: boolean
  nudging: boolean
  onNudge: () => void
  onNudged: () => void
  onCheckedIn: () => void
}

function Person({ person, classId, first, nudging, onNudge, onNudged, onCheckedIn }: PersonProps) {
  const [checking, setChecking] = useState(false)
  const { student_id, full_name, status, reason } = person
  const panel = `nudge-${student_id}`
  const calm = status === 'On track'
  return (
    <li data-student={full_name} className="border-b border-border py-5 last:border-b-0">
      <div className="flex items-start justify-between gap-3">
        <h3 className="min-w-0 font-body text-body font-semibold text-ink [overflow-wrap:anywhere]">{full_name}</h3>
        <span className={`shrink-0 rounded-ui px-2.5 py-0.5 text-sm font-semibold ${statusTone[status]}`}>{status}</span>
      </div>
      <p className="mt-1 text-sm text-ink-muted">{reason}</p>
      {status === 'Needs care' && (
        <AppLink href={`/app/class/${classId}/questions`} className={`inline-flex min-h-11 items-center text-sm ${textLink}`}>
          Read what they wrote
        </AppLink>
      )}
      {!calm && (
        <div className="mt-3 flex flex-wrap gap-2.5">
          {first ? (
            <button type="button" onClick={onNudge} aria-expanded={nudging} aria-controls={panel} className={primaryButton}>
              Send a warm nudge
            </button>
          ) : (
            <SecondaryButton onClick={onNudge} aria-expanded={nudging} aria-controls={panel}>
              Send a warm nudge
            </SecondaryButton>
          )}
          <SecondaryButton onClick={() => setChecking(!checking)} aria-expanded={checking}>
            Mark as checked in<span className="sr-only"> for {full_name}</span>
          </SecondaryButton>
        </div>
      )}
      <div id={panel}>{nudging && <Nudge person={person} classId={classId} onNudged={onNudged} />}</div>
      {checking && (
        <CheckIn
          person={person}
          classId={classId}
          onDone={() => {
            setChecking(false)
            onCheckedIn()
          }}
        />
      )}
    </li>
  )
}

function Nudge({ person, classId, onNudged }: { person: Cared; classId: string; onNudged: () => void }) {
  const [language, setLanguage] = useState<Language>(person.language)
  const [text, setText] = useState(() => nudgeText(person.full_name, person.language))
  const [note, setNote] = useState('')

  function log(channel: 'whatsapp' | 'copy') {
    void db().from('nudges').insert({ class_id: classId, student_id: person.student_id, channel }).then(() => {})
    onNudged()
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setNote('Copied. Paste it wherever you talk with them.')
      log('copy')
    } catch {
      setNote('Could not copy. Press and hold the message to copy it.')
    }
  }

  return (
    <div className="demo-panel is-entering mt-4 rounded-ui border border-border bg-canvas p-4">
      <div role="group" aria-label="Message language" className="flex flex-wrap gap-2">
        {languages.map((l) => (
          <button
            key={l.id}
            type="button"
            aria-pressed={l.id === language}
            onClick={() => {
              setLanguage(l.id)
              setText(nudgeText(person.full_name, l.id))
            }}
            className="min-h-11 rounded-ui border border-border-strong bg-surface px-3 text-sm font-semibold text-ink hover:border-primary aria-pressed:border-primary aria-pressed:bg-primary-tint aria-pressed:text-primary"
          >
            {l.label}
          </button>
        ))}
      </div>
      <TextArea label="Your message" rows={3} maxLength={600} value={text} onChange={(e) => setText(e.target.value)} className="mt-4" />
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {person.phone ? (
          <>
            <a
              href={`https://wa.me/${person.phone.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => log('whatsapp')}
              className={navyButton}
            >
              Open WhatsApp
            </a>
            <TextButton onClick={() => void copy()}>Copy instead</TextButton>
          </>
        ) : (
          <button type="button" onClick={() => void copy()} className={navyButton}>
            Copy message
          </button>
        )}
      </div>
      <p role="status" className="mt-3 text-sm text-ink-muted">
        {note || (person.phone ? 'WhatsApp opens with this message. You tap send yourself.' : 'They have not added a WhatsApp number, so copy this and send it your own way.')}
      </p>
    </div>
  )
}

function CheckIn({ person, classId, onDone }: { person: Cared; classId: string; onDone: () => void }) {
  const [text, setText] = useState('')
  const [state, setState] = useState<'' | 'saving' | 'failed'>('')
  async function save() {
    if (state === 'saving') return
    setState('saving')
    const { error } = await db().from('check_ins').insert({ class_id: classId, student_id: person.student_id, note: text.trim() })
    if (error) setState('failed')
    else onDone()
  }
  return (
    <div className="demo-panel is-entering mt-4 rounded-ui border border-border bg-canvas p-4">
      <TextArea label="A note for yourself, if you like" hint="Private. Only you can see this." rows={2} maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} />
      <button type="button" onClick={() => void save()} className={`${navyButton} mt-4`}>
        {state === 'saving' ? 'Saving…' : 'I have checked in'}
      </button>
      {state === 'failed' && (
        <p role="alert" className="mt-2 text-sm text-error">
          It did not save. Check your connection and tap again.
        </p>
      )}
    </div>
  )
}
