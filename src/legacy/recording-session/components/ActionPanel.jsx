import './ActionPanel.css'

export default function ActionPanel({ format, available, onStop }) {
  return (
    <div className="action-panel">
      <div className="action-meta">
        {/* Single text nodes keep glyph shaping identical to the static markup. */}
        <span>{`Format: ${format}`}</span>
        <span>{`Avail: ${available}`}</span>
      </div>
      <button type="button" className="btn-stop" onClick={onStop}>
        <span className="stop-icon"></span>
        stop session.
      </button>
    </div>
  )
}
