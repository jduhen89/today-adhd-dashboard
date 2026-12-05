import { useEffect, useRef, useState } from 'react'
import TimerDisc from '../components/TimerDisc.jsx'
import { useDashboard, useNow } from '../state/useDashboard.js'
import { focusElapsed, focusRemaining } from '../state/store.js'
import { clock, mmss } from '../lib/dates.js'

/** Live numbers for the running block, plus which heads-up (if any) applies. */
function useFocusClock() {
  const { state } = useDashboard()
  const now = useNow(1000)
  const f = state.focus
  const elapsed = focusElapsed(f, now.getTime())
  const isFlow = f.kind === 'flow'
  const remaining = isFlow ? 0 : focusRemaining(f, now.getTime())
  const fraction = isFlow || !f.plannedSec ? 1 : remaining / f.plannedSec
  const endsAt = !isFlow && f.status === 'running' ? new Date(now.getTime() + remaining * 1000) : null
  let heads = null
  if (!isFlow && (f.status === 'running' || f.status === 'paused')) {
    const mins = remaining / 60
    const [first, last] = state.settings.warnAtMins
    const planned = f.plannedSec / 60
    // a warning only makes sense if the block is longer than it (no "2 min left" on a 2-min start)
    if (remaining <= 0) heads = 'over'
    else if (mins <= last && planned > last) heads = 'soon'
    else if (mins <= first && planned > first) heads = 'near'
  }
  return { f, now, elapsed, remaining, fraction, endsAt, heads, isFlow }
}

const KIND_LABEL = { focus: 'Focus', break: 'Break', flow: 'Flow' }

export default function FocusTimer({ size = 220, showPresets = true }) {
  const { state, dispatch } = useDashboard()
  const { f, elapsed, remaining, fraction, endsAt, heads, isFlow } = useFocusClock()
  const [note, setNote] = useState('')
  const task = state.tasks.find((t) => t.id === f.taskId)
  const finishedRef = useRef(false)

  // A block that runs out finishes itself once; the chime is opt-in.
  useEffect(() => {
    if (f.status === 'running' && !isFlow && remaining <= 0 && !finishedRef.current) {
      finishedRef.current = true
      dispatch({ type: 'focus/finish' })
      if (state.settings.chime) playChime()
    }
    if (f.status !== 'running') finishedRef.current = false
  }, [f.status, isFlow, remaining, dispatch, state.settings.chime])

  const active = f.status === 'running' || f.status === 'paused'
  const big = isFlow ? mmss(elapsed) : active ? mmss(remaining) : f.status === 'done' ? '00:00' : mmss(state.settings.focusMins * 60)
  const minutesLeft = Math.ceil(remaining / 60)
  const srLabel = isFlow
    ? `Flow timer, ${Math.floor(elapsed / 60)} minutes in`
    : active
      ? `${KIND_LABEL[f.kind]} timer, ${minutesLeft} minutes left`
      : 'Timer ready'

  function saveNote() {
    if (task && note.trim()) dispatch({ type: 'task/update', id: task.id, patch: { note: note.trim() } })
    setNote('')
  }

  return (
    <section className={`module focus-timer${heads ? ` is-${heads}` : ''}`} aria-labelledby="focus-h">
      <h2 id="focus-h" className="module__title">
        {active || f.status === 'done' ? KIND_LABEL[f.kind] : 'Timer'}
      </h2>

      <TimerDisc
        remainingFraction={active ? fraction : f.status === 'done' ? 0 : 1}
        size={size}
        label={srLabel}
        tone={!active ? 'idle' : f.kind === 'break' ? 'calm' : heads === 'soon' || heads === 'over' ? 'warn' : 'accent'}
      >
        <span className="timer-disc__time">{big}</span>
        <span className="timer-disc__sub">
          {f.status === 'paused'
            ? 'Paused'
            : endsAt
              ? `ends ${clock(endsAt)}`
              : isFlow && active
                ? 'counting up'
                : f.status === 'done'
                  ? 'Block done'
                  : `${state.settings.focusMins} min`}
        </span>
      </TimerDisc>

      {isFlow && active && elapsed >= 90 * 60 && (
        <p className="flow-nudge" role="status">
          {Math.floor(elapsed / 60)} min in. Water or a stretch?
        </p>
      )}

      <p className="sr-only" aria-live="polite">
        {heads === 'near' ? `${minutesLeft} minutes left.` : heads === 'soon' ? 'Two minutes left. Note where you stopped.' : ''}
      </p>

      {heads === 'soon' && task && (
        <form
          className="stop-note"
          onSubmit={(e) => {
            e.preventDefault()
            saveNote()
          }}
        >
          <label htmlFor="stop-note">Where did you stop? (so future you can pick it up)</label>
          <div className="capture__row">
            <input id="stop-note" className="field" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. halfway through row 12" />
            <button className="btn btn--quiet" type="submit">
              Save note
            </button>
          </div>
        </form>
      )}

      <div className="focus-timer__controls">
        {!active && f.status !== 'done' && showPresets && (
          <div className="segmented" role="group" aria-label="Start a block">
            {state.settings.focusPresets.map((m) => (
              <button key={m} type="button" className="btn btn--quiet" onClick={() => dispatch({ type: 'focus/start', mins: m })}>
                {m} min
              </button>
            ))}
            <button type="button" className="btn btn--quiet" onClick={() => dispatch({ type: 'focus/start', kind: 'flow' })}>
              Flow
            </button>
          </div>
        )}
        {f.status === 'running' && (
          <>
            <button type="button" className="btn btn--quiet" onClick={() => dispatch({ type: 'focus/pause' })}>
              Pause
            </button>
            {!isFlow && (
              <button type="button" className="btn btn--quiet" onClick={() => dispatch({ type: 'focus/extend', mins: 10 })}>
                +10 min
              </button>
            )}
            <button type="button" className="btn btn--quiet" onClick={() => dispatch({ type: 'focus/reset' })}>
              Stop
            </button>
          </>
        )}
        {f.status === 'paused' && (
          <>
            <button type="button" className="btn btn--solid" onClick={() => dispatch({ type: 'focus/resume' })}>
              Resume
            </button>
            <button type="button" className="btn btn--quiet" onClick={() => dispatch({ type: 'focus/reset' })}>
              Stop
            </button>
          </>
        )}
        {f.status === 'done' && (
          <>
            {f.kind !== 'break' && (
              <button type="button" className="btn btn--solid" onClick={() => dispatch({ type: 'focus/start', kind: 'break' })}>
                Take a {state.settings.breakMins}-min break
              </button>
            )}
            <button type="button" className="btn btn--quiet" onClick={() => dispatch({ type: 'focus/start', taskId: f.taskId })}>
              Another round
            </button>
            <button type="button" className="btn btn--quiet" onClick={() => dispatch({ type: 'focus/reset' })}>
              Close
            </button>
          </>
        )}
      </div>
    </section>
  )
}

function playChime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = 'sine'
    o.frequency.value = 660
    g.gain.setValueAtTime(0.0001, ctx.currentTime)
    g.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + 0.05)
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.2)
    o.connect(g).connect(ctx.destination)
    o.start()
    o.stop(ctx.currentTime + 1.3)
  } catch {
    /* audio unavailable */
  }
}
