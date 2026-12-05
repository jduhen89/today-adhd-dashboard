import { useState } from 'react'
import useInterval from './useInterval.js'

// Before the first tick the gauges are empty while showing these readouts,
// exactly like the static markup of the original design.
const INITIAL = {
  level: { value: -12, percent: 0 },
  loudness: { value: -18, percent: 0 },
}

function sample() {
  const db = -18 + Math.random() * 15
  const lufs = -20 + Math.random() * 6
  return {
    level: { value: Math.round(db), percent: Math.max(0, (db + 60) / 60) },
    loudness: { value: Math.round(lufs), percent: Math.max(0, (lufs + 40) / 40) },
  }
}

/** Simulated input level (dBFS) and loudness (LUFS) readings. */
export default function useMeters(intervalMs = 150) {
  const [meters, setMeters] = useState(INITIAL)
  useInterval(() => setMeters(sample()), intervalMs)
  return meters
}
