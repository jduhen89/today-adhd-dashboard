import { useDashboard, useNow } from '../state/useDashboard.js'
import { focusElapsed, todaysEvents } from '../state/store.js'
import { atTime, clock, humanMinutes, minutesBetween } from '../lib/dates.js'

const ITEM_H = 0.72 // minimum spacing between items, in hours (about 40-46 px)
const at = (hours) => `calc(var(--hour-h) * ${hours.toFixed(4)})`

/**
 * Your hours as a column, with a "now" line, the fixed times and the running
 * block. Free time before the next fixed thing is written out in minutes.
 */
export default function DayTimeline() {
  const { state } = useDashboard()
  const now = useNow(30000)
  const events = todaysEvents(state)
  const dayStart = atTime(state.settings.dayStart, now)
  const dayEnd = atTime(state.settings.dayEnd, now)
  const times = events.map((e) => atTime(e.time, now))

  const earliest = new Date(Math.min(dayStart, now, ...times))
  const latest = new Date(Math.max(dayEnd, now, ...times))
  const startH = earliest.getHours()
  // leave room under the last item so it never hangs off the bottom
  const endH = Math.min(24, Math.max(startH + 1, Math.ceil(latest.getHours() + latest.getMinutes() / 60 + ITEM_H)))
  const origin = new Date(now)
  origin.setHours(startH, 0, 0, 0)
  const hours = endH - startH
  const toH = (d) => Math.min(hours, Math.max(0, minutesBetween(origin, d) / 60))

  const nowH = toH(now)
  const f = state.focus
  const active = f.status === 'running' || f.status === 'paused'
  let block = null
  if (active && f.kind !== 'break') {
    const elapsed = focusElapsed(f, now.getTime())
    const start = new Date(now.getTime() - elapsed * 1000)
    const end = f.kind === 'flow' ? now : new Date(start.getTime() + f.plannedSec * 1000)
    const task = state.tasks.find((t) => t.id === f.taskId)
    block = {
      top: toH(start),
      height: Math.max(ITEM_H, toH(end) - toH(start)),
      label: `${task ? task.title : 'Focus'} · ${f.kind === 'flow' ? 'flow, counting up' : `until ${clock(end)}`}`,
    }
  }

  // place events at their time, nudging down only when two would overlap
  const placed = events.reduce((list, e, i) => {
    const prev = list.length ? list[list.length - 1].top : -Infinity
    const top = Math.max(toH(times[i]), prev + ITEM_H)
    return [...list, { ...e, top, mins: minutesBetween(now, times[i]) }]
  }, [])
  const next = placed.find((e) => e.mins > 0)
  const gap = !block && next && next.mins >= 20 && next.top - nowH > 0.9 ? { top: (nowH + next.top) / 2, text: `${humanMinutes(next.mins)} free until ${next.title}` } : null

  const hourLines = Array.from({ length: hours + 1 }, (_, i) => startH + i)
  const edge = (h) => `${String(h).padStart(2, '0')}:00` === state.settings.dayStart || `${String(h).padStart(2, '0')}:00` === state.settings.dayEnd

  return (
    <section className="module timeline" aria-labelledby="timeline-h">
      <div className="module__head">
        <h2 id="timeline-h" className="module__title">
          Your day, hour by hour
        </h2>
        <span className="module__count">
          {events.length} fixed time{events.length === 1 ? '' : 's'}
        </span>
      </div>

      <div className="timeline__scroll">
        <div className="timeline__grid" style={{ height: at(hours) }}>
          <div className="timeline__past" style={{ height: at(nowH) }} aria-hidden="true" />
          {hourLines.map((h) => (
            <div key={h} className={`timeline__hour${edge(h) ? ' is-workday-edge' : ''}`} style={{ top: at(h - startH) }} aria-hidden="true">
              {h < 24 && Math.abs(h - startH - nowH) > 0.4 && <span className="timeline__hour-label">{`${String(h).padStart(2, '0')}:00`}</span>}
            </div>
          ))}

          {block && (
            <div className="timeline__block" style={{ top: at(block.top), height: at(block.height) }}>
              {block.label}
            </div>
          )}

          <ol aria-label="Fixed times today">
            {placed.map((e) => (
              <li
                key={e.id}
                className={`timeline__item${e.mins < -15 ? ' is-past' : e.mins <= 15 ? ' is-soon' : ''}`}
                style={{ top: at(e.top) }}
              >
                <span className="timeline__time">{e.time}</span>
                <span className="timeline__title">{e.title}</span>
                <span className="timeline__in">{e.mins < -15 ? 'done' : e.mins <= 0 ? 'now' : `in ${humanMinutes(e.mins)}`}</span>
              </li>
            ))}
          </ol>

          {gap && (
            <p className="timeline__gap" style={{ top: at(gap.top - 0.2), height: at(0.4) }}>
              <span>{gap.text}</span>
            </p>
          )}

          <div className="timeline__now" style={{ top: at(nowH) }}>
            <span className="timeline__now-label">
              <span className="sr-only">Now, </span>
              {clock(now)}
            </span>
          </div>
        </div>
      </div>
      {events.length === 0 && <p className="empty">No fixed times today. Add one under “Next up”.</p>}
    </section>
  )
}
