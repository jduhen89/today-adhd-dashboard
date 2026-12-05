import { useState } from 'react'
import useInterval from './useInterval.js'

/** Simulated spectrum bar heights (px), weighted towards the centre bars. */
export default function useSpectrum(numBars = 12, intervalMs = 80) {
  const [heights, setHeights] = useState(() => Array(numBars).fill(10))

  useInterval(() => {
    setHeights(
      Array.from({ length: numBars }, (_, index) => {
        const centerFactor = 1 - Math.abs(index / numBars - 0.5) * 2
        return 4 + Math.random() * 20 * (0.4 + centerFactor)
      }),
    )
  }, intervalMs)

  return heights
}
