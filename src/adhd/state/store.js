import { dayKey } from '../lib/dates.js'
import { sampleState } from './sample.js'
import { STORAGE_KEY, TOP_LIMIT, uid, DEFAULT_SETTINGS, DEFAULT_ROUTINES, idleFocus } from './defaults.js'

export { STORAGE_KEY, TOP_LIMIT, DEFAULT_SETTINGS }

export function emptyState() {
  return {
    version: 1,
    sample: false,
    lastOpened: dayKey(),
    tasks: [],
    inbox: [],
    events: [],
    checkins: {},
    routines: DEFAULT_ROUTINES,
    routineDone: {},
    basics: {},
    log: {}, // { [day]: { starts } }
    welcomeBack: null, // previous visit's day, when the gap was 2+ days
    focus: idleFocus(),
    settings: DEFAULT_SETTINGS,
  }
}

/** Load saved state, or sample content on the very first visit. */
export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const saved = JSON.parse(raw)
      if (saved && saved.version === 1) {
        return rollDay({ ...emptyState(), ...saved, settings: { ...DEFAULT_SETTINGS, ...saved.settings } })
      }
    }
  } catch {
    /* storage unavailable or corrupt: start fresh */
  }
  return sampleState()
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    /* storage full or blocked: keep working in memory */
  }
}

/** A new day: unfinished today-tasks stay, marked as carried (never "overdue"). */
export function rollDay(state) {
  const today = dayKey()
  if (state.lastOpened === today) return state
  const gapDays = Math.round((new Date(today) - new Date(state.lastOpened)) / 86400000)
  return {
    ...state,
    lastOpened: today,
    welcomeBack: gapDays >= 2 ? state.lastOpened : null,
    tasks: state.tasks.map((t) =>
      t.list === 'today' && !t.doneAt && !t.carriedFrom ? { ...t, carriedFrom: state.lastOpened } : t,
    ),
    focus: state.focus.status === 'running' ? idleFocus() : state.focus,
  }
}

function elapsedSec(focus, now = Date.now()) {
  const running = focus.status === 'running' && focus.startedAt ? (now - focus.startedAt) / 1000 : 0
  return focus.accumulatedSec + running
}

export function focusElapsed(focus, now = Date.now()) {
  return elapsedSec(focus, now)
}

export function focusRemaining(focus, now = Date.now()) {
  return Math.max(0, focus.plannedSec - elapsedSec(focus, now))
}

export function focusProgress(focus, now = Date.now()) {
  if (!focus.plannedSec) return 0
  return Math.min(1, elapsedSec(focus, now) / focus.plannedSec)
}

/** Add the live focus session's time to its task, for estimate-vs-actual. */
function bankFocus(state) {
  const f = state.focus
  if (f.kind === 'break' || !f.taskId || (f.status !== 'running' && f.status !== 'paused')) return state.tasks
  const secs = Math.round(elapsedSec(f))
  if (secs < 1) return state.tasks
  return state.tasks.map((t) => (t.id === f.taskId ? { ...t, spentSec: (t.spentSec || 0) + secs } : t))
}

const today = () => dayKey()

