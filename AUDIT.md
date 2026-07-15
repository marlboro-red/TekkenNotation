# Codebase Audit — TekkenNotation

Audit of bugs, performance issues, and UI issues. Verified against the actual runtime behavior
(all 140 existing tests pass; `tsc`, `eslint`, and `vite build` are clean — findings below are
issues the current test suite does not cover).

> **Status: all findings below have been fixed** in the follow-up commits on this branch,
> with regression tests added (154 tests passing) and the fixes verified end-to-end in a
> real browser. The one intentional behavior change: commas now render as sequence
> separators (B4/U2), and export text/URL copying stays enabled when the notation has
> parse errors (U3).

---

## 1. Bugs (correctness)

### B1 — HIGH: Tokenizer pattern order makes the `DBT`, `DFG`, `SWL`, `SWR` stances unparseable

`src/lib/tokenizer.ts:33-36` places the diagonal-direction patterns (`/^df/i`, `/^db/i`, …)
**before** the stance patterns, and `/^SW/i` (`tokenizer.ts:159`) before `/^SWL/i` / `/^SWR/i`
(`tokenizer.ts:164-165`). This violates the file's own rule ("Longer patterns must come before
shorter ones they contain"). Verified behavior:

| Input | Actual result |
|-------|---------------|
| `DBT` / `dbt` | `db` + *Unknown character: T* |
| `DFG` / `dfg` | `df` + *Unknown character: G* |
| `SWL` / `swl` | `SW` + *Unknown character: L* |
| `SWR` | **`SW` + `RAGE` — silently renders the wrong icons, no error at all** |

All four are listed in `STATES`/`STANCES` and have icons in `ICON_PATHS`, so they are intended
to work. The `SWR` case is the worst since the user gets no error and can export a wrong image.

**Fix:** move `DBT`/`DFG` stance patterns above the `df`/`db` direction patterns, and
`SWL`/`SWR` above `SW`. Add regression tests (none of these four appear in the test suite).

### B2 — MEDIUM: `R` / `H` shorthands are case-sensitive, unlike everything else

`tokenizer.ts:23-24` — `/^R(?![A-Za-z])/` and `/^H(?![A-Za-z])/` lack the `/i` flag, so
lowercase `r` / `h` produce "Unknown character" while every other state is case-insensitive.
(This is also what turns `swr` into `SW` + error instead of `SW` + `RAGE`.)

### B3 — MEDIUM: `~` (slide/tween) is silently dropped unless it sits between two buttons

`src/lib/parser.ts:166-180` — the tilde branch only emits output when both neighbors are
buttons; otherwise `continue` drops it with no error. Verified: `d~df` parses to just
`d`, `df`. Real notations like `b~db` (backdash cancel) or `SS~b` lose the slide marker from
the rendered image. Also `1~2~3` drops the second tilde (the first consumes token `2`, and the
second tilde then sees `]` as its predecessor).

### B4 — MEDIUM: commas produce no visual separator

`tokenizer.ts:207` drops `COMMA` tokens entirely. Space maps to a separator (arrow icon), but
`df+1,2` — the standard way hit-strings are written — renders `1` and `2` adjacent with no
sequence arrow, visually indistinguishable from consecutive standalone inputs. This interacts
badly with `useNotation.appendNotation` (`src/hooks/useNotation.ts:37`), which joins quick-pad
taps with `,`: tapping `1` then `2` on the pad yields `1,2` → no arrow in the render, even
though the dedicated "sequence" pad button inserts a space and *does* draw an arrow.

The `d,f` digraph-splitting tests document comma-as-splitter intentionally, but a separator
token would split digraphs equally well. **Decision needed:** either map `COMMA` to
`separator` like `SPACE`, or change `appendNotation` to join with a space.

### B5 — MEDIUM: overlapping async renders can corrupt the preview canvas

`src/components/NotationDisplay.tsx:32-50` + `src/lib/renderer.ts:125-193` —
`renderToCanvas` resizes the canvas synchronously, then `await`s icon loads *inside* the draw
loop. Two invocations (fast typing while icons are still uncached) interleave: render A parks
on an `await`, render B resizes and draws, then A resumes painting stale tokens over B's
output. There is no cancellation/epoch guard. **Fix:** preload all icons before drawing
(also fixes P2) and/or keep a render-generation counter and bail if stale.

### B6 — LOW/MEDIUM: toast timer race + animation replay

`src/components/App.tsx:34-37` — `showToast` never clears the previous timeout, so a second
toast shown within 2 s is dismissed early by the first toast's timer, out of sync with its
progress bar. The toast element also has no changing `key`, so back-to-back toasts reuse the
same DOM node and the `animate-toast-in` / progress-bar animations (declared `forwards`,
run-once) do not replay. No unmount cleanup either.

### B7 — LOW: clipboard issues (Safari + silent fallback failure)

- `src/components/ExportBar.tsx:29-39` awaits a full high-res re-render **before** calling
  `navigator.clipboard.write`. Safari requires the write to occur within the user-gesture
  tick; this pattern throws `NotAllowedError` there. Fix: pass a `Promise<Blob>` into
  `ClipboardItem` so the write happens synchronously in the click handler.
- `src/lib/clipboard.ts:13` ignores `document.execCommand('copy')`'s boolean return — the
  fallback reports success even when the copy failed.

### B8 — LOW: `backspace()` is dead code, and wrong

