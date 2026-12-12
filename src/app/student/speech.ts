import { useEffect, useRef, useState } from 'react'
import type { Language } from '../language'
import { getSaved, setSaved } from '../saved'

const speech = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null

function voiceFor(language: Language) {
  const voices = speech?.getVoices() ?? []
  const tag = (v: SpeechSynthesisVoice) => v.lang.replace('_', '-')
  if (language === 'yo') return voices.find((v) => tag(v).startsWith('yo'))
  // Pidgin is read with an English voice. Nigerian English first, when the phone has it.
  return voices.find((v) => tag(v) === 'en-NG') ?? voices.find((v) => tag(v).startsWith('en'))
}

/**
 * Reads text aloud with the phone's own voice, one sentence at a time. Long
 * texts stop early on some phones, and pausing does not work on others, so a
 * pause stops here and Continue starts the same sentence again.
 */
export function useSpeech() {
  const [state, setState] = useState<'idle' | 'playing' | 'paused'>('idle')
  const [note, setNote] = useState('')
  const [rate, setRate] = useState(() => getSaved<number>('speed') ?? 1)
  const run = useRef({ turn: 0, at: 0, rate, parts: [] as string[], voice: undefined as SpeechSynthesisVoice | undefined })

  useEffect(() => {
    speech?.getVoices() // Some phones load voices only after the first request.
    const current = run.current
    return () => {
      current.turn++
      speech?.cancel()
    }
  }, [])

  function speakFrom(at: number) {
    const r = run.current
    const turn = ++r.turn
    r.at = at
    speech?.cancel()
    const words = r.parts[at]
    if (!words || !speech || !r.voice) return setState('idle')
    const line = new SpeechSynthesisUtterance(words)
    line.voice = r.voice
    line.lang = r.voice.lang
    line.rate = r.rate
    line.onend = () => run.current.turn === turn && speakFrom(at + 1)
    line.onerror = () => run.current.turn === turn && setState('idle')
    setState('playing')
    speech.speak(line)
  }

  return {
    state,
    note,
    rate,
    play(text: string, language: Language) {
      const voice = voiceFor(language)
      if (!voice) {
        setNote(language === 'yo' ? 'This phone has no Yoruba voice yet, but you can still read it.' : 'This phone has no voice for reading aloud.')
        return
      }
      setNote('')
      run.current.voice = voice
      run.current.parts = text.match(/[^.!?\n]+[.!?]*["”’]*\s*/g)?.map((s) => s.trim()).filter(Boolean) ?? []
      speakFrom(0)
    },
    pause() {
      run.current.turn++
      speech?.cancel()
      setState('paused')
    },
    resume: () => speakFrom(run.current.at),
    stop() {
      run.current.turn++
      speech?.cancel()
      setState('idle')
      setNote('')
    },
    setSpeed(next: number) {
      run.current.rate = next
      setSaved('speed', next)
      setRate(next)
      if (state === 'playing') speakFrom(run.current.at)
    },
  }
}
