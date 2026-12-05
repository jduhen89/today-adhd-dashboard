import { useDashboard } from '../state/useDashboard.js'

/** Brain-dump items wait here until you sort them: today, later, or gone. */
export default function Inbox({ limit = 5 }) {
  const { state, dispatch } = useDashboard()
  const items = state.inbox

  return (
    <section className="module inbox" aria-labelledby="inbox-h">
      <div className="module__head">
        <h2 id="inbox-h" className="module__title">
          Inbox
        </h2>
        <span className="module__count">{items.length ? `${items.length} to sort` : 'Clear'}</span>
      </div>
      {items.length === 0 ? (
        <p className="empty">Head empty, inbox empty.</p>
      ) : (
        <ul className="inbox-list">
          {items.slice(0, limit).map((i) => (
            <li key={i.id} className="inbox-item">
              <p className="inbox-item__text">{i.text}</p>
              <div className="inbox-item__actions">
                <button type="button" className="btn btn--quiet btn--small" onClick={() => dispatch({ type: 'inbox/toTask', id: i.id, area: null, list: 'today' })}>
                  Today
                </button>
                <button type="button" className="btn btn--quiet btn--small" onClick={() => dispatch({ type: 'inbox/toTask', id: i.id, area: null, list: 'later' })}>
                  Later
                </button>
                <button type="button" className="icon-btn icon-btn--small" aria-label={`Delete “${i.text}”`} onClick={() => dispatch({ type: 'inbox/delete', id: i.id })}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {items.length > limit && <p className="hint">{items.length - limit} more waiting.</p>}
    </section>
  )
}
