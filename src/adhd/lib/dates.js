// Local-time helpers. Never use toISOString for "today": it is UTC.

export function dayKey(d = new Date()) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** "HH:MM" on the given day → Date (local). */
export function atTime(hhmm, base = new Date()) {
  const [h, m] = hhmm.split(':').map(Number)
  const d = new Date(base)
  d.setHours(h, m, 0, 0)
  return d
}

export function minutesBetween(a, b) {
  return Math.round((b.getTime() - a.getTime()) / 60000)
}

/** 95 → "1 h 35 min", 40 → "40 min", 0 → "now". */
export function humanMinutes(total) {
  const mins = Math.max(0, Math.round(total))
  if (mins === 0) return 'now'
  const h = Math.floor(mins / 60)
  const m = mins % 60
  if (h === 0) return `${m} min`
  if (m === 0) return `${h} h`
  return `${h} h ${m} min`
}

export function clock(d, { seconds = false } = {}) {
  const h = String(d.getHours()).padStart(2, '0')
  const m = String(d.getMinutes()).padStart(2, '0')
  if (!seconds) return `${h}:${m}`
  return `${h}:${m}:${String(d.getSeconds()).padStart(2, '0')}`
}

export function mmss(totalSeconds) {
  const s = Math.max(0, Math.round(totalSeconds))
  const m = Math.floor(s / 60)
  return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

export function partOfDay(d = new Date()) {
  const h = d.getHours()
  if (h < 5) return 'night'
  if (h < 12) return 'morning'
  if (h < 17) return 'afternoon'
  if (h < 22) return 'evening'
  return 'night'
}

export const WEEKDAY = new Intl.DateTimeFormat(undefined, { weekday: 'long' })
export const LONG_DATE = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'long' })
