import { useEffect, useState } from 'react'
import { SproutIcon } from '../components/Icons'
import { db } from '../lib/supabase'
import { callApi, errorWords } from './api'
import { IconTile } from './cards'
import { AppLink } from './router'
import { card, textLink } from './styles'
import type { Flashcard, LayerKey, Lesson, QuizQuestion, Translation } from './types'
import { Field, FormAlert, LoadError, Loading, PrimaryButton, SecondaryButton, SuccessNote, TextArea, TextButton } from './ui'
import { useLoad } from './useLoad'

type Draft = { lesson: Lesson; quiz: QuizQuestion[]; cards: Flashcard[] }
type Language = 'pidgin' | 'yoruba'
type Busy = null | 'save' | 'publish' | 'unpublish' | Language | LayerKey

const parts: { key: LayerKey; label: string; hint: string }[] = [
  { key: 'plain', label: 'In plain words', hint: 'The main idea, the way you would say it to a friend.' },
  { key: 'example', label: 'Example', hint: 'One everyday picture of the same idea.' },
  { key: 'picture_prompt', label: 'Picture', hint: 'A few words for what to draw, like vine, branch, fruit.' },
  { key: 'try_it', label: 'Try it', hint: 'A question students answer for themselves. Their answers stay private.' },
  { key: 'live_it', label: 'Live it', hint: 'One small step for the week.' },
  { key: 'live_reflection', label: 'Think about it after', hint: 'A short question for when they have done the step.' },
]
const translated = ['plain', 'example', 'try_it', 'live_it'] as const
const languages = [
  { key: 'pidgin', label: 'Pidgin', lang: 'pcm' },
  { key: 'yoruba', label: 'Yoruba', lang: 'yo' },
] as const
const block = `mt-6 ${card}`

export function LessonReview({ lessonId }: { lessonId: string }) {
  const { data, failed, reload } = useLoad<Draft>(`lesson ${lessonId}`, async () => {
    const [lesson, quiz, cards] = await Promise.all([
      db().from('lessons').select('id, class_id, material_id, title, position, status, summary, layers, verses, translations').eq('id', lessonId).single(),
      db().from('quiz_questions').select('id, position, prompt, options, correct_index, explanation').eq('lesson_id', lessonId).order('position'),
      db().from('flashcards').select('id, position, front, back, kind').eq('lesson_id', lessonId).order('position'),
    ])
    if (lesson.error || quiz.error || cards.error) return { data: null, error: true }
    return { data: { lesson: lesson.data as Lesson, quiz: quiz.data as QuizQuestion[], cards: cards.data as Flashcard[] }, error: null }
  })
  if (!data) return failed ? <LoadError what="this lesson" retry={reload} /> : <Loading label="Opening the lesson…" />
  return <Editor start={data} />
}

