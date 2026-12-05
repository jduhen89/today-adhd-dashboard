import useClock from '../hooks/useClock.js'
import PillTag from './PillTag.jsx'
import CircleButton from './CircleButton.jsx'
import { ChevronDownIcon, GearIcon } from './icons.jsx'
import './TopBar.css'

function Clock() {
  const { time, ampm } = useClock()
  return (
    <div className="time-display">
      {time} <span>{ampm}</span>
    </div>
  )
}

function Logo({ name }) {
  return (
    <div className="logo">
      <div className="logo-icon"></div>
      {name}
    </div>
  )
}

export default function TopBar({ brand = 'a.Record' }) {
  return (
    <header className="top-bar">
      <div className="brand-time">
        <Clock />
        <Logo name={brand} />
      </div>

      <div className="top-controls">
        <PillTag icon={<ChevronDownIcon />}>about session</PillTag>
        <PillTag icon={<ChevronDownIcon />}>settings.</PillTag>
        <CircleButton>
          <GearIcon />
        </CircleButton>
      </div>
    </header>
  )
}
