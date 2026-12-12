import { useState, type ChangeEvent, type FormEvent } from 'react'
import { db } from '../lib/supabase'
import { callApi, errorWords } from './api'
import { Chip } from './cards'
import { readPdfFile } from './files'
import { sessionLink } from './links'
import { AppLink } from './router'
import { loadSessions, type Session } from './sessions'
import { card, label, textLink } from './styles'
import { Field, FormAlert, PrimaryButton, SecondaryButton, SuccessNote, TextArea } from './ui'
import { useLoad } from './useLoad'

const MAX_NOTES = 30_000
const failedSave = 'We could not save the session. Check your connection. If this is your first one, the sessions update may still need to be run in Supabase.'

/** A video session: the link, the notes Abide answers from, and whether students see it. */
export function SessionForm({ classId, onSaved }: { classId: string; onSaved: () => void }) {
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [notes, setNotes] = useState('')
  const [live, setLive] = useState(false)
  const [show, setShow] = useState(true)
  const [reading, setReading] = useState(false)
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState<{ title?: string; url?: string; notes?: string; form?: string }>({})
  const [done, setDone] = useState('')

  async function readFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || reading) return
    setReading(true)
    setErrors({})
    try {
      if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) {
        const pdf = await readPdfFile(file)
        if (!pdf) return setErrors({ notes: 'That PDF is too big. Choose one under 3MB, or paste the words.' })
        setNotes((await callApi<{ text: string }>('read-pdf', { pdf })).text)
      } else setNotes(await file.text())
    } catch (error) {
      setErrors({ notes: `${errorWords(error)} You can also paste the words.` })
    } finally {
      setReading(false)
    }
  }

  async function save(e: FormEvent) {
    e.preventDefault()
    if (busy || reading) return
    // An empty link is allowed: the video can be added later.
    const link = url.trim() ? sessionLink(url) : null
    const found: typeof errors = {}
    if (!title.trim()) found.title = 'Give the session a title.'
    if (url.trim() && !link) found.url = 'Use a YouTube, Facebook or Zoom link.'
    if (notes.length > MAX_NOTES) found.notes = 'These notes are too long. Keep them under about 5,000 words.'
    setErrors(found)
    setDone('')
    if (Object.keys(found).length) return
    setBusy(true)
    const { error } = await db()
      .from('sessions')
      .insert({ class_id: classId, title: title.trim(), kind: live ? 'live' : 'recording', video_url: link, notes_text: notes.trim(), is_active: show })
    setBusy(false)
    if (error) return setErrors({ form: failedSave })
    setTitle('')
    setUrl('')
    setNotes('')
    setDone(show ? 'Saved. Your students can see it now.' : 'Saved. Switch it on when you want students to see it.')
    onSaved()
  }

  return (
    <form onSubmit={save} noValidate className={`space-y-5 ${card}`}>
      <Field label="Video link" hint="YouTube, Facebook or Zoom. You can leave it empty for now." type="url" autoComplete="off" maxLength={500} value={url} onChange={(e) => setUrl(e.target.value)} error={errors.url} />
      <Field label="Title" autoComplete="off" maxLength={160} value={title} onChange={(e) => setTitle(e.target.value)} error={errors.title} />
      <div>
        <TextArea label="Notes or transcript" hint="Abide answers from the notes you add here." rows={6} value={notes} onChange={(e) => setNotes(e.target.value)} error={errors.notes} />
        <label className="press relative mt-2 inline-flex min-h-11 cursor-pointer items-center rounded-control border border-border-strong px-4 text-sm font-semibold text-primary hover:border-primary has-focus-visible:outline-3 has-focus-visible:outline-link">
          <input type="file" accept="text/plain,application/pdf,.txt,.pdf" onChange={readFile} disabled={reading} className="sr-only" />
          {reading ? 'Reading' : 'Choose a text file or PDF'}
        </label>
      </div>
      <Toggle checked={live} onChange={setLive}>
        This class is live, not a recording
      </Toggle>
      <Toggle checked={show} onChange={setShow}>
        Show to students now
      </Toggle>
      {errors.form && <FormAlert>{errors.form}</FormAlert>}
      <div role="status" className="empty:hidden">
        {done && <SuccessNote>{done}</SuccessNote>}
      </div>
      <PrimaryButton type="submit" busy={busy} busyLabel="Saving" arrow>
        Save session
      </PrimaryButton>
    </form>
  )
}

function Toggle({ checked, onChange, children }: { checked: boolean; onChange: (on: boolean) => void; children: string }) {
  return (
    <label className="flex min-h-11 items-center gap-3 font-semibold">
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-5 shrink-0 accent-primary" />
      {children}
    </label>
  )
}

export function SessionList({ classId }: { classId: string }) {
  const { data, reload, setData } = useLoad<Session[]>(`sessions:${classId}`, () => loadSessions(classId))
  const [problem, setProblem] = useState('')
  if (!data?.length) return null

  async function toggle(s: Session) {
    setProblem('')
    const { error } = await db().from('sessions').update({ is_active: !s.is_active }).eq('id', s.id)
    if (error) return setProblem('We could not change it. Check your connection and try again.')
    setData((old) => old.map((o) => (o.id === s.id ? { ...o, is_active: !s.is_active } : o)))
    reload()
  }

  return (
    <section aria-labelledby="class-sessions">
      <h2 id="class-sessions" className={label}>
        Video sessions
      </h2>
      {problem && <FormAlert>{problem}</FormAlert>}
      <ul className="mt-3 space-y-3">
        {data.map((s) => (
          <li key={s.id} className="flex flex-wrap items-center gap-3 rounded-control border border-border bg-surface p-4">
            <div className="min-w-0 flex-1 basis-48">
              <p className="font-semibold [overflow-wrap:anywhere]">{s.title}</p>
              <p className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                <Chip tone={s.is_active ? 'sage' : 'quiet'}>{s.is_active ? 'Showing' : 'Hidden'}</Chip>
                {!s.video_url && 'Video link coming'}
                {!s.notes_text && 'No notes yet'}
              </p>
            </div>
            <AppLink href={`/app/session/${s.id}`} className={`inline-flex min-h-11 items-center ${textLink}`}>
              Preview<span className="sr-only"> {s.title}</span>
            </AppLink>
            <SecondaryButton onClick={() => void toggle(s)}>
              {s.is_active ? 'Hide' : 'Show to students'}
              <span className="sr-only"> {s.title}</span>
            </SecondaryButton>
          </li>
        ))}
      </ul>
    </section>
  )
}

const soon = [
  { title: 'Streaming inside Abide', line: 'Run the service right here.' },
  { title: 'Automatic transcription', line: 'Notes written from your video.' },
  { title: 'Automatic WhatsApp', line: 'Messages sent without a tap.' },
]

export function ComingSoonCards() {
  return (
    <ul className="grid gap-3 sm:grid-cols-3" aria-label="Coming soon">
      {soon.map((s) => (
        <li key={s.title} className="rounded-card border border-border p-4">
          <Chip tone="gold">Coming soon</Chip>
          <p className="mt-2 font-semibold">{s.title}</p>
          <p className="text-sm text-ink-muted">{s.line}</p>
        </li>
      ))}
    </ul>
  )
}
