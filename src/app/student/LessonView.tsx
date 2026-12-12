import { useEffect, useRef, useState } from 'react'
import { CheckIcon, ListenIcon } from '../../components/Icons'
import { card, textLink } from '../cards'
import { languages, useLanguage } from '../language'
import { navigate } from '../navigation'
import { AppLink } from '../router'
import { logActivity, send } from '../saved'
import type { Profile } from '../types'
import { LoadError, Loading, PrimaryButton, SecondaryButton, TextArea } from '../ui'
import { useLoad } from '../useLoad'
import { AskBox } from './AskBox'
import { loadLesson, partIn, saveProgress, withProgress, type Progress, type StudentLesson } from './data'
import { OfflineNote } from './OfflineNote'
import { Picture } from './Picture'
import { useSpeech } from './speech'
import { Tabs } from './Tabs'

const parts = [
  { id: 'plain', label: 'Plain words', heading: 'In plain words' },
  { id: 'example', label: 'Example', heading: 'For example' },
  { id: 'picture', label: 'Picture', heading: 'See it' },
  { id: 'try_it', label: 'Try it', heading: 'Try it' },
  { id: 'live_it', label: 'Live it', heading: 'Live it' },
] as const
type PartId = (typeof parts)[number]['id']

export function LessonView({ lessonId, profile }: { lessonId: string; profile: Profile }) {
  const { data: lesson, failed, reload, setData } = useLoad(`lesson:${lessonId}`, () => loadLesson(lessonId), { keep: true })
  if (!lesson) return failed ? <LoadError what="this lesson" retry={reload} /> : <Loading label="Opening your lesson…" />
  return (
    <>
      {failed && <OfflineNote />}
      <LessonScreen lesson={lesson} profile={profile} change={setData} />
    </>
  )
}

type ScreenProps = { lesson: StudentLesson; profile: Profile; change: (f: (old: StudentLesson) => StudentLesson) => void }

