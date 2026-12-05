/**
 * Shrinking-disc timer: the coloured wedge is the time left, so "how much is
 * left" reads at a glance without reading numbers (externalised time).
 */
function wedgePath(fraction, r = 46, c = 50) {
  const f = Math.max(0, Math.min(1, fraction))
  if (f >= 0.9999) return null // full disc drawn as a circle
  if (f <= 0) return ''
  const angle = f * 2 * Math.PI
  const x = c + r * Math.sin(angle)
  const y = c - r * Math.cos(angle)
  const large = f > 0.5 ? 1 : 0
  return `M ${c} ${c} L ${c} ${c - r} A ${r} ${r} 0 ${large} 1 ${x.toFixed(3)} ${y.toFixed(3)} Z`
}

export default function TimerDisc({ remainingFraction, size = 220, label, children, tone = 'accent' }) {
  const path = wedgePath(remainingFraction)
  return (
    <div className={`timer-disc timer-disc--${tone}`} style={{ '--disc-size': `${size}px` }}>
      <svg viewBox="0 0 100 100" role="img" aria-label={label}>
        <circle className="timer-disc__face" cx="50" cy="50" r="48" />
        {path === null ? (
          <circle className="timer-disc__wedge" cx="50" cy="50" r="46" />
        ) : (
          path && <path className="timer-disc__wedge" d={path} />
        )}
        {Array.from({ length: 12 }, (_, i) => (
          <line
            key={i}
            className="timer-disc__tick"
            x1="50"
            y1="3"
            x2="50"
            y2={i % 3 === 0 ? 9 : 6}
            transform={`rotate(${i * 30} 50 50)`}
          />
        ))}
        <circle className="timer-disc__hub" cx="50" cy="50" r="5" />
      </svg>
      {children && <div className="timer-disc__centre">{children}</div>}
    </div>
  )
}
