import useSessionTimer from '../hooks/useSessionTimer.js'
import './TimerOverlay.css'

export default function TimerOverlay({ takeLabel, initialSeconds = 0 }) {
  const elapsed = useSessionTimer(initialSeconds)

  return (
    <div className="timer-overlay">
      <div className="timer-display">{elapsed}</div>
      <div className="timer-meta">
        <div className="meta-tag">Session Duration</div>
        <div className="take-label">{takeLabel}</div>
      </div>
    </div>
  )
}
