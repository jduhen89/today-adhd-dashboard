import { useDashboard, useNow } from '../state/useDashboard.js'
import { clock, dayKey, humanMinutes, minutesBetween, partOfDay } from '../lib/dates.js'

const ENERGY = [
  { id: 'low', label: 'Low', hint: 'Light tasks count fully today. Do one small thing, then rest.' },
  { id: 'ok', label: 'Okay', hint: 'Steady day. Top 3, one at a time.' },
  { id: 'high', label: 'High', hint: 'Good moment for the heavy one. Start it first.' },
]

/** One tap: how much fuel is in the tank? It changes what the dashboard suggests. */
export function EnergyCheck() {
  const { state, dispatch } = useDashboard()
  const current = state.checkins[dayKey()]?.energy
  const hint = ENERGY.find((e) => e.id === current)?.hint
  return (
    <section className="module energy" aria-labelledby="energy-h">
      <h2 id="energy-h" className="module__title">
        Energy right now
      </h2>
      <div className="segmented" role="radiogroup" aria-labelledby="energy-h">
        {ENERGY.map((e) => (
          <button
            key={e.id}
            type="button"
            role="radio"
            aria-checked={current === e.id}
            className={`chip chip--energy-${e.id}`}
            onClick={() => dispatch({ type: 'checkin/set', patch: { energy: e.id } })}
          >
            {e.label}
          </button>
        ))}
      </div>
      <p className="hint" aria-live="polite">
        {hint || 'Tap one. No wrong answer.'}
      </p>
    </section>
  )
}

/** Meds, food, water, movement: one tap each, a time-stamp instead of a nag. */
export function Basics() {
  const { state, dispatch } = useDashboard()
  const now = useNow(60000)
  const b = { water: 0, meals: 0, move: 0, meds: null, ...(state.basics[dayKey()] || {}) }
  const items = [
    {
      key: 'meds',
      label: 'Meds',
      value: b.meds ? `taken ${clock(new Date(b.meds))}` : 'not yet',
      done: Boolean(b.meds),
    },
    { key: 'meals', label: 'Ate', value: b.meals ? `${b.meals} today` : 'not yet', done: b.meals > 0 },
    { key: 'water', label: 'Water', value: `${b.water} glass${b.water === 1 ? '' : 'es'}`, done: b.water >= 6 },
    { key: 'move', label: 'Moved', value: b.move ? `${b.move} time${b.move === 1 ? '' : 's'}` : 'not yet', done: b.move > 0 },
  ]
  const sinceMeds = b.meds ? humanMinutes(minutesBetween(new Date(b.meds), now)) : null
  return (
    <section className="module basics" aria-labelledby="basics-h">
      <div className="module__head">
        <h2 id="basics-h" className="module__title">
          Basics
        </h2>
        {sinceMeds && <span className="module__count">meds {sinceMeds} ago</span>}
      </div>
      <ul className="basics-grid">
        {items.map((it) => (
          <li key={it.key}>
            <button
              type="button"
              className={`basic${it.done ? ' is-done' : ''}`}
              onClick={() => dispatch({ type: 'basics/bump', key: it.key })}
              aria-label={`${it.label}: ${it.value}. ${it.key === 'meds' ? (b.meds ? 'Tap to undo.' : 'Tap when taken.') : 'Tap to add one.'}`}
            >
              <span className="basic__label">{it.label}</span>
              <span className="basic__value">{it.value}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** Launch list in the morning, shutdown list from late afternoon. */
export function Routine({ which }) {
  const { state, dispatch } = useDashboard()
  const now = useNow(60000)
  const pod = partOfDay(now)
  const kind = which || (pod === 'morning' ? 'launch' : pod === 'afternoon' && now.getHours() < 16 ? 'launch' : 'shutdown')
  const list = state.routines[kind]
  const done = state.routineDone[dayKey()] || {}
  const count = list.filter((r) => done[r.id]).length
  return (
    <section className="module routine" aria-labelledby="routine-h">
      <div className="module__head">
        <h2 id="routine-h" className="module__title">
          {kind === 'launch' ? 'Launch list' : 'Shutdown list'}
        </h2>
        <span className="module__count">
          {count} of {list.length}
        </span>
      </div>
      <ul className="routine-list">
        {list.map((r) => (
          <li key={r.id}>
            <label className="tick">
              <input type="checkbox" checked={Boolean(done[r.id])} onChange={() => dispatch({ type: 'routine/toggle', id: r.id })} />
              <span>{r.label}</span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  )
}
