import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { CameraIcon, NotesIcon, UploadIcon, VideoIcon } from '../components/Icons'
import { db } from '../lib/supabase'
import { callApi, errorWords } from './api'
import { IconTile, type Tone } from './cards'
import { readPdfFile, shrinkPhoto } from './files'
import { cleanLink } from './links'
import { card, label } from './styles'
import type { MaterialKind } from './types'
import { Field, FormAlert, PrimaryButton, SecondaryButton, SuccessNote, TextArea } from './ui'

const choices: { kind: MaterialKind; title: string; line: string; Icon: typeof NotesIcon; tone: Tone }[] = [
  { kind: 'pdf', title: 'Upload PDF', line: 'A handout or outline', Icon: UploadIcon, tone: 'navy' },
  { kind: 'text', title: 'Paste notes', line: 'Your own words', Icon: NotesIcon, tone: 'sage' },
  { kind: 'image', title: 'Take a photo', line: 'A printed page', Icon: CameraIcon, tone: 'gold' },
  { kind: 'video_link', title: 'Add a video session', line: 'A recording or live link', Icon: VideoIcon, tone: 'navy' },
]
/** The same limits as server/lesson.ts. */
const MIN_LESSON_TEXT = 200
const MAX_LESSON_TEXT = 24_000

type Props = { classId: string; usedAi: () => void; onSaved: (materialId: string, makeLesson: boolean) => void }

