import { forwardRef, useState } from 'react'
import { useDashboard } from '../state/useDashboard.js'

/**
 * Brain-dump field: one line, Enter saves to the inbox. Nothing to decide now,
 * so a stray thought leaves working memory in two seconds.
 */
const QuickCapture = forwardRef(function QuickCapture({ compact = false, onSaved }, ref) {
  const { dispatch } = useDashboard()
  const [text, setText] = useState('')
  const [saved, setSaved] = useState(false)

  function submit(e) {
    e.preventDefault()
    if (!text.trim()) return
    dispatch({ type: 'inbox/add', text })
    setText('')
    setSaved(true)
    onSaved?.()
    window.setTimeout(() => setSaved(false), 1600)
  }

  return (
    <form className={`capture${compact ? ' capture--compact' : ''}`} onSubmit={submit} aria-label="Brain dump">
      <label className="capture__label" htmlFor="capture-input">
        Brain dump
      </label>
      <div className="capture__row">
        <input
          ref={ref}
          id="capture-input"
          className="field"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a thought, press Enter"
          autoComplete="off"
          enterKeyHint="done"
        />
        <button type="submit" className="btn btn--solid" disabled={!text.trim()}>
          Save thought
        </button>
      </div>
      <p className="capture__hint" aria-live="polite">
        {saved ? 'Saved to your inbox. Back to what you were doing.' : 'Press N from anywhere to jump here.'}
      </p>
    </form>
  )
})

export default QuickCapture
