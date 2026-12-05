import { useCallback, useEffect, useMemo, useState } from 'react'
import { DashboardContext, useDashboardState } from './state/useDashboard.js'
import TopBar from './shell/TopBar.jsx'
import Banners from './shell/Banners.jsx'
import Settings from './shell/Settings.jsx'
import DayStrip from './modules/DayStrip.jsx'
import { DayLayout, LanesLayout, NowLayout, OverviewLayout } from './layouts/Layouts.jsx'
import { MODES, modeFromHash } from './shell/modes.js'

const LAYOUTS = { now: NowLayout, day: DayLayout, lanes: LanesLayout, overview: OverviewLayout }

function useMediaQuery(query) {
  const [match, setMatch] = useState(() => typeof matchMedia === 'function' && matchMedia(query).matches)
  useEffect(() => {
    const mq = matchMedia(query)
    const on = () => setMatch(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [query])
  return match
}

function stillMotion() {
  return document.documentElement.dataset.motion === 'still' || matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Jump to the brain-dump box, wherever it sits in the current mode. */
function focusCapture() {
  const el = document.getElementById('capture-input')
  if (!el) return
  el.focus({ preventScroll: true })
  el.scrollIntoView({ block: 'center', behavior: stillMotion() ? 'auto' : 'smooth' })
}

/** Keep the address in step without adding history entries (and survive sandboxed frames). */
function writeHash(id) {
  try {
    history.replaceState(null, '', `#${id}`)
  } catch {
    /* sandboxed preview: the mode still changes, only the address doesn't */
  }
}

/**
 * The whole dashboard: one page, one top bar, the day strip, and the mode you
 * picked. Mode lives in the address (#now, #day, #lanes, #overview) and keys 1-4.
 */
export default function Dashboard() {
  const [state, dispatch] = useDashboardState()
  const ctx = useMemo(() => ({ state, dispatch }), [state, dispatch])
  const [mode, setMode] = useState(() => modeFromHash() || state.settings.layout || 'now')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const systemDark = useMediaQuery('(prefers-color-scheme: dark)')

  const { theme: themeSetting, motion } = state.settings
  const theme = themeSetting === 'auto' || !['lime', 'paper', 'dark'].includes(themeSetting) ? (systemDark ? 'dark' : 'lime') : themeSetting

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])
  useEffect(() => {
    document.documentElement.dataset.motion = motion
  }, [motion])

  const changeMode = useCallback(
    (id) => {
      setMode(id)
      dispatch({ type: 'settings/set', patch: { layout: id } })
      writeHash(id)
    },
    [dispatch],
  )

  // a typed or linked #hash also switches mode
  useEffect(() => {
    if (!modeFromHash()) writeHash(mode)
    const onHash = () => {
      const next = modeFromHash()
      if (!next) return
      setMode(next)
      dispatch({ type: 'settings/set', patch: { layout: next } })
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
    // run once: later changes arrive through hashchange
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const label = MODES.find((m) => m.id === mode)?.label
    document.title = `Today · ${label}`
  }, [mode])

  // keys: 1-4 switch mode, N jumps to the brain dump (never while typing)
  useEffect(() => {
    function onKey(e) {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.target.closest?.('input, textarea, select, [contenteditable="true"]')) return
      if (document.querySelector('dialog[open]')) return
      const m = MODES.find((x) => x.key === e.key)
      if (m) {
        e.preventDefault()
        changeMode(m.id)
      } else if (e.key === 'n' || e.key === 'N') {
        e.preventDefault()
        focusCapture()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [changeMode])

  const Layout = LAYOUTS[mode] || LAYOUTS.now
  const label = MODES.find((m) => m.id === mode)?.label

  return (
    <DashboardContext.Provider value={ctx}>
      <div className="app">
        <a
          className="skip-link"
          href="#main"
          onClick={(e) => {
            e.preventDefault()
            document.getElementById('main')?.focus()
          }}
        >
          Skip to main content
        </a>
        <TopBar mode={mode} onMode={changeMode} onBrainDump={focusCapture} onSettings={() => setSettingsOpen(true)} />
        <div className="wrap app__strip">
          <DayStrip />
        </div>
        <div className="wrap">
          <Banners mode={mode} onMode={changeMode} />
        </div>
        <main id="main" className="wrap view" key={mode} tabIndex={-1} aria-labelledby="mode-h">
          <h1 id="mode-h" className="sr-only">
            {label} mode
          </h1>
          <Layout />
        </main>
        <Settings open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      </div>
    </DashboardContext.Provider>
  )
}
