import { useEffect, useRef, useState } from 'react'
import { ArrowIcon, ChatIcon, CheckIcon, GlobeIcon, LeafIcon, ListenIcon, NotesIcon, PenIcon } from '../../components/Icons'
import { IconTile } from '../cards'
import { languages, useLanguage } from '../language'
import { navigate } from '../navigation'
import { AppLink } from '../router'
import { getSaved, logActivity, send, setSaved } from '../saved'
import { useActiveSession } from '../sessions'
import { Focused } from '../Shell'
import { card, label } from '../styles'
import type { Profile } from '../types'
import { LoadError, Loading, PrimaryButton, SecondaryButton, TextArea } from '../ui'
import { useLoad } from '../useLoad'
import { AskSheet } from './AskSheet'
import { loadLesson, partIn, saveProgress, withProgress, type Progress, type StudentLesson } from './data'
import { savedLayer } from './lessons'
import { OfflineNote } from './OfflineNote'
import { Picture } from './Picture'
import { useSpeech } from './speech'

const parts = [
  { id: 'plain', label: 'In plain words', Icon: NotesIcon, tone: 'navy' },
  { id: 'example', label: 'A Nigerian example', Icon: GlobeIcon, tone: 'gold' },
  { id: 'picture', label: 'See it', Icon: LeafIcon, tone: 'sage' },
  { id: 'try_it', label: 'Try it', Icon: PenIcon, tone: 'navy' },
  { id: 'live_it', label: 'Live it', Icon: CheckIcon, tone: 'sage' },
] as const

export function LessonView({ lessonId, profile }: { lessonId: string; profile: Profile }) {
  const { data: lesson, failed, reload, setData } = useLoad(`lesson:${lessonId}`, () => loadLesson(lessonId), { keep: true })
  if (!lesson)
    return (
      <Focused back="/app" backLabel="Back to Home">
        {failed ? <LoadError what="this lesson" retry={reload} /> : <Loading label="Opening your lesson" />}
      </Focused>
    )
  return <LessonScreen lesson={lesson} offline={failed} profile={profile} change={setData} />
}

type ScreenProps = { lesson: StudentLesson; offline: boolean; profile: Profile; change: (f: (old: StudentLesson) => StudentLesson) => void }

