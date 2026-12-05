/** The four modes, each for a type of day. Keys 1-4 and #hash pick one. */
export const MODES = [
  { id: 'now', label: 'Now', key: '1', blurb: 'One thing at a time. For starting and low-energy days.' },
  { id: 'day', label: 'Day', key: '2', blurb: 'Your hours, with fixed times. For days with meetings.' },
  { id: 'lanes', label: 'Lanes', key: '3', blurb: 'Now, today, later, to sort. For planning and overwhelm.' },
  { id: 'overview', label: 'Overview', key: '4', blurb: 'Everything at once. For a morning check-in or evening review.' },
]

export const MODE_IDS = MODES.map((m) => m.id)

export function modeFromHash(hash = window.location.hash) {
  const id = hash.replace('#', '')
  return MODE_IDS.includes(id) ? id : null
}

/** Energy suggests a mode; it never switches it. */
export function suggestedMode(energy) {
  if (energy === 'low') return { id: 'now', why: 'Low energy today. Now mode keeps it to one thing.' }
  if (energy === 'high') return { id: 'lanes', why: 'High energy. Lanes is good for sorting the whole list.' }
  return null
}
