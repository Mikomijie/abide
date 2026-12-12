import type { ReactNode } from 'react'
import { Church } from './Church'
import { ChevronIcon } from './Icons'
import { container } from './layout'

const faqs: { q: string; a: ReactNode }[] = [
  {
    q: 'Is it safe to trust the answers?',
    a: 'Answers come only from lessons your leader checked and published, and they name the lesson. Any tool can make a mistake, so your leader has the final word.',
  },
  {
    q: 'Does it replace our pastor or my class leader?',
    a: (
      <>
        No. Care, doctrine and judging growth stay with the pastors and leaders of <Church />.
      </>
    ),
  },
  {
    q: 'Does it work on weak data?',
    a: 'Yes. Lessons are mostly text, and one you have opened before opens again without network.',
  },
  {
    q: 'Which languages can I use?',
    a: 'English, Pidgin and Yoruba. If a part is not ready in your language, you will see it in English. Reading aloud in Yoruba depends on your phone’s voices.',
  },
  {
    q: 'Who sees my answers?',
    a: 'What you write in Try it and Live it is private, even from your leader. Your leader sees the lessons you finish, your quiz score, when you were last here, and any question you send. If a question suggests you may be in danger, your leader is told, so someone can check on you.',
  },
]

export function Faq() {
  return (
    <section aria-labelledby="faq-title" className="border-t border-border bg-surface py-14 lg:py-22">
      <div className={`${container} grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20`}>
        <h2 id="faq-title" className="text-3xl">
          Questions people ask
        </h2>
        <div className="border-t border-border">
          {faqs.map(({ q, a }) => (
            <details key={q} className="group border-b border-border">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold text-ink decoration-sage decoration-2 underline-offset-4 hover:underline [&::-webkit-details-marker]:hidden">
                {q}
                <ChevronIcon className="chevron shrink-0 text-sage" />
              </summary>
              <p className="pb-6 prose-width text-ink-muted">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
