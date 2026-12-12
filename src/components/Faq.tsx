import type { ReactNode } from 'react'
import { Church } from './Church'
import { ChevronIcon } from './Icons'
import { container } from './layout'

const faqs: { q: string; a: ReactNode }[] = [
  {
    q: 'Does Abide replace my discipleship class?',
    a: 'No. Abide is a companion to your class, not a replacement for it. Your class, your leader and the fellowship you share stay at the centre. Abide helps you carry the lesson through the week.',
  },
  {
    q: 'Will it work on my phone?',
    a: 'Abide is made to work on any Android phone, including older and lower cost models.',
  },
  {
    q: 'How much data does it use?',
    a: 'As little as we can manage. Lessons are mostly text, and you choose when to play the audio.',
  },
  {
    q: 'I would rather listen than read. Is that possible?',
    a: 'Yes. Every lesson can be read aloud, so you can listen on the way to work, while you cook, or with your eyes closed.',
  },
  {
    q: 'How do I join my class?',
    a: (
      <>
        Ask your class leader at <Church />. They will share how to join your class in Abide.
      </>
    ),
  },
]

export function Faq() {
  return (
    <section aria-labelledby="faq-title" className="section-pad">
      <div className={`${container} grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20`}>
        <h2 id="faq-title" className="text-3xl">
          Questions people ask
        </h2>
        <div className="border-t border-border">
          {faqs.map(({ q, a }) => (
            <details key={q} className="group border-b border-border">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold text-ink decoration-teal decoration-2 underline-offset-4 hover:underline [&::-webkit-details-marker]:hidden">
                {q}
                <ChevronIcon className="chevron shrink-0 text-teal" />
              </summary>
              <p className="pb-6 prose-width text-ink-muted">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
