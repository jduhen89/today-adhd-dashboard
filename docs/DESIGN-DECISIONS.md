# ADHD daily dashboard: design decisions

Sources: the research report in `/home/user/reports/ADHD daily dashboard design.md` (6 expert lenses),
the design-taste baseline check of the old recording screen, a Jobs-to-be-Done framing and a
council. The council was one model playing five advisors in a single pass, not five separate models.

## 1. Framing (strategy-frameworks:think → Jobs to be Done)

**Why JTBD:** the problem is "what does one person really need from a daily tool, and why do
these tools get abandoned", which is a hiring/switching question, not a feature list.

- **Core job:** when I sit down with too much in my head and no feel for the time, I want to see the
  one thing to do now, how much time I really have, and that nothing is lost, so I can start without
  spiralling and end the day feeling I did enough.
- **Emotional jobs:** feel calm, avoid guilt, see progress. **Social job:** be reliable to others.
- **Real competitor:** paper lists and memory (ADDitude survey: most readers prefer paper). So it must
  be as quick as paper, need nothing set up, and only add what paper can't: live time, the next fixed
  thing, a timer.
- **Abandonment loop to break** (UX research): novelty fades in 1 to 3 weeks → setup burden → overdue
  guilt → avoidance → delete.

## 2. Council: layout, navigation, colour, animation

**Question:** which layouts, navigation, palette and motion should this dashboard use so one adult
with ADHD keeps opening it every day?

### Advisors

1. **Contrarian.** Five switchable layouts is an app-hopping machine built into the app: mornings get
   spent choosing a view instead of starting. A dense "everything" default recreates the overwhelm.
   Local-only data means laptop and phone never match, and a cleared browser wipes it. Most likely
   failure: by week 3 the sample data is still there and the tab is closed.
2. **First-principles thinker.** The job needs three things on screen: the Now card, visible time,
   and capture. The rest is one key away. If there are several layouts, they should differ by *type of
   day*, not by taste. No colour is "ADHD-calming" (accessibility research), so choose colour by
   contrast, comfort and the user's choice, and keep saturated colour scarce so it means something.
3. **Expansionist.** Layouts tied to day types can fight abandonment by giving variety without
   chaos. The lime identity makes it feel like *yours*. Bigger wins later: calendar sync, an
   installable phone app, a weekly review.
4. **Outsider.** "a.Record", "flow", "launch list": plain words please. Why are there five views of
   the same list? Open on the one thing to do. A big lime screen hurts my eyes. Buttons should say
   what they do.
5. **Executor.** Ship four modes from one set of modules: Now (default), Day, Lanes, Overview. Cut the
   Work/Home split as a layout and make the area a tag instead. Add export/import so data can move
   between devices. Three themes, motion still by default, all settings in one panel.

### Blind review (answers shuffled as A to E)
- **Strongest:** the app-hopping warning together with "layouts by day type". They resolve each other:
  the modes are named after the day you're having, the switcher is quiet, and the layout never
  changes by itself (behavioural research: changing layout for novelty is an anti-pattern).
- **Weakest right now:** calendar sync. A local web app can't use the calendar connector. Parked.
- **What all five missed:** you'll use both laptop and phone, so data has to move between them
  (export/import), and every mode needs a real phone layout. The design-taste baseline also showed the
  old screen ran 101 px off a phone screen.

### Chairman's call
- **Layout:** four modes, each for a type of day. Each module keeps a fixed place within a mode, and
  nothing re-orders itself.
  1. **Now** (default): one big Now card, timer disc, next fixed time, brain dump, compact top 3.
     For starting, low-energy days, getting back on track.
  2. **Day:** vertical hour-by-hour timeline with a "now" line and fixed times. For days with
     meetings and appointments (time blindness).
  3. **Lanes:** Now, Next, Later columns plus the inbox to sort. For overwhelm and planning.
  4. **Overview:** every module in a fixed grid. This is the old recording layout's structure,
     corrected. For a morning check-in or an evening review.
- **Navigation:** a single page with one top bar: date and clock, a four-tab mode switcher (keys 1 to 4,
  plus `#now` etc. in the address), Brain dump (key N) and Settings. The day strip sits under the bar
  in every mode. Your energy check-in suggests a mode in one line but never switches it.
