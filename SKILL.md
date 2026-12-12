---
name: clickable-prototype
description: Build a clickable HTML prototype that shows developers (or a client) exactly how a new feature must work inside an existing product - one self-contained HTML file with a scenario chooser, step-by-step hints ("Step N of M", "What to do"), an orange "Click here" highlight, a blue "Note: reworked" frame for new work, open questions, roles, branching, autoplay and a self-test. Use when the user asks for a clickable prototype, a click-through mockup, an interactive spec, "show the developers how it should work", a walkthrough of a feature in the product's own UI, or an animated demo of a process.
---

# Clickable prototype

The result is ONE self-contained HTML file. It imitates the real product screen by screen and
walks the reader through the new feature with hints. Developers click it instead of reading a
long spec; the product owner checks it before anyone writes code.

The kit next to this file does the generic part:

- `kit/engine.js` - scenario chooser, bottom service panel, hints, highlight, open questions,
  history, reset, roles, autoplay, self-test.
- `kit/shell.css` - styles of that service layer (deliberately unlike any product).
- `kit/build.py` - glues a prototype folder into one HTML file and blocks long dashes and curly quotes.
- `kit/labels-ru.js` - Russian labels for the service layer (English is the default).
- `examples/stock-reorder/` - a complete small example. Read its `scenarios.js` before writing your own.

You write only two things: the product UI (`app.css` + view functions) and the scenario logic.

## Non-negotiable rules

1. **Every step comes from a source**: the spec, the code, a ticket, or what the user said.
   Never invent behavior. Where the source is silent, add an open question (`SC.questions`) and
   put its yellow sticker (`qpin('Q1')`) next to the place in the UI it is about.
2. **Service elements never go inside the imitated product UI.** The scenario chooser is a
   separate screen without the product. Scenario name, "Change scenario", step counter,
   "What to do", history, reset and roles live in the bottom panel. The engine already does
   this; do not add your own service buttons into the product markup.
3. **The orange "Click here" highlight goes only on product UI elements**, never on the panel.
   The engine scrolls the highlighted element into view; check that it is actually visible.
4. **New or changed parts get the blue dashed "Note: reworked" frame** at the end of a scenario
   (or when a screen has nothing to click): return `attention: [selector]` from `next()`.
5. **Related scenarios live in one file**, with a chooser and real branching by what was
   clicked, not separate files per variant.
6. **The UI looks like the real product.** Copy the real markup, CSS, texts, column names and
   icons when you can read them (source code, saved page, screenshots). Same wording as the real
   product; no "example", "mock-up" or explanatory captions inside the product UI.
7. **Check every scenario click by click before handing it over** (see Verify).
8. No long dashes and no curly quotes in visible text (the build blocks them; pass
   `--allow-typography` only if the user wants them).

## Workflow

### 1. Collect the source

Read what exists: spec, tickets, code of the screens involved, the user's words, screenshots.
Write down for yourself:

- the actors (roles) and where each one works;
- the screens and the elements on them that matter;
- the steps of each scenario, each with its source;
- what is unknown: these become open questions with status `open`, `part` (partly answered,
  fill `known`) or `done`.

If the main flow itself is unclear, ask the user before building. Small unknowns do not block:
they become open questions.

### 2. Plan the scenarios

One scenario per distinct path the reader must understand (happy path, the limit case, the
rejected case...). Branches that start from the same screen belong in ONE scenario with
`branches` at the decision step. A scenario may start in the middle of the process via
`start(S)` (preset data, preset role) to stay short. Aim for 3-8 steps per scenario.

Show the user the plan (scenario names, steps, open questions) when the feature is big or the
sources disagree; otherwise build straight away.

### 3. Build

```
cp -r <skill>/examples/stock-reorder  <project>/prototype      # or start from scratch
python <skill>/kit/build.py <project>/prototype                  # writes prototype/index.html
```