function Editor({ start }: { start: Draft }) {
  const [saved, setSaved] = useState(start)
  const [draft, setDraft] = useState(start)
  const [busy, setBusy] = useState<Busy>(null)
  const [byHand, setByHand] = useState<Language | null>(null)
  const [message, setMessage] = useState<{ good: boolean; text: string } | null>(null)

  const { lesson, quiz, cards } = draft
  const dirty = draft !== saved
  const published = saved.lesson.status === 'published'
  const hasTranslations = languages.some(({ key }) => lesson.translations[key])
  const englishChanged = hasTranslations && translated.some((k) => lesson.layers[k] !== saved.lesson.layers[k])

  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  function change(update: (d: Draft) => Draft) {
    setMessage(null)
    setDraft(update)
  }
  const edit = (part: Partial<Lesson>) => change((d) => ({ ...d, lesson: { ...d.lesson, ...part } }))
  const editLayer = (key: LayerKey, value: string) =>
    change((d) => ({ ...d, lesson: { ...d.lesson, layers: { ...d.lesson.layers, [key]: value } } }))
  const editTranslation = (language: Language, key: keyof Translation, value: string) =>
    edit({ translations: { ...lesson.translations, [language]: { ...lesson.translations[language], [key]: value } } })
  const editQuiz = (id: string, part: Partial<QuizQuestion>) =>
    change((d) => ({ ...d, quiz: d.quiz.map((q) => (q.id === id ? { ...q, ...part } : q)) }))
  const editCard = (id: string, part: Partial<Flashcard>) =>
    change((d) => ({ ...d, cards: d.cards.map((c) => (c.id === id ? { ...c, ...part } : c)) }))

  function missing(): string {
    if (!lesson.title.trim()) return 'Give the lesson a title first.'
    const empty = parts.find((p) => !lesson.layers[p.key]?.trim())
    if (empty) return `“${empty.label}” is empty. Write something there first.`
    if (quiz.some((q) => !q.prompt.trim() || q.options.some((o) => !o.trim()))) return 'A quiz question or answer is empty. Fill it in first.'
    if (cards.some((c) => !c.front.trim() || !c.back.trim())) return 'A memory card is empty. Fill it in first.'
    return ''
  }

  /** Saves everything that changed. True when it worked. */
  async function save(status = saved.lesson.status): Promise<boolean> {
    const problem = missing()
    if (problem) {
      setMessage({ good: false, text: problem })
      return false
    }
    const { id, summary, layers, translations } = lesson
    const title = lesson.title.trim()
    const verses = lesson.verses.map((v) => v.trim()).filter(Boolean)
    const quizChanged = quiz.filter((q) => !saved.quiz.includes(q)).map((q) => ({ ...q, lesson_id: id }))
    const cardsChanged = cards.filter((c) => !saved.cards.includes(c)).map((c) => ({ ...c, lesson_id: id }))
    // Questions and cards go first, so a lesson is never published with half its changes.
    const steps = [
      () => (quizChanged.length ? db().from('quiz_questions').upsert(quizChanged) : null),
      () => (cardsChanged.length ? db().from('flashcards').upsert(cardsChanged) : null),
      () => db().from('lessons').update({ title, summary, layers, translations, verses, status }).eq('id', id),
    ]
    for (const step of steps) {
      const reply = await step()
      if (reply?.error) {
        setMessage({ good: false, text: 'We could not save your changes. Check your connection and try again. They are still on this page.' })
        return false
      }
    }
    const next = { ...draft, lesson: { ...lesson, title, verses, status } }
    setDraft(next)
    setSaved(next)
    return true
  }

  async function run(kind: 'save' | 'publish' | 'unpublish') {
    if (busy) return
    setBusy(kind)
    setMessage(null)
    const ok = await save(kind === 'publish' ? 'published' : kind === 'unpublish' ? 'draft' : undefined)
    const words = {
      save: 'Saved.',
      publish: 'Published. Your students can open this lesson now.',
      unpublish: 'This is a draft again. Students cannot see it.',
    }
    if (ok) setMessage({ good: true, text: words[kind] })
    setBusy(null)
  }

  async function rewrite(key: LayerKey) {
    if (busy) return
    setBusy(key)
    setMessage(null)
    try {
      const { text } = await callApi<{ text: string }>('generate-lesson', { action: 'layer', lesson_id: lesson.id, layer: key })
      editLayer(key, text)
      setMessage({ good: true, text: 'Here is a new version. Read it, then save.' })
    } catch (error) {
      setMessage({ good: false, text: errorWords(error) })
    }
    setBusy(null)
  }

  function translateByHand(language: Language) {
    edit({ translations: { ...lesson.translations, [language]: lesson.translations[language] ?? {} } })
    setByHand(language)
  }

  async function translate(language: Language) {
    if (busy) return
    setBusy(language)
    setMessage(null)
    // The server translates the saved lesson, so the leader's corrections are saved first.
    if (!dirty || (await save())) {
      try {
        const { translation } = await callApi<{ translation: Translation }>('generate-lesson', { action: 'translate', lesson_id: lesson.id, language })
        edit({ translations: { ...lesson.translations, [language]: translation } })
        setMessage({ good: true, text: 'The translation is ready. Ask someone who speaks it well to read it, then save.' })
      } catch {
        // Not a failure for the leader: the boxes open, ready to type in.
        translateByHand(language)
      }
    }
    setBusy(null)
  }

    return (
    <div className="cream-screen mx-auto max-w-[46rem]">
      <AppLink
        href={`/app/class/${lesson.class_id}/lessons`}
        onClick={(e) => {
          if (dirty && !window.confirm('You have changes that are not saved. Leave without saving?')) e.preventDefault()
        }}
        className={`inline-flex min-h-11 items-center ${textLink}`}
      >
        Back to lessons
      </AppLink>
      <h1 className="mt-1 text-2xl [overflow-wrap:anywhere]">{saved.lesson.title}</h1>

      <div className="mt-5 flex items-center gap-4 rounded-control border border-sage bg-surface p-4">
        <IconTile Icon={SproutIcon} tone="sage" small />
        <p className="font-semibold">You are the final word. Check this before you publish.</p>
      </div>

      <section aria-labelledby="about" className={block}>
        <h2 id="about" className="text-xl">
          About this lesson
        </h2>
        <div className="mt-5 space-y-5">
          <Field label="Title" maxLength={160} value={lesson.title} onChange={(e) => edit({ title: e.target.value })} />
          <TextArea label="Summary" maxLength={1000} rows={2} value={lesson.summary} onChange={(e) => edit({ summary: e.target.value })} />
          <Field
            label="Bible verses"
            hint="Only the verses in your teaching. Put a semicolon between them."
            value={lesson.verses.join(';')}
            onChange={(e) => edit({ verses: e.target.value ? e.target.value.split(';') : [] })}
          />
        </div>
      </section>

      <section aria-labelledby="layers" className="mt-6">
        <h2 id="layers" className="text-xl">
          The lesson
        </h2>
        <p className="mt-1 text-ink-muted">You are the final word. Check this before you publish.</p>
        <div className="mt-4 space-y-3">
          {parts.map((p) => (
            <div key={p.key} className="rounded-card border border-border bg-surface p-4">
              <TextArea
                label={p.label}
                hint={p.hint}
                maxLength={2000}
                disabled={busy === p.key}
                value={lesson.layers[p.key] ?? ''}
                onChange={(e) => editLayer(p.key, e.target.value)}
              />
              {lesson.material_id && (
                <TextButton onClick={() => rewrite(p.key)} disabled={busy !== null} className="mt-1 text-sm">
                  {busy === p.key ? 'Writing' : 'Regenerate this layer'}
                  <span className="sr-only">: {p.label}</span>
                </TextButton>
              )}
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="quiz" className={block}>
        <h2 id="quiz" className="text-xl">
          Quiz
        </h2>
        <p className="mt-2 text-ink-muted">The dot marks the right answer.</p>
        <div className="mt-5 space-y-9">
          {quiz.map((q, n) => (
            <fieldset key={q.id} className="min-w-0">
              <legend className="font-semibold">Question {n + 1}</legend>
              <TextArea label={`Question ${n + 1}`} hideLabel maxLength={500} rows={2} value={q.prompt} onChange={(e) => editQuiz(q.id, { prompt: e.target.value })} />
              <div className="mt-3 space-y-2.5">
                {q.options.map((option, i) => (
                  <div key={i} className="flex items-center gap-1">
                    <label className="grid size-11 shrink-0 cursor-pointer place-items-center">
                      <input
                        type="radio"
                        name={`right-${q.id}`}
                        checked={q.correct_index === i}
                        onChange={() => editQuiz(q.id, { correct_index: i })}
                        className="size-5 accent-sage"
                        aria-label={`Answer ${i + 1} is right`}
                      />
                    </label>
                    <input
                      aria-label={`Answer ${i + 1}`}
                      maxLength={200}
                      value={option}
                      onChange={(e) => editQuiz(q.id, { options: q.options.map((o, at) => (at === i ? e.target.value : o)) })}
                      className={`min-h-11 w-full min-w-0 rounded-control border bg-surface px-3 py-2 ${q.correct_index === i ? 'border-sage' : 'border-ink-muted/70'}`}
                    />
                  </div>
                ))}
              </div>
              <TextArea
                className="mt-4"
                label="Kind explanation"
                maxLength={600}
                rows={2}
                value={q.explanation}
                onChange={(e) => editQuiz(q.id, { explanation: e.target.value })}
              />
            </fieldset>
          ))}
        </div>
      </section>

      <section aria-labelledby="memory" className={block}>
        <h2 id="memory" className="text-xl">
          Memory cards
        </h2>
        <div className="mt-5 space-y-8">
          {cards.map((c, n) => (
            <fieldset key={c.id} className="min-w-0">
              <legend className="mb-2 font-semibold text-primary">
                Card {n + 1}, {c.kind === 'verse' ? 'verse' : 'idea'}
              </legend>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextArea label="Front" maxLength={300} rows={2} value={c.front} onChange={(e) => editCard(c.id, { front: e.target.value })} />
                <TextArea label="Back" maxLength={600} rows={2} value={c.back} onChange={(e) => editCard(c.id, { back: e.target.value })} />
              </div>
            </fieldset>
          ))}
        </div>
      </section>

      <section aria-labelledby="languages" className={block}>
        <h2 id="languages" className="text-xl">
          Pidgin and Yoruba
        </h2>
        <p className="mt-2 text-ink-muted">
          {hasTranslations
            ? 'Please let someone who speaks them well check these before your students see them.'
            : 'Finish the English first. Then Abide can translate it for you to check. Until then, students read it in English.'}
        </p>
        {englishChanged && <p className="mt-3 font-semibold">You changed the English. Change it here too, or translate again.</p>}
        {languages.map(({ key, label, lang }) => {
          const translation = lesson.translations[key]
          if (!translation)
            return (
              <div key={key} className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1">
                <SecondaryButton onClick={() => translate(key)} disabled={busy !== null}>
                  {busy === key ? 'Translating…' : `Add ${label}`}
                </SecondaryButton>
                <TextButton onClick={() => translateByHand(key)} disabled={busy !== null}>
                  Translate by hand<span className="sr-only">: {label}</span>
                </TextButton>
              </div>
            )
          return (
            <details key={key} open={byHand === key} className="mt-4 border-t border-border pt-2">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between font-semibold text-primary hover:underline [&::-webkit-details-marker]:hidden">
                {label}
                <span className="text-sm font-medium text-sage-text">Read and edit</span>
              </summary>
              <div className="mt-3 space-y-5 pb-3">
                {byHand === key && <p className="font-semibold">Translate by hand. Parts you leave empty are shown in English.</p>}
                {translated.map((k) => (
                  <TextArea
                    key={k}
                    lang={lang}
                    label={parts.find((p) => p.key === k)!.label}
                    maxLength={2400}
                    value={translation[k] ?? ''}
                    onChange={(e) => editTranslation(key, k, e.target.value)}
                  />
                ))}
                <TextButton onClick={() => translate(key)} disabled={busy !== null}>
                  {busy === key ? 'Translating…' : 'Translate again'}
                </TextButton>
              </div>
            </details>
          )
        })}
      </section>

      {/* Always within reach, because the lesson above is long. */}
      <div className="sticky bottom-0 mt-6 border-t border-border bg-surface py-4">
        <div role="status">
          {message && <div className="mb-3">{message.good ? <SuccessNote>{message.text}</SuccessNote> : <FormAlert>{message.text}</FormAlert>}</div>}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {published ? (
            <>
              <PrimaryButton type="button" onClick={() => run('save')} busy={busy === 'save'} busyLabel="Saving…" disabled={!dirty || busy !== null}>
                {dirty ? 'Save changes' : 'All saved'}
              </PrimaryButton>
              <SecondaryButton onClick={() => run('unpublish')} disabled={busy !== null} className="min-h-12">
                Back to draft
              </SecondaryButton>
            </>
          ) : (
            <>
              <PrimaryButton type="button" onClick={() => run('publish')} busy={busy === 'publish'} busyLabel="Publishing…" disabled={busy !== null}>
                Publish
              </PrimaryButton>
              <SecondaryButton onClick={() => run('save')} disabled={!dirty || busy !== null} className="min-h-12">
                {busy === 'save' ? 'Saving…' : 'Save draft'}
              </SecondaryButton>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