function LessonScreen({ lesson, profile, change }: ScreenProps) {
  const [part, setPart] = useState<PartId>('plain')
  const [language, chooseLanguage] = useLanguage(profile.id, profile.language)
  const speech = useSpeech()
  const top = useRef<HTMLDivElement>(null)
  const { id, class_id } = lesson

  // Opening the lesson is what tells the leader this person was here.
  useEffect(() => {
    void saveProgress({ id, class_id }, {})
    logActivity(class_id, 'open')
  }, [id, class_id])

  const progress = lesson.lesson_progress[0]
  const update = (values: Partial<Progress>) => change((old) => ({ ...old, lesson_progress: [withProgress(old.lesson_progress[0], id, values)] }))

  const at = parts.findIndex((p) => p.id === part)
  const { heading } = parts[at]!
  const shown = part === 'picture' ? { text: lesson.layers.remember ?? lesson.summary, language: 'en' as const } : partIn(lesson, part, language)
  const missing = part !== 'picture' && language !== 'en' && shown.language === 'en'
  const tag = languages.find((l) => l.id === shown.language)!.tag

  function open(next: PartId) {
    speech.stop()
    setPart(next)
  }
  function goOn() {
    const next = parts[at + 1]
    if (!next) return navigate(`/app/lesson/${id}/quiz`)
    open(next.id)
    top.current?.scrollIntoView({ block: 'start' })
  }

  return (
    <div className="mx-auto max-w-[44rem]">
      <AppLink href={`/app/class/${class_id}`} className={`inline-flex min-h-11 items-center ${textLink}`}>
        Back to class
      </AppLink>
      <h1 className="mt-1 text-2xl [overflow-wrap:anywhere]">{lesson.title}</h1>
      {lesson.summary && <p className="mt-3 prose-width text-ink-muted">{lesson.summary}</p>}

      <fieldset className="mt-5">
        <legend className="sr-only">Lesson language</legend>
        <div className="flex flex-wrap gap-2">
          {languages.map((l) => (
            <button
              key={l.id}
              type="button"
              aria-pressed={l.id === language}
              onClick={() => {
                speech.stop()
                chooseLanguage(l.id)
              }}
              className="min-h-11 rounded-ui px-3 text-sm font-semibold text-link underline decoration-1 underline-offset-4 hover:text-primary aria-pressed:bg-primary-tint aria-pressed:text-primary aria-pressed:no-underline"
            >
              {l.label}
            </button>
          ))}
        </div>
      </fieldset>

      <div ref={top} className={`mt-4 scroll-mt-4 ${card}`}>
        <Tabs label="Parts of the lesson" tabs={[...parts]} value={part} onChange={open}>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl">{heading}</h2>
            <Listen speech={speech} onPlay={() => speech.play(shown.text, shown.language)} />
          </div>
          <p role="status" className="mt-2 text-sm text-ink-muted empty:hidden">
            {speech.note}
          </p>
          {missing && (
            <p className="mt-3 text-sm text-ink-muted">This part is not in {languages.find((l) => l.id === language)!.label} yet, so here it is in English.</p>
          )}

          {part === 'picture' && (
            <>
              <Picture
                words={[...(lesson.layers.picture_keywords ?? []), lesson.layers.picture_prompt ?? ''].join(' ')}
                label={lesson.layers.picture_prompt || `A drawing for ${lesson.title}`}
              />
              <p className="mt-5 font-heading text-lg text-primary [font-variation-settings:'SOFT'_100,'WONK'_0]">{shown.text}</p>
            </>
          )}
          {part !== 'picture' && (
            <div lang={tag} className="mt-4 prose-width space-y-4">
              {shown.text.split(/\n{2,}/).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          )}

          {part === 'plain' && <Verses lesson={lesson} />}
          {part === 'try_it' && <TryIt lesson={lesson} change={change} onSaved={() => update({ tried_at: progress?.tried_at ?? new Date().toISOString() })} />}
          {part === 'live_it' && <LiveIt lesson={lesson} change={change} lived={Boolean(progress?.lived_at)} onLived={() => update({ lived_at: new Date().toISOString() })} />}

          <PrimaryButton type="button" onClick={goOn} className="mt-8 w-full sm:w-auto">
            {parts[at + 1] ? `Next: ${parts[at + 1]!.label}` : 'Take the quiz'}
          </PrimaryButton>
        </Tabs>
      </div>

      <AskBox classId={class_id} lessonId={id} />
    </div>
  )
}

const speeds = [
  { rate: 0.8, label: 'Slow' },
  { rate: 1, label: 'Normal' },
  { rate: 1.25, label: 'Fast' },
]

function Listen({ speech, onPlay }: { speech: ReturnType<typeof useSpeech>; onPlay: () => void }) {
  const { state } = speech
  const speed = speeds.findIndex((s) => s.rate === speech.rate)
  return (
    <div className="flex flex-wrap gap-2">
      <SecondaryButton onClick={state === 'playing' ? speech.pause : state === 'paused' ? speech.resume : onPlay}>
        <ListenIcon size={20} />
        {state === 'playing' ? 'Pause' : state === 'paused' ? 'Continue' : 'Listen'}
      </SecondaryButton>
      {state !== 'idle' && (
        <SecondaryButton onClick={() => speech.setSpeed(speeds[(speed + 1) % speeds.length]!.rate)}>
          <span className="sr-only">Reading speed: </span>
          {speeds[speed]!.label}
        </SecondaryButton>
      )}
    </div>
  )
}

function Verses({ lesson }: { lesson: StudentLesson }) {
  const texts = lesson.layers.verse_texts ?? {}
  if (!lesson.verses.length) return null
  return (
    <div className="mt-6 border-t border-border pt-5">
      <h3 className="text-lg">Read it yourself</h3>
      <ul className="mt-3 space-y-3">
        {lesson.verses.map((ref) => (
          <li key={ref}>
            {texts[ref] ? (
              <details>
                <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-link hover:text-primary">{ref}</summary>
                <p className="prose-width pb-2">
                  “{texts[ref]}” <span className="text-sm text-ink-muted">KJV</span>
                </p>
              </details>
            ) : (
              <span className="font-semibold">{ref}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

type AnswerProps = { lesson: StudentLesson; change: ScreenProps['change'] }

/** Writes one private answer. Nobody but the student can ever read it. */
function usePrivateAnswer({ lesson, change }: AnswerProps, field: 'try_answer' | 'reflection') {
  const saved = lesson.lesson_answers[0]?.[field] ?? ''
  const [text, setText] = useState(saved)
  const [note, setNote] = useState('')
  async function save() {
    change((old) => ({ ...old, lesson_answers: [{ try_answer: null, reflection: null, ...old.lesson_answers[0], [field]: text.trim() }] }))
    const sent = await send('lesson_answers', { lesson_id: lesson.id, [field]: text.trim(), updated_at: new Date().toISOString() }, 'lesson_id,student_id')
    setNote(sent ? 'Saved. Only you can see it.' : 'Kept on this phone. It will save when you have network.')
  }
  const type = (value: string) => {
    setText(value)
    setNote('')
  }
  return { text, type, note, save, changed: text.trim() !== '' && text.trim() !== saved }
}

function TryIt({ onSaved, ...props }: AnswerProps & { onSaved: () => void }) {
  const answer = usePrivateAnswer(props, 'try_answer')
  const { lesson } = props
  async function save() {
    onSaved()
    void saveProgress(lesson, { tried_at: new Date().toISOString() })
    logActivity(lesson.class_id, 'answer')
    await answer.save()
  }
  return (
    <div className="mt-5">
      {lesson.layers.try_prompt && <p className="mb-4 prose-width text-ink-muted">{lesson.layers.try_prompt}</p>}
      <TextArea label="Your answer" hint="Private. Only you can see this." rows={3} maxLength={4000} value={answer.text} onChange={(e) => answer.type(e.target.value)} />
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <SecondaryButton onClick={() => void save()} disabled={!answer.changed} className="disabled:opacity-60">
          Save my answer
        </SecondaryButton>
        <p role="status" className="text-sm text-ink-muted">
          {answer.note}
        </p>
      </div>
    </div>
  )
}

function LiveIt({ lived, onLived, ...props }: AnswerProps & { lived: boolean; onLived: () => void }) {
  const answer = usePrivateAnswer(props, 'reflection')
  const { lesson } = props
  if (!lived)
    return (
      <SecondaryButton
        className="mt-5"
        onClick={() => {
          onLived()
          void saveProgress(lesson, { lived_at: new Date().toISOString() })
          logActivity(lesson.class_id, 'answer')
        }}
      >
        I did this
      </SecondaryButton>
    )
  return (
    <div className="mt-5">
      <p role="status" className="flex items-center gap-2 font-semibold text-sage-text">
        <CheckIcon className="shrink-0" />
        You did this. Well done.
      </p>
      <TextArea
        className="mt-4"
        label={lesson.layers.live_reflection || 'What changed?'}
        hint="Private. Only you can see this."
        rows={2}
        maxLength={4000}
        value={answer.text}
        onChange={(e) => answer.type(e.target.value)}
      />
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <SecondaryButton onClick={() => void answer.save()} disabled={!answer.changed} className="disabled:opacity-60">
          Save
        </SecondaryButton>
        <p role="status" className="text-sm text-ink-muted">
          {answer.note}
        </p>
      </div>
    </div>
  )
}
