import { useState } from 'react'
import { useDashboard } from '../state/useDashboard.js'
import { laterTasks } from '../state/store.js'
import TaskItem from '../components/TaskItem.jsx'
import { AddTask } from './TodayList.jsx'

const SHOW = 6

/** Parked tasks: out of today's way, one tap to bring back. Only a neutral count. */
export default function LaterList() {
  const { state } = useDashboard()
  const later = laterTasks(state)
  const [all, setAll] = useState(false)
  const shown = all ? later : later.slice(0, SHOW)

  return (
    <section className="module later" aria-labelledby="later-h">
      <div className="module__head">
        <h2 id="later-h" className="module__title">
          Later
        </h2>
        <span className="module__count">{later.length ? `${later.length} parked` : 'Empty'}</span>
      </div>
      {later.length ? (
        <ul className="task-list">
          {shown.map((t) => (
            <TaskItem key={t.id} task={t} showStep={false} />
          ))}
        </ul>
      ) : (
        <p className="empty">Nothing parked. Use the arrow on a task to move it here.</p>
      )}
      {later.length > SHOW && (
        <div className="fold">
          <button type="button" className="fold__toggle" aria-expanded={all} onClick={() => setAll((v) => !v)}>
            {all ? 'Show fewer' : `Show all ${later.length}`}
          </button>
        </div>
      )}
      <AddTask list="later" />
    </section>
  )
}
