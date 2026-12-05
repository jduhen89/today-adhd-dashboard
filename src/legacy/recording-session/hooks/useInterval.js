import { useEffect, useRef } from 'react'

/**
 * Runs `callback` every `delay` ms. The latest callback is always used,
 * so callers don't need to memoize it.
 */
export default function useInterval(callback, delay) {
  const savedCallback = useRef(callback)

  useEffect(() => {
    savedCallback.current = callback
  }, [callback])

  useEffect(() => {
    if (delay == null) return undefined
    const id = setInterval(() => savedCallback.current(), delay)
    return () => clearInterval(id)
  }, [delay])
}
