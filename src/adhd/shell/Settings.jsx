import { useEffect, useRef, useState } from 'react'
import { useDashboard } from '../state/useDashboard.js'
import { dayKey } from '../lib/dates.js'
import { emptyState, rollDay } from '../state/store.js'
import { MODES } from './modes.js'

const THEMES = [
  { id: 'auto', label: 'Auto' },
  { id: 'lime', label: 'Lime' },
  { id: 'paper', label: 'Paper' },
  { id: 'dark', label: 'Dark' },
]
const MOTION = [
  { id: 'still', label: 'Still', hint: 'Nothing moves. Changes just appear.' },
  { id: 'calm', label: 'Calm', hint: 'Short feedback when you act, under half a second. Nothing loops.' },
  { id: 'lively', label: 'Lively', hint: 'A bit more bounce, and a small moment when your top 3 are done.' },
]

function Radio({ name, options, value, onChange }) {
  return (
    <div className="segmented" role="radiogroup" aria-labelledby={`${name}-label`}>
      {options.map((o) => (
        <button key={o.id} type="button" role="radio" aria-checked={value === o.id} className="chip" onClick={() => onChange(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

function clampInt(v, min, max, fallback) {
  const n = Math.round(Number(v))
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback
}

/** Every setting in one panel: look, timer, day, words, data. */
export default function Settings({ open, onClose }) {
  const ref = useRef(null)
  const { state, dispatch } = useDashboard()
  const s = state.settings
  const set = (patch) => dispatch({ type: 'settings/set', patch })
  const [rewards, setRewards] = useState(s.rewards.join('\n'))
  const [pending, setPending] = useState(null) // imported state waiting for a yes
  const [confirmWipe, setConfirmWipe] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) {
      setRewards(s.rewards.join('\n'))
      d.showModal()
    }
    if (!open && d.open) d.close()
    // s.rewards only seeds the field when the panel opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  function exportData() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `today-dashboard-${dayKey()}.json`
    a.click()
    URL.revokeObjectURL(url)
    setMessage('Saved a copy to your downloads. Open it on another device with “Load a copy”.')
  }

  async function importData(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const data = JSON.parse(await file.text())
      if (!data || data.version !== 1 || !Array.isArray(data.tasks)) throw new Error('shape')
      setPending(data)
      setMessage('')
    } catch {
      setMessage('That file isn’t a dashboard copy. Nothing changed.')
    }
  }

  return (
    <dialog ref={ref} className="settings" aria-labelledby="settings-title" onClose={onClose}>
      <div className="settings__head">
        <h2 id="settings-title" className="settings__title">
          Settings
        </h2>
        <button type="button" className="btn btn--quiet" onClick={onClose}>
          Close
        </button>
      </div>

      <div className="settings__body">
        <section className="settings__group" aria-labelledby="set-look">
          <h3 id="set-look" className="settings__group-title">
            Look and motion
          </h3>
          <div className="setting">
            <span id="theme-label" className="label">
              Colours
            </span>
            <Radio name="theme" options={THEMES} value={s.theme} onChange={(theme) => set({ theme })} />
            <p className="hint">Auto uses Dark when your device is in dark mode, Lime otherwise.</p>
          </div>
          <div className="setting">
            <span id="motion-label" className="label">
              Motion
            </span>
            <Radio name="motion" options={MOTION} value={s.motion} onChange={(motion) => set({ motion })} />
            <p className="hint">{MOTION.find((m) => m.id === s.motion)?.hint} Your device’s “reduce motion” setting always wins.</p>
          </div>
        </section>

        <section className="settings__group" aria-labelledby="set-timer">
          <h3 id="set-timer" className="settings__group-title">
            Timer
          </h3>
          <div className="setting__row setting__row--3">
            <div className="setting">
              <label htmlFor="set-focus">Focus block (min)</label>
              <input
                id="set-focus"
                className="field field--num"
                type="number"
                min="2"
                max="120"
                value={s.focusMins}
                onChange={(e) => set({ focusMins: clampInt(e.target.value, 2, 120, 25) })}
              />
            </div>
            <div className="setting">
              <label htmlFor="set-break">Break (min)</label>
              <input
                id="set-break"
                className="field field--num"
                type="number"
                min="1"
                max="30"
                value={s.breakMins}
                onChange={(e) => set({ breakMins: clampInt(e.target.value, 1, 30, 5) })}
              />
            </div>
            <div className="setting">
              <span className="label" id="chime-label">
                Sound
              </span>
              <label className="tick">
                <input type="checkbox" checked={s.chime} onChange={(e) => set({ chime: e.target.checked })} />
                <span>Soft chime at the end</span>
              </label>
            </div>
          </div>
          <p className="hint">Heads-up at {s.warnAtMins[0]} and {s.warnAtMins[1]} minutes before a block ends, with a box to note where you stopped.</p>
        </section>

        <section className="settings__group" aria-labelledby="set-day">
          <h3 id="set-day" className="settings__group-title">
            Your day
          </h3>
          <div className="setting__row setting__row--3">
            <div className="setting">
              <label htmlFor="set-start">Day starts</label>
              <input id="set-start" className="field" type="time" value={s.dayStart} onChange={(e) => e.target.value && set({ dayStart: e.target.value })} />
            </div>
            <div className="setting">
              <label htmlFor="set-end">Day ends</label>
              <input id="set-end" className="field" type="time" value={s.dayEnd} onChange={(e) => e.target.value && set({ dayEnd: e.target.value })} />
            </div>
            <div className="setting">
              <label htmlFor="set-week">Good days a week</label>
              <select id="set-week" className="field" value={s.weeklyGoodDays} onChange={(e) => set({ weeklyGoodDays: Number(e.target.value) })}>
                {[3, 4, 5, 6, 7].map((n) => (
                  <option key={n} value={n}>
                    {n} of 7
                  </option>
                ))}
              </select>
            </div>
          </div>
          <p className="hint">A good day is any day with one thing done. The rest are flex days, so there’s no streak to break.</p>
          <div className="setting__row">
            {Object.entries(s.areas).map(([id, label]) => (
              <div className="setting" key={id}>
                <label htmlFor={`set-area-${id}`}>Tag name ({id === 'work' ? 'first' : 'second'})</label>
                <input
                  id={`set-area-${id}`}
                  className="field"
                  value={label}
                  maxLength={16}
                  onChange={(e) => set({ areas: { ...s.areas, [id]: e.target.value } })}
                  onBlur={(e) => !e.target.value.trim() && set({ areas: { ...s.areas, [id]: id === 'work' ? 'Work' : 'Life' } })}
                />
              </div>
            ))}
          </div>
          <div className="setting">
            <label htmlFor="set-rewards">Rewards you can pick from (one per line)</label>
            <textarea
              id="set-rewards"
              className="field"
              value={rewards}
              onChange={(e) => setRewards(e.target.value)}
              onBlur={() => {
                const list = rewards
                  .split('\n')
                  .map((r) => r.trim())
                  .filter(Boolean)
                  .slice(0, 8)
                set({ rewards: list.length ? list : s.rewards })
              }}
            />
          </div>
        </section>

        <section className="settings__group" aria-labelledby="set-keys">
          <h3 id="set-keys" className="settings__group-title">
            Keyboard
          </h3>
          <ul className="shortcut-list">
            {MODES.map((m) => (
              <li key={m.id}>
                <span className="kbd">{m.key}</span> {m.label}: {m.blurb}
              </li>
            ))}
            <li>
              <span className="kbd">N</span> Brain dump: jump to the box from anywhere
            </li>
            <li>
              <span className="kbd">Esc</span> Close this panel
            </li>
          </ul>
        </section>

        <section className="settings__group" aria-labelledby="set-data">
          <h3 id="set-data" className="settings__group-title">
            Your data
          </h3>
          <p className="hint">Everything stays in this browser on this device. Save a copy to move it to your phone or keep a backup.</p>
          <div className="banner__actions">
            <button type="button" className="btn btn--quiet" onClick={exportData}>
              Save a copy
            </button>
            <input id="import-file" className="sr-only file-input" type="file" accept="application/json,.json" onChange={importData} />
            <label className="btn btn--quiet" htmlFor="import-file">
              Load a copy
            </label>
            <button type="button" className="btn btn--quiet" onClick={() => setConfirmWipe(true)}>
              {state.sample ? 'Clear sample content' : 'Start fresh'}
            </button>
          </div>
          <p className="hint" role="status">
            {message}
          </p>

          {pending && (
            <div className="confirm" role="alert">
              <p>
                Replace everything here with that copy ({pending.tasks.length} tasks)? What’s on this device now will be gone.
              </p>
              <div className="banner__actions">
                <button
                  type="button"
                  className="btn btn--solid"
                  onClick={() => {
                    dispatch({ type: 'data/replace', state: rollDay({ ...emptyState(), ...pending, settings: { ...s, ...pending.settings } }) })
                    setPending(null)
                    setMessage('Loaded. You’re all set.')
                  }}
                >
                  Replace
                </button>
                <button type="button" className="btn btn--quiet" onClick={() => setPending(null)}>
                  Keep what’s here
                </button>
              </div>
            </div>
          )}

          {confirmWipe && (
            <div className="confirm" role="alert">
              <p>
                {state.sample
                  ? 'Remove the sample tasks and start with an empty day? Your settings stay.'
                  : 'Delete all tasks, notes and history on this device? Your settings stay. Save a copy first if unsure.'}
              </p>
              <div className="banner__actions">
                <button
                  type="button"
                  className="btn btn--danger"
                  onClick={() => {
                    dispatch({ type: 'data/clearSample' })
                    setConfirmWipe(false)
                    setMessage('Done. Fresh start.')
                  }}
                >
                  {state.sample ? 'Clear sample' : 'Delete everything'}
                </button>
                <button type="button" className="btn btn--quiet" onClick={() => setConfirmWipe(false)}>
                  Cancel
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </dialog>
  )
}
