import { useDashboard } from '../state/useDashboard.js'

export function AreaTag({ area }) {
  const { state } = useDashboard()
  if (!area) return null
  return <span className={`tag tag--${area}`}>{state.settings.areas[area] || area}</span>
}

export function CheckButton({ done, onToggle, label }) {
  return (
    <button
      type="button"
      className={`check${done ? ' is-done' : ''}`}
      onClick={onToggle}
      aria-pressed={done}
      aria-label={done ? `Mark “${label}” as not done` : `Mark “${label}” as done`}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 12.5l4.2 4.2L19 7" />
      </svg>
    </button>
  )
}

/** One task line: check, title, tiny first step, time guess, star and menu actions. */
export default function TaskItem({ task, showStep = true, actions = ['top', 'later'], onFocus }) {
  const { dispatch, state } = useDashboard()
  const done = Boolean(task.doneAt)
  const inFocus = state.focus.taskId === task.id && state.focus.status !== 'idle'

  return (
    <li className={`task${done ? ' is-done' : ''}${inFocus ? ' is-focus' : ''}`}>
      <CheckButton done={done} label={task.title} onToggle={() => dispatch({ type: 'task/toggleDone', id: task.id })} />
      <div className="task__body">
        <p className="task__title">{task.title}</p>
        {showStep && task.step && !done && <p className="task__step">First step: {task.step}</p>}
        <p className="task__meta">
          <AreaTag area={task.area} />
          {task.mins ? <span className="task__mins">~{task.mins} min</span> : null}
          {task.carriedFrom && !done ? <span className="task__carried">from yesterday</span> : null}
        </p>
      </div>
      {!done && (
        <div className="task__actions">
          {onFocus && (
            <button type="button" className="btn btn--quiet btn--small" onClick={() => onFocus(task)}>
              Focus
            </button>
          )}
          {actions.includes('top') && (
            <button
              type="button"
              className={`icon-btn${task.top ? ' is-on' : ''}`}
              aria-pressed={task.top}
              aria-label={task.top ? `Remove “${task.title}” from top 3` : `Add “${task.title}” to top 3`}
              title={task.top ? 'In your top 3' : 'Add to top 3'}
              onClick={() => dispatch({ type: 'task/toggleTop', id: task.id })}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" />
              </svg>
            </button>
          )}
          {actions.includes('later') && (
            <button
              type="button"
              className="icon-btn"
              aria-label={task.list === 'later' ? `Move “${task.title}” to today` : `Move “${task.title}” to later`}
              title={task.list === 'later' ? 'Move to today' : 'Not today: move to later'}
              onClick={() =>
                dispatch({ type: 'task/move', id: task.id, list: task.list === 'later' ? 'today' : 'later' })
              }
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                {task.list === 'later' ? <path d="M15 6l-6 6 6 6" /> : <path d="M9 6l6 6-6 6" />}
              </svg>
            </button>
          )}
        </div>
      )}
    </li>
  )
}
