import { useState } from 'react'
import { useDashboard, useNow } from '../state/useDashboard.js'
import { laterTasks, todayTasks, todaysEvents, topTasks, TOP_LIMIT } from '../state/store.js'
import TaskItem from '../components/TaskItem.jsx'
import { atTime, humanMinutes, minutesBetween } from '../lib/dates.js'

/** Planned minutes against the time left in the day (fixed times count as 30 min). */
function Capacity() {
  const { state } = useDashboard()
  const now = useNow(60000)
  const start = atTime(state.settings.dayStart, now)
  const end = atTime(state.settings.dayEnd, now)
  if (now >= end) return null
  const from = now > start ? now : start
  const busy = todaysEvents(state).filter((e) => {
    const t = atTime(e.time, now)
    return t >= from && t < end
  }).length * 30
  const left = Math.max(0, minutesBetween(from, end) - busy)
  const tasks = todayTasks(state)
  const planned = tasks.reduce((sum, t) => sum + (t.mins || 0), 0)
  const unknown = tasks.filter((t) => !t.mins).length
  if (!tasks.length) return null
  const over = planned > left
  return (
    <p className={`capacity${over ? ' is-over' : ''}`}>
      About {humanMinutes(planned)} of tasks{unknown ? ` (+${unknown} without a guess)` : ''} · {humanMinutes(left)} free today.
      {over ? ' That’s more than the day holds. Move one to later?' : ''}
    </p>
  )
}

function AddTask({ list = 'today' }) {
  const { state, dispatch } = useDashboard()
  const [title, setTitle] = useState('')
  const [area, setArea] = useState('work')
  return (
    <form
      className="add-task"
      onSubmit={(e) => {
        e.preventDefault()
        dispatch({ type: 'task/add', title, area, list })
        setTitle('')
      }}
    >
      <label htmlFor={`add-${list}`}>{list === 'today' ? 'New task for today' : 'New task for later'}</label>
      <input
        id={`add-${list}`}
        className="field"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder={list === 'today' ? 'e.g. Book the car service' : 'e.g. Sort the photo backups'}
        autoComplete="off"
      />
      <div className="segmented segmented--small" role="radiogroup" aria-label="Area">
        {Object.entries(state.settings.areas).map(([id, label]) => (
          <button key={id} type="button" role="radio" aria-checked={area === id} className={`chip chip--${id}`} onClick={() => setArea(id)}>
            {label}
          </button>
        ))}
      </div>
      <button type="submit" className="btn btn--quiet" disabled={!title.trim()}>
        Add
      </button>
    </form>
  )
}

/** Top 3 first; everything else for today sits folded underneath. */
export default function TodayList({ showLater = false, onFocus, title = 'Today' }) {
  const { state } = useDashboard()
  const top = topTasks(state)
  const rest = todayTasks(state).filter((t) => !t.top)
  const later = laterTasks(state)
  const [open, setOpen] = useState(false)
  const [laterOpen, setLaterOpen] = useState(false)

  return (
    <section className="module today" aria-labelledby="today-h">
      <div className="module__head">
        <h2 id="today-h" className="module__title">
          {title}
        </h2>
        <span className="module__count">
          Top {top.length} of {TOP_LIMIT}
        </span>
      </div>

      {top.length ? (
        <ol className="task-list task-list--top">
          {top.map((t) => (
            <TaskItem key={t.id} task={t} onFocus={onFocus} />
          ))}
        </ol>
      ) : (
        <p className="empty">Pick up to three. Star a task below, or add one.</p>
      )}

      <Capacity />

      {rest.length > 0 && (
        <div className="fold">
          <button type="button" className="fold__toggle" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
            {open ? 'Hide' : 'Show'} {rest.length} more for today
          </button>
          {open && (
            <ul className="task-list">
              {rest.map((t) => (
                <TaskItem key={t.id} task={t} onFocus={onFocus} />
              ))}
            </ul>
          )}
        </div>
      )}

      {showLater && later.length > 0 && (
        <div className="fold">
          <button type="button" className="fold__toggle" aria-expanded={laterOpen} onClick={() => setLaterOpen((v) => !v)}>
            {laterOpen ? 'Hide' : 'Show'} {later.length} for later
          </button>
          {laterOpen && (
            <ul className="task-list">
              {later.map((t) => (
                <TaskItem key={t.id} task={t} />
              ))}
            </ul>
          )}
        </div>
      )}

      <AddTask />
    </section>
  )
}

export { AddTask }
