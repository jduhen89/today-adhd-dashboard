import { useDashboard, useNow } from '../state/useDashboard.js'
import { todaysEvents } from '../state/store.js'
import { atTime, clock, humanMinutes, minutesBetween } from '../lib/dates.js'

/**
 * The working day as a bar: how much is behind you, where "now" is, and the
 * fixed points still ahead. Time blindness answered in one glance.
 */
export default function DayStrip() {
  const { state } = useDashboard()
  const now = useNow(30000)
  const start = atTime(state.settings.dayStart, now)
  const end = atTime(state.settings.dayEnd, now)
  const span = Math.max(1, minutesBetween(start, end))
  const pos = (d) => Math.min(100, Math.max(0, (minutesBetween(start, d) / span) * 100))
  const nowPct = pos(now)
  const left = minutesBetween(now, end)
  const events = todaysEvents(state)

  let status
  if (now < start) status = `Day starts at ${state.settings.dayStart}`
  else if (now > end) status = 'Work day is over. Time to rest.'
  else status = `${humanMinutes(left)} left in your day`

  return (
    <section className="day-strip" aria-label={`Your day: ${status}`}>
      <div className="day-strip__labels">
        <span>{state.settings.dayStart}</span>
        <strong className="day-strip__status">{status}</strong>
        <span>{state.settings.dayEnd}</span>
      </div>
      <div className="day-strip__track">
        <div className="day-strip__past" style={{ width: `${nowPct}%` }} />
        {events.map((e) => {
          const at = atTime(e.time, now)
          if (at < start || at > end) return null
          return (
            <span
              key={e.id}
              className={`day-strip__event${at < now ? ' is-past' : ''}`}
              style={{ left: `${pos(at)}%` }}
              title={`${e.time} ${e.title}`}
            />
          )
        })}
        <span className="day-strip__now" style={{ left: `${nowPct}%` }}>
          <span className="day-strip__now-label">{clock(now)}</span>
        </span>
      </div>
    </section>
  )
}
