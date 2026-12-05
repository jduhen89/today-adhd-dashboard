import { useState } from 'react'
import { useDashboard } from '../state/useDashboard.js'
import { currentTask, todayTasks } from '../state/store.js'
import { AreaTag } from '../components/TaskItem.jsx'
import { dayKey } from '../lib/dates.js'

/**
 * The one thing to do now, with its tiny first step. "I'm stuck" offers three
 * ways forward instead of a blank wall: a smaller step, a 2-minute start, or a
 * lighter task.
 */
export default function NowCard({ size = 'large' }) {
  const { state, dispatch } = useDashboard()
  const task = currentTask(state)
  const [stuck, setStuck] = useState(false)
  const [step, setStep] = useState('')

  if (!task) {
    return (
      <section className={`module now now--${size} now--empty`} aria-labelledby="now-h">
        <p className="eyebrow" id="now-h">
          Now
        </p>
        <p className="now__title">Nothing picked yet.</p>
        <p className="now__step">Add one small thing below, or pick a task from your inbox.</p>
      </section>
    )
  }

  const running = state.focus.status === 'running' && state.focus.taskId === task.id
  const energy = state.checkins[dayKey()]?.energy
  const lighter = todayTasks(state).find((t) => t.id !== task.id && t.effort === 'light')

  function saveStep(e) {
    e.preventDefault()
    if (!step.trim()) return
    dispatch({ type: 'task/update', id: task.id, patch: { step: step.trim() } })
    setStep('')
    setStuck(false)
  }

  return (
    <section className={`module now now--${size}${running ? ' is-running' : ''}`} aria-labelledby="now-h">
      <p className="eyebrow" id="now-h">
        {running ? 'Doing now' : 'Do this now'}
      </p>
      <h2 className="now__title">{task.title}</h2>
      {task.step && (
        <p className="now__step">
          <span className="now__step-label">First tiny step</span> {task.step}
        </p>
      )}
      {task.note && <p className="now__note">You stopped at: {task.note}</p>}
      <p className="task__meta">
        <AreaTag area={task.area} />
        {task.mins ? <span className="task__mins">~{task.mins} min</span> : null}
        {task.carriedFrom ? <span className="task__carried">from yesterday</span> : null}
      </p>

      <div className="now__actions">
        {!running && (
          <button
            type="button"
            className="btn btn--solid btn--large"
            onClick={() => dispatch({ type: 'focus/start', taskId: task.id, mins: Math.min(task.mins || state.settings.focusMins, 45) })}
          >
            Start {Math.min(task.mins || state.settings.focusMins, 45)} min
          </button>
        )}
        {!running && (
          <button type="button" className="btn btn--quiet" onClick={() => dispatch({ type: 'focus/start', taskId: task.id, mins: 2 })}>
            Just 2 minutes
          </button>
        )}
        <button type="button" className="btn btn--quiet" onClick={() => dispatch({ type: 'task/toggleDone', id: task.id })}>
          Done
        </button>
        <button type="button" className="btn btn--quiet" aria-expanded={stuck} onClick={() => setStuck((v) => !v)}>
          I’m stuck
        </button>
      </div>

      {stuck && (
        <div className="stuck" role="region" aria-label="Ways to get unstuck">
          <form onSubmit={saveStep}>
            <label htmlFor="smaller-step">Make the first step smaller. What could you do in 2 minutes?</label>
            <div className="capture__row">
              <input
                id="smaller-step"
                className="field"
                value={step}
                onChange={(e) => setStep(e.target.value)}
                placeholder="e.g. open the file and read the first line"
              />
              <button type="submit" className="btn btn--solid">
                Use this step
              </button>
            </div>
          </form>
          <div className="stuck__alts">
            {lighter && (
              <button type="button" className="btn btn--quiet" onClick={() => dispatch({ type: 'focus/select', taskId: lighter.id })}>
                Swap to something lighter: {lighter.title}
              </button>
            )}
            <button type="button" className="btn btn--quiet" onClick={() => dispatch({ type: 'task/move', id: task.id, list: 'later' })}>
              Not today: move to later
            </button>
          </div>
          {energy === 'low' && <p className="hint">Low energy today, so light tasks count fully.</p>}
        </div>
      )}
    </section>
  )
}
