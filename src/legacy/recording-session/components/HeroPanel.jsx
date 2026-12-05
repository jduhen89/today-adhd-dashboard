import Waveform from './Waveform.jsx'
import TimerOverlay from './TimerOverlay.jsx'
import { MicIcon } from './icons.jsx'
import './HeroPanel.css'

export default function HeroPanel({ title, subtitle, inputSource, takeLabel, initialSeconds }) {
  return (
    <section className="hero-panel">
      <div className="hero-header">
        <h1 className="session-title">
          {title}
          <span>{subtitle}</span>
        </h1>
        <div className="input-source">
          <MicIcon />
          {inputSource}
        </div>
      </div>

      <Waveform />

      <TimerOverlay takeLabel={takeLabel} initialSeconds={initialSeconds} />
    </section>
  )
}