`prototype.json` lists your css and js files (paths are relative to the folder, so
`../../kit/labels-ru.js` style paths work). The kit's `shell.css` and `engine.js` are added
automatically, engine last.

### The SC contract (scenarios.js)

```js
const SC = {
  title: 'Product: feature name',                  // chooser heading
  lead: 'One or two sentences: what is new.',       // chooser text (HTML allowed)
  labels: LABELS_RU,                                // optional, default English
  roles: [{ id: 'manager', name: 'Store manager' }, { id: 'owner', name: 'Owner' }],  // optional
  questions: [{ id: 'Q1', status: 'open', text: '...', known: '...' }],               // optional
  scenarios: [{ id: 'small', title: '...', desc: '...', steps: 4, start(S) { /* preset */ } }],
  fresh(scId) { return { /* product state */ }; },  // engine adds sc, role, hist, ui
  view(S) { return '<header>...</header><main>...</main>'; },  // product UI, HTML string
  modal(m, S) { return '...'; },                    // when S.ui.modal is set
  next(S) { return {
    step: 2, of: 5,                  // "Step 2 of 5" (of defaults to scenario.steps)
    story: 'What just happened / what the reader sees.',
    todo: 'click <b>Send</b>',       // shown as "What to do: ..."
    targets: ['#sendBtn'],           // first visible one gets the orange highlight
    role: 'owner',                   // optional: the step belongs to this role
    branches: { reject: '#rejectBtn' },  // optional: other choices at this step (self-test walks them)
    attention: ['#o1042 .status'],   // blue "reworked" frame
    done: true                       // last step
  }; },
  actions: { send(el, S) { /* change S */ } },      // data-act="send" on any element
  onInput(el, S) {},                                // typing; return 'full' to re-render everything
  onChange(el, S) { return true; }                  // selects; return true to re-render
};
```

Rules that keep the hints honest:

- **Derive the step from the state**, not from "was clicked" flags:
  `if (!order && !S.ui.modal) return step 1`. Then Cancel, Reset and random clicks never
  confuse the hint.
- Any element with `data-act="name"` calls `actions.name(el, S)`, then the engine re-renders.
  `data-v` carries a value. `data-act="na"` shows "Not shown in this prototype".
- Fields: give the expected value in `data-want="24"` (the hint stays on the field until it
  matches; autoplay types it) or a sample in `data-demo="..."`. A button with
  `data-req="#reason"` stays disabled until those fields are filled.
- Keep typed values in the state (`onInput`), because a re-render rebuilds the HTML.
- Keep logic synchronous (no timers deciding the next step), so the self-test can run it.
- Helpers available to scenarios: `esc(text)`, `log(text, 'green'|'red'|'blue')` (history),
  `toast(text)`, `qpin('Q1')`, `S.ui.modal`.

### 4. Verify (mandatory)

1. `?selftest` in the URL (or `PROTO.selftest()` in the console) walks every scenario and every
   branch through its own hints and prints `OK` or where it got stuck. All lines must be `OK`.
2. Then click every scenario yourself in a real browser, step by step: the highlighted element
   is visible and is the one the text names; the step counter grows; nothing on the panel is
   highlighted; "Reset" and "Change scenario" work; the final "Note: reworked" frame sits on
   the new part. Check at about 1280x720 and a narrower window.
3. Spot-check a step directly: `index.html#sc=<id>&auto=<n>` opens a scenario and performs the
   first n actions (also good for screenshots: headless Chrome
   `--screenshot --window-size=1280,720 "file:///.../index.html#sc=big&auto=4"`).
4. "Play" in the panel runs the scenario by itself with a moving cursor: an animated demo or
   a screen recording without extra work.

If you cannot open a browser, say so plainly; do not claim the prototype was checked.

### 5. Hand over

Give the path of the single HTML file (it works offline, by double-click, and can be sent as a
file or published). Say in two or three lines what scenarios it has and which open questions
remain. When the user sends corrections, update the same file and mark new work with
`attention`.
