import { useState } from 'react'
import useInterval from './useInterval.js'

function formatClock(now) {
  const hours24 = now.getHours()
  const ampm = hours24 >= 12 ? 'PM' : 'AM'
  const hours = hours24 % 12 || 12
  const minutes = now.getMinutes().toString().padStart(2, '0')
  return { time: `${hours.toString().padStart(2, '0')}.${minutes}`, ampm }
}

/** Wall clock in the design's "HH.MM" + AM/PM format, refreshed every second. */
export default function useClock() {
  const [clock, setClock] = useState(() => formatClock(new Date()))
  useInterval(() => setClock(formatClock(new Date())), 1000)
  return clock
}
