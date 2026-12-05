import { dayKey, clock } from '../lib/dates.js'
import { DEFAULT_ROUTINES, DEFAULT_SETTINGS, idleFocus } from './defaults.js'

/** Time `mins` from now, rounded to 5 minutes, as "HH:MM" (clamped to today). */
function inMinutes(mins) {
  const d = new Date(Date.now() + mins * 60000)
  d.setMinutes(Math.round(d.getMinutes() / 5) * 5, 0, 0)
  const end = new Date()
  end.setHours(23, 55, 0, 0)
  return clock(d > end ? end : d)
}

/** First-visit content, so the dashboard opens mid-use. One click clears it. */
export function sampleState() {
  const now = Date.now()
  const d = dayKey()
  const t = (id, title, area, list, extra = {}) => ({
    id,
    title,
    area,
    list,
    step: '',
    mins: null,
    top: false,
    createdAt: now - 86400000,
    doneAt: null,
    carriedFrom: null,
    note: '',
    spentSec: 0,
    effort: 'medium',
    ...extra,
  })

  return {
    version: 1,
    sample: true,
    lastOpened: d,
    tasks: [
      t('t_budget', 'Send the Q1 budget draft to Sam', 'work', 'today', {
        top: true,
        step: 'Open the spreadsheet and fix the travel row',
        mins: 25,
        effort: 'heavy',
      }),
      t('t_dentist', 'Book a dentist check-up', 'life', 'today', {
        top: true,
        step: 'Find the practice’s number in your email',
        mins: 10,
        effort: 'light',
      }),
      t('t_slides', 'Review the onboarding slides', 'work', 'today', {
        top: true,
        step: 'Read slides 1 to 5 only',
        mins: 20,
        effort: 'medium',
      }),
      t('t_landlord', 'Reply to the landlord about the boiler', 'life', 'today', { mins: 10, effort: 'light' }),
      t('t_gift', 'Order a birthday present for Mum', 'life', 'today', { mins: 15, effort: 'light' }),
      t('t_passport', 'Renew passport', 'life', 'later'),
      t('t_car', 'Clear out the car', 'life', 'later'),
      t('t_shortcuts', 'Learn five Figma shortcuts', 'work', 'later'),
      t('t_stretch', 'Stretch for 5 minutes', 'life', 'today', { doneAt: now - 2 * 3600000, mins: 5, spentSec: 360 }),
      t('t_plants', 'Water the plants', 'life', 'today', { doneAt: now - 2 * 86400000 }),
      t('t_invoice', 'Send the March invoice', 'work', 'today', { doneAt: now - 3 * 86400000 }),
      t('t_bill', 'Pay the electricity bill', 'life', 'today', { doneAt: now - 3600000, mins: 5, spentSec: 840 }),
    ],
    inbox: [
      { id: 'i_priya', text: 'Ask Priya if Thursday still works', createdAt: now - 1800000 },
      { id: 'i_milk', text: 'Oat milk, batteries', createdAt: now - 3600000 },
      { id: 'i_review', text: 'Idea: 10-minute review every Friday', createdAt: now - 7200000 },
    ],
    events: [
      { id: 'e_standup', title: 'Team stand-up', time: inMinutes(40), date: d },
      { id: 'e_pharmacy', title: 'Pick up prescription', time: inMinutes(190), date: d },
      { id: 'e_call', title: 'Call Mum', time: inMinutes(330), date: d },
    ],
    checkins: {},
    routines: DEFAULT_ROUTINES,
    routineDone: { [d]: { r_meds: true } },
    basics: { [d]: { water: 2, meals: 1, move: 0, meds: now - 3 * 3600000 } },
    log: { [d]: { starts: 2 } },
    welcomeBack: null,
    focus: { ...idleFocus(), taskId: 't_budget' },
    settings: DEFAULT_SETTINGS,
  }
}
