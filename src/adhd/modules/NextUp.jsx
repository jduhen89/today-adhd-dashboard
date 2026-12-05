import { useState } from 'react'
import { useDashboard, useNow } from '../state/useDashboard.js'
import { todaysEvents } from '../state/store.js'
import { atTime, humanMinutes, minutesBetween } from '../lib/dates.js'

/** Fixed points in the day with live "in 40 min" countdowns: time made visible. */
export default function NextUp({ limit = 3, allowAdd = true }) {
  const { state, dispatch } = useDashboard()
  const now = useNow(15000)
  const events = todaysEvents(state)
  const upcoming = events.filter((e) => minutesBetween(now, atTime(e.time, now)) > -15)
  const [title, setTitle] = useState('')
  const [time, setTime] = useState('')
  const [adding, setAdding] = useState(false)

  return (
    <section className="module next-up" aria-labelledby="next-h">
      <div className="module__head">
        <h2 id="next-h" className="module__title">
          Next up
        </h2>
        {allowAdd && (
          <button type="button" className="btn btn--quiet btn--small" aria-expanded={adding} onClick={() => setAdding((v) => !v)}>
            {adding ? 'Cancel' : 'Add a time'}
          </button>
        )}
      </div>

      {upcoming.length === 0 && !adding && <p className="empty">Nothing fixed for the rest of today.</p>}

      <ol className="event-list">
        {upcoming.slice(0, limit).map((e, i) => {
          const mins = minutesBetween(now, atTime(e.time, now))
          const state_ = mins <= 0 ? 'now' : mins <= 15 ? 'soon' : 'later'
          return (
            <li key={e.id} className={`event event--${state_}${i === 0 ? ' event--first' : ''}`}>
              <span className="event__time">{e.time}</span>
              <span className="event__title">{e.title}</span>
              <span className="event__in">{mins <= 0 ? 'happening now' : `in ${humanMinutes(mins)}`}</span>
              <button type="button" className="icon-btn icon-btn--small" aria-label={`Remove ${e.title}`} onClick={() => dispatch({ type: 'event/delete', id: e.id })}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </li>
          )
        })}
      </ol>

      {adding && (
        <form
          className="add-event"
          onSubmit={(e) => {
            e.preventDefault()
            dispatch({ type: 'event/add', title, time })
            setTitle('')
            setTime('')
            setAdding(false)
          }}
        >
          <label htmlFor="ev-title">What</label>
          <input id="ev-title" className="field" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Doctor" />
          <label htmlFor="ev-time">When</label>
          <input id="ev-time" className="field field--time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
          <button type="submit" className="btn btn--solid" disabled={!title.trim() || !time}>
            Save time
          </button>
        </form>
      )}
    </section>
  )
}
