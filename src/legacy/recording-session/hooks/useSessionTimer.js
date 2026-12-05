import { useState } from 'react'
import useInterval from './useInterval.js'

function formatDuration(totalSeconds) {
  const h = Math.floor(totalSeconds / 3600).toString().padStart(2, '0')
  const m = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, '0')
  const s = (totalSeconds % 60).toString().padStart(2, '0')
  return `${h}:${m}:${s}`
}

/** Elapsed-time counter that ticks up once per second from `initialSeconds`. */
export default function useSessionTimer(initialSeconds = 0) {
  const [seconds, setSeconds] = useState(initialSeconds)
  useInterval(() => setSeconds((s) => s + 1), 1000)
  return formatDuration(seconds)
}
