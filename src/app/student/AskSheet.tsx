import { db } from '../../lib/supabase'
import { formatDate } from '../format'
import { AppLink } from '../router'
import { Sheet } from '../Sheet'
import { label, textLink } from '../styles'
import { Loading } from '../ui'
import { useLoad } from '../useLoad'
import { AskBox, SendOn } from './AskBox'
import { loadClass, type Asked } from './data'
import { isSample } from './sample-id'

type Props = { open: boolean; onClose: () => void; classId: string; lessonId?: string; sessionId?: string; title?: string }

/** Ask stays out of sight until it is tapped. */
export function AskSheet({ open, onClose, ...about }: Props) {
  return (
    <Sheet open={open} onClose={onClose} title="Ask a question">
      <AskContent {...about} />
    </Sheet>
  )
}

function AskContent({ classId, lessonId, sessionId, title }: Omit<Props, 'open' | 'onClose'>) {
  const { data: cls, failed } = useLoad(`class:${classId}`, () => loadClass(classId), { keep: true })
  const asked = cls?.asked ?? []
  // Session questions are fetched on their own, so lessons never depend on the sessions update.
  const before = useLoad<Asked[]>(`asked:${sessionId ?? ''}`, () =>
    sessionId
      ? db()
          .from('question_log')
          .select('id, question, answer, refused, sent_at, reply, created_at, cited_lesson_ids')
          .eq('session_id', sessionId)
          .order('created_at', { ascending: false })
          .limit(1)
          .then(({ data, error }) => ({ data: data as Asked[] | null, error }))
      : Promise.resolve({ data: [], error: null }),
  )
  const earlier = sessionId
    ? before.data?.find((q) => !q.refused)
    : lessonId
      ? asked.find((q) => !q.refused && q.cited_lesson_ids.includes(lessonId))
      : undefined
  // In the sample, suggest the questions that have saved answers.
  const samples = useLoad<string[]>(`chips:${classId} ${lessonId}`, async () =>
    isSample(classId) ? { data: (await import('./sample')).sampleChips(lessonId), error: null } : { data: [], error: null },
  )
  const chips = samples.data?.length
    ? samples.data
    : sessionId
    ? ['What was the main point?', 'How can I live this out this week?']
    : title
      ? [`What is the main idea of ${title}?`, 'How can I live this out this week?']
      : ['What did we learn in the last lesson?', 'How can I live it out this week?']

  return (
    <div className="space-y-5">
      {earlier && (
        <div className="rounded-control border border-border p-4">
          <p className={label}>You asked this earlier</p>
          <p className="mt-2 font-semibold">{earlier.question}</p>
          <p className="mt-1 text-ink-muted">{earlier.answer}</p>
        </div>
      )}
      <AskBox classId={classId} lessonId={lessonId} sessionId={sessionId} chips={chips} />
      {!cls && !failed && <Loading label="Loading your questions" />}
      {asked.length > 0 && <Mine asked={asked} lessons={cls!.lessons} />}
    </div>
  )
}

/** Everything they have asked, with any reply from the leader. */
function Mine({ asked, lessons }: { asked: Asked[]; lessons: { id: string; title: string }[] }) {
  const replies = asked.filter((q) => q.reply).length
  return (
    <details open={replies > 0} className="border-t border-border pt-2">
      <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-primary">Your questions ({asked.length})</summary>
      <ul className="divide-y divide-border">
        {asked.map((q) => {
          const source = lessons.find((l) => q.cited_lesson_ids.includes(l.id))
          return (
            <li key={q.id} className="py-4">
              <p className="font-semibold [overflow-wrap:anywhere]">{q.question}</p>
              <p className="text-xs text-ink-muted">{formatDate(q.created_at)}</p>
              {q.reply ? (
                <div className="mt-2 rounded-control bg-sage/12 px-4 py-3">
                  <p className="text-xs font-semibold text-sage-text">Your facilitator replied</p>
                  <p className="mt-1 whitespace-pre-line [overflow-wrap:anywhere]">{q.reply}</p>
                </div>
              ) : (
                <p className="mt-1 text-ink-muted">{q.answer}</p>
              )}
              {source && (
                <AppLink href={`/app/lesson/${source.id}`} className={`inline-flex min-h-11 items-center text-sm ${textLink}`}>
                  Read {source.title}
                </AppLink>
              )}
              {!q.reply && q.sent_at && <p className="mt-1 text-sm text-ink-muted">Sent to your facilitator. Their reply will show here.</p>}
              {q.refused && !q.sent_at && !q.reply && <SendOn id={q.id} />}
            </li>
          )
        })}
      </ul>
    </details>
  )
}
