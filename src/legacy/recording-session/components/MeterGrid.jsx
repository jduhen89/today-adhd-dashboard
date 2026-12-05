import useMeters from '../hooks/useMeters.js'
import useSpectrum from '../hooks/useSpectrum.js'
import './MeterGrid.css'

const GAUGE_DASH = 283 // ≈ circumference of r=45 (2πr)

function RadialGauge({ percent, value, unit, color }) {
  const offset = GAUGE_DASH - percent * GAUGE_DASH
  const fgStyle = color ? { strokeDashoffset: offset, stroke: color } : { strokeDashoffset: offset }

  return (
    <div className="radial-gauge">
      <svg>
        <circle className="gauge-bg" cx="50" cy="50" r="45"></circle>
        <circle className="gauge-fg" cx="50" cy="50" r="45" style={fgStyle}></circle>
      </svg>
      <div className="node-value">
        {value} <span>{unit}</span>
      </div>
    </div>
  )
}

function NodeCard({ title, children }) {
  return (
    <div className="node-card">
      <div className="node-title">{title}</div>
      {children}
    </div>
  )
}

function SpectrumCard({ label = 'Spectrum' }) {
  const heights = useSpectrum(12, 80)

  return (
    <div className="freq-card">
      <div className="freq-label">{label}</div>
      <div className="freq-bars">
        {heights.map((h, i) => (
          <div key={i} className="f-bar" style={{ height: `${h}px` }}></div>
        ))}
      </div>
    </div>
  )
}

/** Input level + loudness gauges and the spectrum strip. */
export default function MeterGrid() {
  const { level, loudness } = useMeters(150)

  return (
    <div className="nodes-container">
      <NodeCard title="Input Level">
        <RadialGauge percent={level.percent} value={level.value} unit="dBFS" />
      </NodeCard>

      <NodeCard title="Loudness">
        <RadialGauge
          percent={loudness.percent}
          value={loudness.value}
          unit="LUFS"
          color="var(--text-light)"
        />
      </NodeCard>

      <SpectrumCard />
    </div>
  )
}