- **Colour:** three themes, picked in Settings. Default **Lime, tamed** (pale lime-grey ground, olive-black
  text, lime only as a highlight on the Now card and the active tab). **Paper** (warm off-white,
  blue accent). **Dark** (soft charcoal, not pure black). Auto follows the system's dark setting.
  Red (#B3261E) only for errors; nothing is ever "overdue". Area tags use colour plus a text label.
- **Animation:** still by default. Settings offer Still / Calm (default) / Lively.
  - **Calm:** one-shot feedback ≤400 ms (check draws in, done counter ticks), 200 ms view crossfade,
    timer updates once a second in steps, no loops, no pulsing.
  - **Lively:** adds a one-time 600 ms "top 3 done" moment and slightly livelier hovers.
  - **Still**, and whenever the system asks for reduced motion: no transitions at all.
  - The waveform, spectrum, gauges and pulsing ring are removed (nothing loops without being asked).
- **What changed because of the advisors:** day-type modes instead of taste-based layouts
  (first principles + contrarian), export/import (missed point), lime kept but tamed (expansionist +
  outsider), plain labels (outsider), Work/Home as tags not a layout (executor).
- **Next steps:** (1) build the four modes on shared modules; (2) settings with themes, motion,
  timer lengths, day hours, rewards, export/import; (3) check every mode at 1440, 1024, 768, 390, 320.
- **Parked:** calendar sync, installable phone app (PWA), guided plan/shutdown ritual, weekly review,
  body-doubling link, monthly theme rotation for novelty.
- **Riskiest assumption:** that you'll open it every workday on the laptop. **Cheapest test:** clear the
  sample, use the Now mode for 5 workdays, and look at the "good days this week" bar on Friday.

## 3. Design system (design-taste-frontend: one system)

Fixes for the inconsistencies the checker and review found on the old screen:

| Old | New |
|---|---|
| 11 font sizes, down to 8 px | 6-step scale: 13 / 15 / 17 / 20 / 24 / 32 px, timer numerals 56 px |
| Weights 400–800, and 500 used but never loaded | 400, 600, 700 (700 for the Now title only) |
| Uppercase everywhere | Sentence case; uppercase only for short eyebrow labels |
| Radii 0 / 1 / 2 / 50% / 100 px ad hoc, 4 unused radius tokens | One scale: 6 / 10 / 16 px + pill |
| Divs styled as buttons (pills, gear, input source) | Real `<button>`s, 44 px targets, 2 px focus ring + 2 px offset |
| No skip link | Skip link to main content |
| Fixed 1200×760 frame, 101 px off a phone screen | Fluid grid, one column under 720 px, nothing past 320 px |
| 4 things animating forever (WCAG 2.2.2 fail) | Nothing moves unless you act or start a timer |
| Red #FF3B30 at 3.55:1 | #B3261E at 6.4:1, errors only |
| Gauges clipped (no viewBox) | Timer disc drawn with a viewBox |
| Clock "05.27" vs timer "00:14:36" | One time format, `14:05`, tabular figures |

## 4. Build notes

**Added from the research report:** numbered top 3 (1, 2, 3); a capacity line ("about 1 h 20 min of
tasks · 8 h free today", warns when the plan is bigger than the day); a "90 min in: water or a
stretch?" nudge in Flow mode; warnings only for blocks longer than the warning itself.

**Design-taste checker, after the rebuild** (1440 and 390): fixed the app-relevant findings (visible
label on the add-task field, banner text at body size, gap under the Now layout, active tab outlined,
no focus outline removed). Left on purpose: marketing-page rules (hero picture, at most 2 actions in a
hero, call to action, share meta, the kit's own motion.css), `#now`-style links (they are the mode
routes), the Now title being larger than other h2s (the Now card is meant to dominate), and the timer
numerals counted as a heading.

**Checked:** four modes × 1440 / 1024 / 768 / 390 / 320 px with no sideways overflow; Lime, Paper and
Dark; keys 1-4 and N (ignored while typing or with Settings open); no animation loops; reduced
motion sets every duration to 0; no console errors.
