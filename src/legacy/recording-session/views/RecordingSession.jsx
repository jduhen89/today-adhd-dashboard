import TopBar from '../components/TopBar.jsx'
import HeroPanel from '../components/HeroPanel.jsx'
import StatusCard from '../components/StatusCard.jsx'
import MeterGrid from '../components/MeterGrid.jsx'
import ActionPanel from '../components/ActionPanel.jsx'
import './RecordingSession.css'

const session = {
  title: 'Vocal tracking.',
  subtitle: 'capturing high-fidelity audio data for current project.',
  inputSource: 'Neumann U87',
  takeLabel: 'Block A - Take 04',
  elapsedSeconds: 14 * 60 + 32,
  format: '24-bit / 48kHz',
  available: '4.2 TB',
}

export default function RecordingSession() {
  return (
    <div className="dashboard">
      <TopBar />

      <main className="main-grid">
        <HeroPanel
          title={session.title}
          subtitle={session.subtitle}
          inputSource={session.inputSource}
          takeLabel={session.takeLabel}
          initialSeconds={session.elapsedSeconds}
        />

        <aside className="controls-grid">
          <StatusCard label="Recording Active" sub="Writing to local disk" />
          <MeterGrid />
          <ActionPanel format={session.format} available={session.available} />
        </aside>
      </main>
    </div>
  )
}
