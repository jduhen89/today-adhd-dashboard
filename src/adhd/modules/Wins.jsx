import { useDashboard } from '../state/useDashboard.js'
import { doneToday, goodDaysThisWeek, startsToday, topTasks } from '../state/store.js'
import { dayKey } from '../lib/dates.js'

/**
 * Proof of progress: what got done today, starts that count, a weekly target
 * with flex days (never a streak that resets), and the reward you picked.
 */
export default function Wins({ compact = false }) {
  const { state, dispatch } = useDashboard()
  const done = doneToday(state).sort((a, b) => b.doneAt - a.doneAt)
  const starts = startsToday(state)
  const good = goodDaysThisWeek(state)
  const target = state.settings.weeklyGoodDays
  const topLeft = topTasks(state).length
  const reward = state.checkins[dayKey()]?.reward || ''
  const calibrated = done.filter((t) => t.mins && t.spentSec >= 60)

  return (
    <section className="module wins" aria-labelledby="wins-h">
      <div className="module__head">
        <h2 id="wins-h" className="module__title">
          Done today
        </h2>
        <span className="wins__count" aria-live="polite">
          {done.length}
        </span>
      </div>

      <div className="week" aria-label={`${good} of ${target} good days this week`}>
        <div className="week__bar">
          {Array.from({ length: target }, (_, i) => (
            <span key={i} className={`week__seg${i < good ? ' is-on' : ''}`} />
          ))}
        </div>
        <p className="hint">
          {good >= target ? `Week target met: ${good} good days.` : `${good} of ${target} good days this week. Flex days are built in.`}
        </p>
      </div>

      {!compact && (
        <>
          {done.length ? (
            <ul className="done-list">
              {done.slice(0, 6).map((t) => (
                <li key={t.id}>{t.title}</li>
              ))}
            </ul>
          ) : (
            <p className="empty">Starting counts too: {starts} start{starts === 1 ? '' : 's'} so far.</p>
          )}
          {starts > 0 && done.length > 0 && (
            <p className="hint">
              {starts} start{starts === 1 ? '' : 's'} today. Every start counts.
            </p>
          )}
          {calibrated.length > 0 && (
            <p className="hint">
              Time check:{' '}
              {calibrated
                .slice(0, 2)
                .map((t) => `${t.title.split(' ').slice(0, 3).join(' ')} guessed ${t.mins} min, took ${Math.round(t.spentSec / 60)}`)
                .join(' · ')}
            </p>
          )}
        </>
      )}

      <div className="reward">
        <label htmlFor="reward-pick">{topLeft === 0 && reward ? 'Top 3 done. Go and enjoy:' : 'When the top 3 are done, I get'}</label>
        <select
          id="reward-pick"
          className="field"
          value={reward}
          onChange={(e) => dispatch({ type: 'checkin/set', patch: { reward: e.target.value } })}
        >
          <option value="">Pick a reward</option>
          {state.settings.rewards.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>
    </section>
  )
}
