import { useState } from 'react'
import { ChatIcon, PlayIcon, VideoIcon } from '../../components/Icons'
import { db } from '../../lib/supabase'
import { Chip, Empty } from '../cards'
import { playerFor } from '../links'
import { AppLink } from '../router'
import { sessionColumns, type Session } from '../sessions'
import { Focused } from '../Shell'
import { card, primary, secondary } from '../styles'
import { LoadError, Loading } from '../ui'
import { useLoad } from '../useLoad'
import { AskSheet } from './AskSheet'

export function SessionView({ sessionId, canAsk }: { sessionId: string; canAsk: boolean }) {
  const { data, failed, loading, reload } = useLoad<Session>(
    `session:${sessionId}`,
    () =>
      db()
        .from('sessions')
        .select(sessionColumns)
        .eq('id', sessionId)
        .maybeSingle()
        .then(({ data, error }) => ({ data: data as Session | null, error })),
    { keep: true },
  )
  const [asking, setAsking] = useState(false)
  const hasNotes = Boolean(data?.notes_text.trim())

  return (
    <Focused back="/app" backLabel="Back to Home" pill={data ? (data.kind === 'live' ? 'Live' : 'Recording') : undefined}>
      {!data ? (
        loading ? (
          <Loading label="Opening the session" />
        ) : failed ? (
          <LoadError what="this session" retry={reload} />
        ) : (
          <Empty
            Icon={VideoIcon}
            title="This session is not showing now"
            action={
              <AppLink href="/app" className={secondary}>
                Back to Home
              </AppLink>
            }
          >
            Your leader may have closed it.
          </Empty>
        )
      ) : (
        <div className="stagger space-y-5">
          <Video session={data} />
          <div>
            <Chip tone={data.kind === 'live' ? 'sage' : 'navy'}>{data.kind === 'live' ? 'Live now' : 'This week’s class'}</Chip>
            <h1 className="mt-2 text-2xl [overflow-wrap:anywhere]">{data.title}</h1>
          </div>
          <div className={card}>
            <p className="text-ink-muted">{hasNotes ? 'Ask while you watch. Answers come from the notes for this class.' : 'Your leader has not shared notes for this session yet.'}</p>
            {hasNotes && canAsk && (
              <button type="button" onClick={() => setAsking(true)} className={`${primary} mt-4`}>
                <ChatIcon size={18} />
                Ask
              </button>
            )}
          </div>
          <AskSheet open={asking} onClose={() => setAsking(false)} classId={data.class_id} sessionId={data.id} />
        </div>
      )}
    </Focused>
  )
}

/** Nothing from the video site loads until it is tapped, to save data. */
function Video({ session }: { session: Session }) {
  const [playing, setPlaying] = useState(false)
  const { video_url, title } = session
  const player = video_url ? playerFor(video_url) : null
  const frame = 'aspect-video w-full rounded-card border border-border bg-surface-sunk'

  if (!video_url)
    return (
      <div className={`grid place-items-center text-center text-ink-muted ${frame}`}>
        <p className="flex flex-col items-center gap-2 font-semibold">
          <VideoIcon size={32} />
          Video link coming
        </p>
      </div>
    )
  if (player && playing)
    return (
      <iframe
        src={player}
        title={title}
        loading="lazy"
        sandbox="allow-scripts allow-same-origin allow-presentation"
        allow="fullscreen; encrypted-media; picture-in-picture"
        referrerPolicy="strict-origin-when-cross-origin"
        className={frame}
      />
    )
  return (
    <div className={`flex flex-col items-center justify-center gap-3 p-4 text-center ${frame}`}>
      {player ? (
        <button type="button" onClick={() => setPlaying(true)} className={primary}>
          <PlayIcon size={18} />
          Watch the class
        </button>
      ) : null}
      <a href={video_url} target="_blank" rel="noopener noreferrer" className={player ? 'inline-flex min-h-11 items-center text-sm font-semibold text-link underline' : primary}>
        {player ? 'Open in the app instead' : 'Join on Zoom'}
        <span className="sr-only"> (opens a new tab)</span>
      </a>
    </div>
  )
}