function LessonScreen({ lesson, offline, profile, change }: ScreenProps) {
  const { id, class_id } = lesson
  const progress = lesson.lesson_progress[0]
  // Carries on where they stopped. A finished lesson starts from the top again.
  const [at, setAt] = useState(() => (progress?.completed_at ? 0 : Math.min(savedLayer(id) ?? 0, parts.length - 1)))
  const [language, chooseLanguage] = useLanguage(profile.id, profile.language)
  const [asking, setAsking] = useState(false)
  const speech = useSpeech()
  const top = useRef<HTMLDivElement>(null)
  const session = useActiveSession(class_id, id)

  // Opening the lesson is what tells the leader this person was here.
  useEffect(() => {
    void saveProgress({ id, class_id }, {})
    logActivity(class_id, 'open')
  }, [id, class_id])

  useEffect(() => {
    if (getSaved<number>(`layer:${id}`) !== at) setSaved(`layer:${id}`, at)
  }, [id, at])

  const update = (values: Partial<Progress>) => change((old) => ({ ...old, lesson_progress: [withProgress(old.lesson_progress[0], id, values)] }))

  const part = parts[at]!
  const shown = part.id === 'picture' ? { text: lesson.layers.remember ?? lesson.summary, language: 'en' as const } : partIn(lesson, part.id, language)
  const missing = part.id !== 'picture' && language !== 'en' && shown.language === 'en'
  const tag = languages.find((l) => l.id === shown.language)!.tag

  function open(next: number) {
    speech.stop()
    setAt(next)
    top.current?.scrollIntoView({ block: 'nearest' })
  }
  const goOn = () => (at === parts.length - 1 ? navigate(`/app/lesson/${id}/quiz`) : open(at + 1))

  return (
    <Focused back="/app/class" backLabel="Back to class" pill={`${at + 1} of ${parts.length} layers`}>
      <div className="stagger space-y-7">
        {offline && <OfflineNote />}
        <div ref={top} className="scroll-mt-20 space-y-2">
          <p className={label}>Lesson</p>
          <h1 className="font-heading text-3xl leading-tight [overflow-wrap:anywhere] sm:text-4xl">{lesson.title}</h1>
          {lesson.summary && <p className="prose-width text-ink-muted">{lesson.summary}</p>}
        </div>

        {session && (
          <AppLink href={`/app/session/${session.id}`} className="flex min-h-12 items-center justify-between gap-3 rounded-control border border-primary bg-primary-tint/50 px-4 font-semibold text-primary no-underline">
            Watch the class
            <ArrowIcon size={18} />
          </AppLink>
        )}

        <fieldset>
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
                className="min-h-11 rounded-full border border-border-strong px-4 text-sm font-semibold text-ink-muted hover:border-primary aria-pressed:border-primary aria-pressed:bg-primary-tint aria-pressed:text-primary"
              >
                {l.label}
              </button>
            ))}
          </div>
        </fieldset>

        <div>
          <ol className="flex gap-1.5" aria-label="Layers of this lesson">
            {parts.map((p, i) => (
              <li key={p.id} className="flex-1">
                <button type="button" onClick={() => open(i)} aria-current={i === at ? 'step' : undefined} className="flex min-h-11 w-full items-center">
                  <span className={`h-1.5 w-full rounded-full transition-colors ${i <= at ? 'bg-primary' : 'bg-surface-sunk'}`} />
                  <span className="sr-only">
                    Layer {i + 1}: {p.label}
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <p className="mt-2 text-xs font-semibold tracking-[0.08em] text-ink-muted uppercase">
            Layer {at + 1} of {parts.length}
          </p>
        </div>

        <section key={part.id} aria-labelledby="layer" className={`demo-panel is-entering ${card} p-6 sm:p-8`}>
          <div className="flex flex-wrap items-center gap-3">
            <IconTile Icon={part.Icon} tone={part.tone} />
            <h2 id="layer" className="min-w-0 flex-1 font-heading text-xl">
              {part.label}
            </h2>
            <Listen speech={speech} onPlay={() => speech.play(shown.text, shown.language)} />
          </div>
          <p role="status" className="mt-2 text-sm text-ink-muted empty:hidden">
            {speech.note}
          </p>
          {missing && <p className="mt-3 text-sm text-ink-muted">This part is not in {languages.find((l) => l.id === language)!.label} yet, so here it is in English.</p>}

          {part.id === 'picture' ? (
            <>
              <Picture words={[...(lesson.layers.picture_keywords ?? []), lesson.layers.picture_prompt ?? ''].join(' ')} label={lesson.layers.picture_prompt || `A drawing for ${lesson.title}`} />
              <p className="mt-5 font-heading text-lg text-primary">{shown.text}</p>
            </>
          ) : (
            <div lang={tag} className="mt-5 prose-width space-y-4 text-[1.0625rem] leading-relaxed">
              {shown.text.split(/\n{2,}/).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          )}

          {part.id === 'plain' && <Verses lesson={lesson} />}
          {part.id === 'try_it' && <TryIt lesson={lesson} change={change} onSaved={() => update({ tried_at: progress?.tried_at ?? new Date().toISOString() })} />}
          {part.id === 'live_it' && <LiveIt lesson={lesson} change={change} lived={Boolean(progress?.lived_at)} onLived={() => update({ lived_at: new Date().toISOString() })} />}
        </section>

        <PrimaryButton type="button" onClick={goOn} className="w-full" arrow>
          {at === parts.length - 1 ? 'Take the quiz' : 'Next'}
        </PrimaryButton>
      </div>

      <button
        type="button"
        onClick={() => setAsking(true)}
        className="fixed right-4 bottom-4 z-10 inline-flex min-h-12 items-center gap-2 rounded-full border border-primary bg-surface px-5 font-semibold text-primary shadow-lift"
      >
        <ChatIcon size={20} />
        Ask
      </button>
      <AskSheet open={asking} onClose={() => setAsking(false)} classId={class_id} lessonId={id} title={lesson.title} />
    </Focused>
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
    <div className="mt-7 border-t border-border pt-5">
      <h3 className={label}>Read it yourself</h3>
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
    <div className="mt-6">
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
        className="mt-6"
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
    <div className="mt-6">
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