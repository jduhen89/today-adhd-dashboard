# Today

A one-screen daily dashboard for adults with ADHD. It shows what to do now, how much of the day is left, and a place to dump thoughts, for a day that mixes work and life.

## Run it

```bash
npm install
npm run dev
```

`npm run build` makes a production build in `dist/`. `npm run lint` runs oxlint.

## How it works

- **Modes:** Now, Day, Lanes and Overview. Switch with the tabs, keys 1 to 4, or the URL hash (`#now`, `#day`, `#lanes`, `#overview`). N opens quick capture.
- **State:** one `useReducer` store in `src/adhd/state/store.js`, saved to localStorage under `adhd-dashboard:v1`. Sample data lives in `src/adhd/state/sample.js`.
- **Look:** three themes (lime, paper, dark) set with `data-theme`, and three motion levels (still, calm, lively) set with `data-motion`. Tokens are in `src/adhd/styles/tokens.css`. Nothing loops.
- **Layout:** container queries. On a phone, modules reorder through `--o` slots.

## Where things are

| Folder | What it holds |
|---|---|
| `src/adhd/shell` | Top bar, settings, banners and the mode list |
| `src/adhd/modules` | The cards: Now, focus timer, day strip, timeline, today list, inbox, later, wins, self-care |
| `src/adhd/layouts` | How each mode arranges the modules |
| `src/adhd/components` | Small shared pieces: quick capture, task item, timer disc |
| `src/legacy/recording-session` | An earlier, unrelated recording-session screen, kept for reference |

`docs/DESIGN-DECISIONS.md` explains the design choices.

## Next: the Focus screen

A full-screen view for one task, opened with F and closed with Esc. It reuses the timer state in `FocusTimer.jsx` and `store.js`, the compact `QuickCapture`, the basics chips (Water, Snack, Stretch) and the next fixed time from `todaysEvents`. New pieces: a `FocusView` layout, a `TimerBar` component, an exported `useFocusClock`, and a `focusView` flag in `Dashboard.jsx`. The numeral shows minutes only and switches to mm:ss in the last minute. The bar runs from start to end and marks the next fixed time.
