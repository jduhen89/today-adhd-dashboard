import { createContext, useContext, useEffect, useReducer, useState } from 'react'
import { loadState, reducer, rollDay, saveState } from './store.js'

export const DashboardContext = createContext(null)

/** App state with localStorage persistence and a daily roll-over check. */
export function useDashboardState() {
  const [state, dispatch] = useReducer(reducer, undefined, loadState)

  useEffect(() => {
    saveState(state)
  }, [state])

  // If the tab stays open past midnight, start the new day on the next focus.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return
      const rolled = rollDay(state)
      if (rolled !== state) dispatch({ type: 'data/replace', state: rolled })
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [state])

  return [state, dispatch]
}

export function useDashboard() {
  const ctx = useContext(DashboardContext)
  if (!ctx) throw new Error('useDashboard must be used inside <DashboardContext.Provider>')
  return ctx
}

/** Current time, refreshed every `ms` (aligned to the next whole second). */
export function useNow(ms = 1000) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    let id
    const align = setTimeout(() => {
      setNow(new Date())
      id = setInterval(() => setNow(new Date()), ms)
    }, 1000 - (Date.now() % 1000))
    return () => {
      clearTimeout(align)
      clearInterval(id)
    }
  }, [ms])
  return now
}

/** True when the OS asks for reduced motion. */
export function usePrefersReducedMotion() {
  const query = '(prefers-reduced-motion: reduce)'
  const [reduced, setReduced] = useState(() => typeof matchMedia === 'function' && matchMedia(query).matches)
  useEffect(() => {
    const mq = matchMedia(query)
    const on = () => setReduced(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return reduced
}
