export const STORAGE_KEY = 'adhd-dashboard:v1'
export const TOP_LIMIT = 3

let seq = 0
export const uid = (p = 'id') => `${p}_${Date.now().toString(36)}_${(seq++).toString(36)}`

export const DEFAULT_SETTINGS = {
  layout: 'now',
  theme: 'auto', // auto | lime | paper | dark (auto = dark when the system is dark, else lime)
  motion: 'calm', // still | calm | lively
  focusMins: 25,
  breakMins: 5,
  focusPresets: [10, 25, 45],
  warnAtMins: [10, 2], // heads-up before a focus block or event ends
  dayStart: '09:00',
  dayEnd: '18:00',
  areas: { work: 'Work', life: 'Life' },
  chime: false,
  weeklyGoodDays: 4, // a "good day" = at least one thing done; 3 flex days, never a streak reset
  rewards: ['Coffee from the good place', '15 min of a show', 'Walk round the block'],
}

export const DEFAULT_ROUTINES = {
  launch: [
    { id: 'r_meds', label: 'Take meds with water' },
    { id: 'r_breakfast', label: 'Eat something with protein' },
    { id: 'r_pick', label: 'Pick today’s top 3' },
  ],
  shutdown: [
    { id: 'r_inbox', label: 'Empty the brain-dump inbox' },
    { id: 'r_tomorrow', label: 'Choose tomorrow’s first task' },
    { id: 'r_keys', label: 'Keys, bag and charger by the door' },
  ],
}

export function idleFocus() {
  return { status: 'idle', taskId: null, kind: 'focus', plannedSec: 0, startedAt: null, accumulatedSec: 0 }
}