export function reducer(state, action) {
  switch (action.type) {
    case 'task/add': {
      const { title, area = null, list = 'today', step = '', mins = null, effort = 'medium' } = action
      const clean = title.trim()
      if (!clean) return state
      const topCount = state.tasks.filter((t) => t.top && !t.doneAt).length
      const task = {
        id: uid('t'),
        title: clean,
        area,
        list,
        step: step.trim(),
        mins,
        effort,
        top: list === 'today' && topCount < TOP_LIMIT && action.top !== false,
        createdAt: Date.now(),
        doneAt: null,
        carriedFrom: null,
        note: '',
        spentSec: 0,
      }
      return { ...state, tasks: [...state.tasks, task] }
    }
    case 'task/update':
      return {
        ...state,
        tasks: state.tasks.map((t) => (t.id === action.id ? { ...t, ...action.patch } : t)),
      }
    case 'task/toggleDone': {
      const banked = state.focus.taskId === action.id ? bankFocus(state) : state.tasks
      const topCount = state.tasks.filter((t) => t.top && !t.doneAt).length
      // Done: leave the top 3 but remember it was there. Undone: go back if there's room.
      const tasks = banked.map((t) => {
        if (t.id !== action.id) return t
        if (t.doneAt) return { ...t, doneAt: null, top: Boolean(t.wasTop) && topCount < TOP_LIMIT, wasTop: false }
        return { ...t, doneAt: Date.now(), top: false, wasTop: t.top }
      })
      const focus = state.focus.taskId === action.id ? idleFocus() : state.focus
      return { ...state, tasks, focus }
    }
    case 'task/toggleTop': {
      const target = state.tasks.find((t) => t.id === action.id)
      if (!target) return state
      const topCount = state.tasks.filter((t) => t.top && !t.doneAt).length
      if (!target.top && topCount >= TOP_LIMIT) return state
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.id ? { ...t, top: !t.top, list: !t.top ? 'today' : t.list } : t,
        ),
      }
    }
    case 'task/move':
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.id
            ? { ...t, list: action.list, top: action.list === 'today' ? t.top : false, carriedFrom: null }
            : t,
        ),
      }
    case 'task/delete':
      return {
        ...state,
        tasks: state.tasks.filter((t) => t.id !== action.id),
        focus: state.focus.taskId === action.id ? idleFocus() : state.focus,
      }
    case 'task/acceptCarried':
      return { ...state, tasks: state.tasks.map((t) => (t.carriedFrom ? { ...t, carriedFrom: null } : t)) }
    case 'task/parkCarried':
      return {
        ...state,
        tasks: state.tasks.map((t) => (t.carriedFrom ? { ...t, carriedFrom: null, list: 'later', top: false } : t)),
      }

    case 'inbox/add': {
      const text = action.text.trim()
      if (!text) return state
      return { ...state, inbox: [{ id: uid('i'), text, createdAt: Date.now() }, ...state.inbox] }
    }
    case 'inbox/delete':
      return { ...state, inbox: state.inbox.filter((i) => i.id !== action.id) }
    case 'inbox/toTask': {
      const item = state.inbox.find((i) => i.id === action.id)
      if (!item) return state
      const next = reducer(state, { type: 'task/add', title: item.text, area: action.area, list: action.list, top: false })
      return { ...next, inbox: next.inbox.filter((i) => i.id !== action.id) }
    }

    case 'event/add': {
      if (!action.title.trim() || !action.time) return state
      const ev = { id: uid('e'), title: action.title.trim(), time: action.time, date: action.date || today() }
      return { ...state, events: [...state.events, ev] }
    }
    case 'event/delete':
      return { ...state, events: state.events.filter((e) => e.id !== action.id) }

    case 'checkin/set':
      return {
        ...state,
        checkins: { ...state.checkins, [today()]: { ...state.checkins[today()], ...action.patch, at: Date.now() } },
      }

    case 'routine/toggle': {
      const d = today()
      const day = { ...(state.routineDone[d] || {}) }
      day[action.id] = !day[action.id]
      return { ...state, routineDone: { ...state.routineDone, [d]: day } }
    }

    case 'basics/bump': {
      const d = today()
      const day = { water: 0, meals: 0, move: 0, meds: null, ...(state.basics[d] || {}) }
      if (action.key === 'meds') day.meds = day.meds ? null : Date.now()
      else day[action.key] = Math.max(0, (day[action.key] || 0) + (action.by ?? 1))
      return { ...state, basics: { ...state.basics, [d]: day } }
    }

    case 'focus/start': {
      const kind = action.kind || 'focus' // focus | break | flow (count-up, no end)
      const mins =
        kind === 'flow' ? 0 : action.mins ?? (kind === 'break' ? state.settings.breakMins : state.settings.focusMins)
      const d = today()
      const log = { ...state.log, [d]: { ...(state.log?.[d] || {}), starts: (state.log?.[d]?.starts || 0) + 1 } }
      return {
        ...state,
        log,
        focus: {
          status: 'running',
          taskId: kind !== 'break' ? action.taskId ?? state.focus.taskId : null,
          kind,
          plannedSec: mins * 60,
          startedAt: Date.now(),
          accumulatedSec: 0,
        },
      }
    }
    case 'focus/pause': {
      if (state.focus.status !== 'running') return state
      return {
        ...state,
        focus: { ...state.focus, status: 'paused', accumulatedSec: elapsedSec(state.focus), startedAt: null },
      }
    }
    case 'focus/resume':
      if (state.focus.status !== 'paused') return state
      return { ...state, focus: { ...state.focus, status: 'running', startedAt: Date.now() } }
    case 'focus/extend':
      return { ...state, focus: { ...state.focus, plannedSec: state.focus.plannedSec + (action.mins || 5) * 60 } }
    case 'focus/finish':
      return {
        ...state,
        tasks: bankFocus(state),
        focus: { ...state.focus, status: 'done', accumulatedSec: elapsedSec(state.focus), startedAt: null },
      }
    case 'focus/reset':
      return { ...state, tasks: bankFocus(state), focus: idleFocus() }
    case 'focus/select':
      return { ...state, focus: { ...idleFocus(), taskId: action.taskId } }

    case 'welcome/dismiss':
      return { ...state, welcomeBack: null }

    case 'settings/set':
      return { ...state, settings: { ...state.settings, ...action.patch } }

    case 'data/clearSample':
      return { ...emptyState(), settings: state.settings }
    case 'data/replace':
      return action.state

    default:
      return state
  }
}

// ---- selectors -------------------------------------------------------------

export const todayTasks = (s) => s.tasks.filter((t) => t.list === 'today' && !t.doneAt)
export const topTasks = (s) => s.tasks.filter((t) => t.top && !t.doneAt)
export const laterTasks = (s) => s.tasks.filter((t) => t.list === 'later' && !t.doneAt)
export const doneToday = (s) => {
  const d = dayKey()
  return s.tasks.filter((t) => t.doneAt && dayKey(new Date(t.doneAt)) === d)
}
export const carriedTasks = (s) => s.tasks.filter((t) => t.carriedFrom && !t.doneAt)
export const todaysEvents = (s) =>
  s.events.filter((e) => e.date === dayKey()).sort((a, b) => a.time.localeCompare(b.time))
/** Days in the last 7 (today included) with at least one thing done. */
export const goodDaysThisWeek = (s) => {
  const days = new Set()
  const since = Date.now() - 6 * 86400000
  for (const t of s.tasks) if (t.doneAt && t.doneAt >= new Date(dayKey(new Date(since))).getTime()) days.add(dayKey(new Date(t.doneAt)))
  return days.size
}
export const startsToday = (s) => s.log?.[dayKey()]?.starts || 0

/** All of today's top 3 are done (and at least one was picked). */
export const topThreeDone = (s) => topTasks(s).length === 0 && doneToday(s).some((t) => t.wasTop)

export const currentTask = (s) =>
  s.tasks.find((t) => t.id === s.focus.taskId && !t.doneAt) || topTasks(s)[0] || todayTasks(s)[0] || null
