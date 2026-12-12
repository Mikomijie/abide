import type { ReactNode } from 'react'
import { Church } from './Church'
import { ChevronIcon } from './Icons'
import { container } from './layout'

const faqs: { q: string; a: ReactNode }[] = [
  { q: 'Is it safe to trust the answers?', a: 'Answers come only from lessons your leader checked, and name the lesson. Your leader has the final word.' },
  {
    q: 'Does it replace our pastor?',
    a: (
      <>
        No. Care and doctrine stay with the leaders of <Church />.
      </>
    ),
  },
  { q: 'Does it work on weak data?', a: 'Yes. A lesson you have opened opens again without network.' },
  { q: 'Which languages can I use?', a: 'English, Pidgin and Yoruba. Parts not yet translated show in English.' },
  { q: 'Who sees my answers?', a: 'Try it and Live it stay private. Your leader sees progress and questions you send, and is told if you may be in danger.' },
]

export function Faq() {
  return (
    <section aria-labelledby="faq-title" className="border-t border-border bg-surface py-10 lg:py-16">
      <div className={`${container} grid gap-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20`}>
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
