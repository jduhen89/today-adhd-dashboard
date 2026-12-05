import './StatusCard.css'

function RecIndicator() {
  return (
    <div className="rec-indicator-group">
      <div className="rec-pulse-ring"></div>
      <div className="rec-dot"></div>
    </div>
  )
}

export default function StatusCard({ label, sub }) {
  return (
    <div className="status-card">
      <div>
        <div className="status-label">{label}</div>
        <div className="status-sub">{sub}</div>
      </div>
      <RecIndicator />
    </div>
  )
}
