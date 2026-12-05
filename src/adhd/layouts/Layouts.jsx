import { useDashboard } from '../state/useDashboard.js'
import { laterTasks, todayTasks } from '../state/store.js'
import NowCard from '../modules/NowCard.jsx'
import FocusTimer from '../modules/FocusTimer.jsx'
import NextUp from '../modules/NextUp.jsx'
import TodayList from '../modules/TodayList.jsx'
import LaterList from '../modules/LaterList.jsx'
import Inbox from '../modules/Inbox.jsx'
import Wins from '../modules/Wins.jsx'
import DayTimeline from '../modules/DayTimeline.jsx'
import { Basics, EnergyCheck, Routine } from '../modules/SelfCare.jsx'
import QuickCapture from '../components/QuickCapture.jsx'

/** A module's fixed place. `o` is its position in the one-column phone order. */
function Slot({ o, children }) {
  return (
    <div className="slot" style={{ '--o': o }}>
      {children}
    </div>
  )
}

function CaptureCard() {
  return (
    <div className="module capture-module">
      <QuickCapture />
    </div>
  )
}

/** "Focus" on a task row puts it on the Now card. Hidden while a timer runs. */
function useFocusHandler() {
  const { state, dispatch } = useDashboard()
  const busy = state.focus.status === 'running' || state.focus.status === 'paused'
  if (busy) return undefined
  return (task) => {
    dispatch({ type: 'focus/select', taskId: task.id })
    const still = document.documentElement.dataset.motion === 'still' || matchMedia('(prefers-reduced-motion: reduce)').matches
    document.querySelector('.now')?.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' })
  }
}

/* 1. Now: one big card, the timer, the next fixed time, brain dump, top 3. */
export function NowLayout() {
  const onFocus = useFocusHandler()
  return (
    <>
      <div className="layout layout--now">
        <div className="col">
          <Slot o={1}>
            <NowCard size="large" />
          </Slot>
          <Slot o={4}>
            <CaptureCard />
          </Slot>
          <Slot o={5}>
            <TodayList onFocus={onFocus} />
          </Slot>
        </div>
        <div className="col">
          <Slot o={2}>
            <FocusTimer size={220} />
          </Slot>
          <Slot o={3}>
            <NextUp limit={3} />
          </Slot>
        </div>
      </div>
      <p className="more-line">
        Energy, basics and wins are in <a href="#overview">Overview</a>. Sorting and planning are in <a href="#lanes">Lanes</a>.
      </p>
    </>
  )
}

/* 2. Day: the hours with fixed times, the Now card beside them. */
export function DayLayout() {
  return (
    <div className="layout layout--day">
      <div className="col">
        <Slot o={1}>
          <DayTimeline />
        </Slot>
      </div>
      <div className="col">
        <Slot o={2}>
          <NowCard size="compact" />
        </Slot>
        <Slot o={3}>
          <FocusTimer size={168} />
        </Slot>
        <Slot o={4}>
          <NextUp limit={5} />
        </Slot>
        <Slot o={5}>
          <CaptureCard />
        </Slot>
      </div>
    </div>
  )
}

function Lane({ id, title, hint, children }) {
  return (
    <section className={`lane lane--${id}`} aria-labelledby={`lane-${id}`}>
      <div className="lane__head">
        <h2 id={`lane-${id}`} className="lane__title">
          {title}
        </h2>
        <span className="lane__hint">{hint}</span>
      </div>
      {children}
    </section>
  )
}

/* 3. Lanes: doing, up next, parked, to sort. */
export function LanesLayout() {
  const { state } = useDashboard()
  const onFocus = useFocusHandler()
  return (
    <div className="layout layout--lanes">
      <Lane id="now" title="Doing" hint="one thing">
        <NowCard size="compact" />
        {state.focus.status !== 'idle' && <FocusTimer size={168} showPresets={false} />}
      </Lane>
      <Lane id="next" title="Up next" hint={`${todayTasks(state).length} for today`}>
        <TodayList onFocus={onFocus} />
      </Lane>
      <Lane id="later" title="Parked" hint={`${laterTasks(state).length} later`}>
        <LaterList />
      </Lane>
      <Lane id="sort" title="To sort" hint={`${state.inbox.length} in inbox`}>
        <CaptureCard />
        <Inbox limit={8} />
      </Lane>
    </div>
  )
}

/* 4. Overview: everything, each module in a fixed place. */
export function OverviewLayout() {
  const onFocus = useFocusHandler()
  return (
    <div className="layout layout--overview">
      <div className="col">
        <Slot o={1}>
          <NowCard size="compact" />
        </Slot>
        <Slot o={4}>
          <TodayList onFocus={onFocus} showLater />
        </Slot>
      </div>
      <div className="col">
        <Slot o={2}>
          <FocusTimer size={180} />
        </Slot>
        <Slot o={3}>
          <NextUp limit={4} />
        </Slot>
        <Slot o={10}>
          <Wins />
        </Slot>
      </div>
      <div className="col col--wide">
        <Slot o={5}>
          <EnergyCheck />
        </Slot>
        <Slot o={6}>
          <CaptureCard />
        </Slot>
        <Slot o={7}>
          <Inbox />
        </Slot>
        <Slot o={8}>
          <Basics />
        </Slot>
        <Slot o={9}>
          <Routine />
        </Slot>
      </div>
    </div>
  )
}
