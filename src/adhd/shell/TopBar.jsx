import { useNow } from '../state/useDashboard.js'
import { clock, LONG_DATE, WEEKDAY } from '../lib/dates.js'
import { MODES } from './modes.js'

/** Date and clock, the four modes, Brain dump (N) and Settings. Nothing else. */
export default function TopBar({ mode, onMode, onBrainDump, onSettings }) {
  const now = useNow(10000)
  return (
    <header className="topbar">
      <div className="wrap topbar__inner">
        <p className="topbar__when">
          <time className="topbar__clock" dateTime={now.toISOString()}>
            {clock(now)}
          </time>
          <span className="topbar__date">
            {WEEKDAY.format(now)} {LONG_DATE.format(now)}
          </span>
        </p>

        <nav className="modes" aria-label="Mode">
          {MODES.map((m) => (
            <a
              key={m.id}
              href={`#${m.id}`}
              aria-current={mode === m.id ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault()
                onMode(m.id)
              }}
              aria-keyshortcuts={m.key}
              title={`${m.blurb} (key ${m.key})`}
            >
              {m.label}
            </a>
          ))}
        </nav>

        <div className="topbar__actions">
          <button type="button" className="btn btn--quiet brain-dump-btn" onClick={onBrainDump} aria-keyshortcuts="n">
            <span>Brain dump</span>
            <span className="kbd" aria-hidden="true">
              N
            </span>
          </button>
          <button type="button" className="icon-btn" aria-label="Settings" title="Settings" onClick={onSettings}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
              <circle cx="16" cy="7" r="2" />
              <circle cx="10" cy="17" r="2" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  )
}