`src/hooks/useNotation.ts:45-67` — `backspace` is returned and tested but never wired into any
component. Its `multiCharPatterns` list uses slash notation (`d/f`) that the tokenizer doesn't
support, and omits stances/`HEAT`/held directions — backspacing `HEAT` would leave `HEA`
(three parse errors). Either wire it up and derive patterns from the token tables, or delete it.

### B9 — LOW: favicon 404

`index.html:5` references `/vite.svg`, but there is no `public/` directory, and the absolute
path also ignores the Vite `base: '/TekkenNotation/'` (GitHub Pages). Every page load 404s.
Use a real icon at a relative/`import.meta`-resolved path.

---

## 2. Performance

### P1 — State icons are 1040×1040 PNGs drawn at ≤128 px

Direction/button icons are 80×80, but state/stance icons are **1040×1040, ~35-40 KB each**;
`dist/assets` carries **2.7 MB** of PNGs. They render at 64 CSS px (≤128 device px). Downsizing
to ~256×256 would cut asset weight roughly 10× and also fix the aliasing in U1.

### P2 — Icon-load waterfall during rendering

`renderer.ts:172` awaits `loadIcon` sequentially per token inside the draw loop — the first
render of a long combo loads icons one at a time. Collect unique `iconPath`s and
`Promise.all` them before drawing. Additionally, `loadIcon` caches only the finished
`HTMLImageElement`, not the in-flight promise, so concurrent renders fetch the same icon twice.

### P3 — Redundant layout computation

`renderToCanvas` computes `calculateLines` three times per render (directly at
`renderer.ts:138`, and again inside `calculateCanvasWidth` and `calculateCanvasHeight`).

### P4 — Minor

- `MAX_CACHE_SIZE = 100` (`renderer.ts:24`) is below the 153 shipped icons with FIFO (not LRU)
  eviction — pathological combos can thrash. There's no reason not to cache all icons.
- `DEFAULT_RENDER_OPTIONS.scale` snapshots `devicePixelRatio` once at module load
  (`renderer.ts:19`) — stale after browser zoom or moving the window between monitors.

---

## 3. UI / UX / accessibility

### U1 — Jagged icon rendering

`renderer.ts:151` sets `ctx.imageSmoothingEnabled = false` while icons are being *downscaled*
~10× (see P1). Nearest-neighbor downsampling produces visibly aliased edges on every state
badge. Enable smoothing (`imageSmoothingQuality = 'high'`) or ship pre-sized assets.

### U2 — Quick-pad taps don't produce sequence arrows

Consequence of B4: tapping icons on the quick pad joins with `,`, so multi-move sequences
built entirely from the pad render without any separators unless the user knows to press the
dedicated arrow key between every move.

### U3 — Export entirely disabled by any parse error

`ExportBar.tsx:15` — one unknown character disables all four actions, including **Copy text**,
which has nothing to do with rendering. Consider only disabling the image-based actions.

### U4 — Tab list lacks keyboard arrow navigation

`QuickInput.tsx:103-116` uses `role="tablist"`/`role="tab"` but no Left/Right-arrow key
handling or roving tabindex, which the ARIA tabs pattern requires once those roles are used.

### U5 — Toast ARIA conflict

`App.tsx:77-79` — `role="alert"` implies `aria-live="assertive"`, but `aria-live="polite"` is
set on the same element. Pick one (polite `role="status"` fits these confirmations better).

### U6 — Minor CSS issues

- `globals.css:14` — `--accent-soft: #3b82f6/10` is not valid CSS color syntax (that slash
  form only works inside Tailwind arbitrary values). The variable (and `--accent`,
  `--bg-card`, etc.) is never referenced — the palette is duplicated as hard-coded hex values
  across components (`#111113` in renderer.ts, CSS, and Tailwind classes). Single-source it.
- `globals.css:99` redefines `.sr-only`, which Tailwind already provides.

### U7 — Hardcoded layout coupling

`NotationDisplay.tsx:20` subtracts a magic `48` that must be kept in sync with the `p-6`
padding class on the same element. Measure the canvas's own box or read computed style.

### U8 — Escape instantly clears the whole input

`NotationInput.tsx:30-33` — no confirmation or undo; an accidental Escape wipes a long combo.
Low severity, but cheap to guard (e.g., keep the last cleared value and restore on a second
Escape or Ctrl+Z).

---

## 4. Dead code / hygiene

- `DIRECTIONS`, `BUTTONS`, `STATES`, `MODIFIERS`, `STANCES` in `src/data/notation.ts` are
  exported but never consumed (only `COMBO_BUTTONS` is). The tokenizer/normalizer duplicates
  the same ~120 stance names in two more hand-maintained lists (`TOKEN_PATTERNS` and
  `stateMap`) — three sources of truth that already disagree (see B1). Generating
  `TOKEN_PATTERNS`/`stateMap` from `STANCES`+`STATES` would eliminate the whole bug class.
- `backspace()` — see B8.
- `package.json` name (`tekken-move-visualizer`) doesn't match the repo name; cosmetic.

## What's in good shape

- Clean `tsc --noEmit`, clean ESLint, 140/140 tests passing.
- Good aria-labels on icon-only buttons; canvas exposes `role="img"` with the text notation.
- URL sync is debounced and uses `replaceState` (no history spam).
- Icon fallback to text rendering when an image fails to load.

## Suggested priority

1. **B1** (+ regression tests) — silent wrong output.
2. **B4/U2** — separator semantics; core UX of the quick pad.
3. **B5 + P2** — preload icons in parallel; fixes both the race and the waterfall.
4. **U1 + P1** — resize state icons, enable smoothing.
5. Everything else opportunistically.
