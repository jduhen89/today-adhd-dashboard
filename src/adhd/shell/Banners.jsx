import { useDashboard } from '../state/useDashboard.js'
import { carriedTasks, topThreeDone } from '../state/store.js'
import { dayKey } from '../lib/dates.js'
import { MODES, suggestedMode } from './modes.js'

/**
 * One-line notes above the modules. Each says what happened in plain words and
 * offers one or two buttons. None of them blocks the page or uses red.
 */
export default function Banners({ mode, onMode }) {
  const { state, dispatch } = useDashboard()
  const today = state.checkins[dayKey()] || {}
  const carried = carriedTasks(state)
  const suggestion = suggestedMode(today.energy)
  const showSuggestion = suggestion && suggestion.id !== mode && !today.hintDismissed
  const reward = today.reward

  return (
    <div className="app__banners" aria-live="polite">
      {topThreeDone(state) && !today.momentSeen && (
        <div className="banner banner--moment" role="status">
          <p className="banner__text">
            <strong>Top 3 done.</strong> That’s the main work of the day.{' '}
            {reward ? `Go and enjoy: ${reward}.` : 'Anything else today is a bonus.'}
          </p>
          <div className="banner__actions">
            <button type="button" className="btn btn--quiet btn--small" onClick={() => dispatch({ type: 'checkin/set', patch: { momentSeen: true } })}>
              Nice, close this
            </button>
          </div>
        </div>
      )}

      {state.welcomeBack && (
        <div className="banner">
          <p className="banner__text">
            <strong>Welcome back.</strong> No catching up needed. Pick one small thing for today and start there.
          </p>
          <div className="banner__actions">
            <button type="button" className="btn btn--quiet btn--small" onClick={() => dispatch({ type: 'welcome/dismiss' })}>
              Thanks
            </button>
          </div>
        </div>
      )}

      {carried.length > 0 && (
        <div className="banner">
          <p className="banner__text">
            <strong>
              {carried.length} thing{carried.length === 1 ? '' : 's'} came over from before.
            </strong>{' '}
            Keep {carried.length === 1 ? 'it' : 'them'} for today, or move {carried.length === 1 ? 'it' : 'them'} to later?
          </p>
          <div className="banner__actions">
            <button type="button" className="btn btn--quiet btn--small" onClick={() => dispatch({ type: 'task/acceptCarried' })}>
              Keep for today
            </button>
            <button type="button" className="btn btn--quiet btn--small" onClick={() => dispatch({ type: 'task/parkCarried' })}>
              Move to later
            </button>
          </div>
        </div>
      )}

      {showSuggestion && (
        <div className="banner">
          <p className="banner__text">{suggestion.why}</p>
          <div className="banner__actions">
            <button type="button" className="btn btn--quiet btn--small" onClick={() => onMode(suggestion.id)}>
              Switch to {MODES.find((m) => m.id === suggestion.id).label}
            </button>
            <button type="button" className="btn btn--quiet btn--small" onClick={() => dispatch({ type: 'checkin/set', patch: { hintDismissed: true } })}>
              Stay here
            </button>
          </div>
        </div>
      )}

      {state.sample && (
        <div className="banner">
          <p className="banner__text">
            <strong>This is sample content</strong> so you can see how it works. Your own data stays in this browser.
          </p>
          <div className="banner__actions">
            <button type="button" className="btn btn--solid btn--small" onClick={() => dispatch({ type: 'data/clearSample' })}>
              Clear sample and start fresh
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