export function AddTeaching({ classId, usedAi, onSaved }: Props) {
  const form = useRef<HTMLFormElement>(null)
  const [kind, setKind] = useState<MaterialKind>('text')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [url, setUrl] = useState('')
  const [reading, setReading] = useState(false)
  const [fileNote, setFileNote] = useState<{ good: boolean; text: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState<{ title?: string; body?: string; url?: string; form?: string }>({})
  const [saved, setSaved] = useState('')

  const isLink = kind === 'video_link' || kind === 'live_link'
  const isFile = kind === 'pdf' || kind === 'image'
  const canMake = kind !== 'live_link' && (kind !== 'video_link' || Boolean(body.trim()))

  function choose(next: MaterialKind) {
    setKind(next)
    setErrors({})
    setFileNote(null)
    setSaved('')
  }

  async function readFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || reading) return
    setReading(true)
    setFileNote(null)
    setErrors({})
    setSaved('')
    try {
      let text: string
      if (kind === 'pdf') {
        const pdf = await readPdfFile(file)
        if (!pdf) return setFileNote({ good: false, text: 'That PDF is too big. Choose one under 3MB, or paste the text below.' })
        text = (await callApi<{ text: string }>('read-pdf', { pdf })).text
      } else {
        const image = await shrinkPhoto(file).catch(() => null)
        if (!image) return setFileNote({ good: false, text: 'We could not open that photo. Try another one, or type the words below.' })
        text = (await callApi<{ text: string }>('ocr', { image }).finally(usedAi)).text
      }
      setBody(text)
      setTitle((t) => t || file.name.replace(/\.\w+$/, '').replace(/[_-]+/g, ' ').slice(0, 160))
      setFileNote({ good: true, text: 'Here is what Abide read. Please check it against your handout and correct anything that is wrong.' })
    } catch (error) {
      setFileNote({ good: false, text: `${errorWords(error)} You can also type or paste the words below.` })
    } finally {
      setReading(false)
    }
  }

  async function save(make: boolean) {
    if (busy || reading) return
    const link = isLink ? cleanLink(url) : null
    const text = kind === 'live_link' ? '' : body.trim()
    const found: typeof errors = {}
    if (!title.trim()) found.title = 'Give this teaching a title.'
    if (isLink && !link) found.url = 'Paste the full link to the page.'
    if (!isLink && !text) found.body = 'Add the words of your teaching first.'
    else if (make && text.length < MIN_LESSON_TEXT) found.body = 'This is too short for a whole lesson. Add a little more of what you taught.'
    else if (make && text.length > MAX_LESSON_TEXT)
      found.body = 'This is too long for one lesson. Keep it under about 4,000 words, or share it as two teachings.'
    setErrors(found)
    setSaved('')
    if (Object.keys(found).length) {
      requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid=true]')?.focus())
      return
    }
    setBusy(true)
    const row = { class_id: classId, kind, title: title.trim(), body_text: text || null, url: link }
    const { data, error } = await db().from('materials').insert(row).select('id').single()
    setBusy(false)
    if (error) {
      setErrors({ form: 'We could not save this. Check your connection and try again. Nothing you typed is lost.' })
      return
    }
    setTitle('')
    setBody('')
    setUrl('')
    setFileNote(null)
    if (!make) setSaved(isLink ? 'Saved. You will find the link below.' : 'Saved. Turn it into a lesson whenever you are ready.')
    onSaved(data.id as string, make)
  }

  return (
    <section aria-label="Add teaching">
      <form
        ref={form}
        onSubmit={(e: FormEvent) => {
          e.preventDefault()
          void save(canMake)
        }}
        noValidate
        className="space-y-6"
      >
        <fieldset>
          <legend className={label}>How do you want to add it?</legend>
          <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {choices.map((c) => (
              <label
                key={c.kind}
                className="relative flex cursor-pointer flex-col items-start rounded-card border border-border bg-surface p-4 hover:border-primary has-checked:border-primary has-checked:bg-primary-tint/50 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-link"
              >
                <input type="radio" name="kind" checked={isLink ? c.kind === 'video_link' : kind === c.kind} onChange={() => choose(c.kind)} disabled={reading} className="sr-only" />
                <IconTile Icon={c.Icon} tone={c.tone} small />
                <span className="mt-3 font-semibold">{c.title}</span>
                <span className="text-xs text-ink-muted">{c.line}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className={`space-y-5 ${card}`}>
        {isLink && (
          <label className="flex min-h-11 items-center gap-3 font-semibold">
            <input type="checkbox" checked={kind === 'live_link'} onChange={(e) => choose(e.target.checked ? 'live_link' : 'video_link')} className="size-5 accent-primary" />
            This class is live, not a recording
          </label>
        )}

        {isFile && (
          <div>
            <label className="press relative inline-flex min-h-12 cursor-pointer items-center rounded-control border border-border-strong bg-surface px-5 font-semibold text-primary hover:border-primary has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-link">
              <input type="file" accept={kind === 'pdf' ? 'application/pdf,.pdf' : 'image/*'} onChange={readFile} disabled={reading} className="sr-only" />
              {reading ? 'Reading…' : kind === 'pdf' ? 'Choose a PDF' : 'Take or choose a photo'}
            </label>
            <div role="status" className="mt-3">
              {reading ? (
                <p className="text-sm text-ink-muted">Abide is reading the words. This can take a little while.</p>
              ) : fileNote ? (
                fileNote.good ? <SuccessNote>{fileNote.text}</SuccessNote> : <FormAlert>{fileNote.text}</FormAlert>
              ) : (
                <p className="text-sm text-ink-muted">
                  {kind === 'pdf'
                    ? 'Up to 3MB. Abide takes out the words for you to check.'
                    : 'Good light and a flat page help. You will check the words before they are used.'}
                </p>
              )}
            </div>
          </div>
        )}

        <Field
          label="Title"
          maxLength={160}
          autoComplete="off"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          error={errors.title}
          placeholder="Remaining in the vine…"
        />

        {isLink && (
          <Field
            label={kind === 'video_link' ? 'Link to the recording' : 'Link to the live session'}
            type="url"
            autoComplete="off"
            maxLength={2000}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            error={errors.url}
            hint={kind === 'video_link' ? 'YouTube or any other video page.' : 'Zoom, YouTube or wherever the class meets.'}
          />
        )}

        {kind !== 'live_link' && (
          <TextArea
            label={kind === 'video_link' ? 'Notes or transcript (optional)' : isFile ? 'The words' : 'Teaching text'}
            hint={
              kind === 'video_link'
                ? 'Abide reads text, it cannot watch a video. Paste your notes here if you want a lesson from this recording.'
                : isFile
                  ? 'You can also type or paste the words yourself.'
                  : 'Paste your notes, your outline or the whole message.'
            }
            rows={7}
            maxLength={60_000}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            error={errors.body}
          />
        )}

        {errors.form && <FormAlert>{errors.form}</FormAlert>}
        <div role="status" className="empty:hidden">
          {saved && <SuccessNote>{saved}</SuccessNote>}
        </div>

        <div className="flex flex-wrap gap-3">
          <PrimaryButton type="submit" busy={busy} busyLabel="Saving…">
            {canMake ? 'Turn this into a lesson' : 'Save link'}
          </PrimaryButton>
          {canMake && (
            <SecondaryButton onClick={() => save(false)} disabled={busy} className="min-h-12">
              Save for later
            </SecondaryButton>
          )}
        </div>
        </div>
      </form>
    </section>
  )
}
