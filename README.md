# clickable-prototype

An agent skill (Claude Code, Codex and other coding agents) that builds **clickable HTML
prototypes**: one self-contained HTML file that imitates your product screen by screen and walks
developers through a new feature with step-by-step hints.

Instead of a long spec, the developer opens the file, picks a scenario and clicks through it:
the orange frame shows where to click, the panel at the bottom says what just happened and what to
do next, yellow stickers mark open questions, and a blue dashed frame marks what is new.

**Live demo:** https://lofti198.github.io/clickable-prototype-skill/examples/stock-reorder/
(the same file as [`examples/stock-reorder/index.html`](examples/stock-reorder/index.html); it also works
offline by double-click). Add `?selftest` to the URL to watch it test itself.

| Scenario chooser | A step with the hint |
|---|---|
| ![chooser](docs/chooser.png) | ![step](docs/step-modal.png) |
| **Branching point (owner's view)** | **Done: the new part is framed** |
| ![branch](docs/step-branch.png) | ![done](docs/done-attention.png) |

## What you get

- **Scenario chooser** on its own screen, outside the imitated product.
- **Bottom service panel**: scenario name, "Change scenario", "Step N of M", "What to do: ...",
  roles ("View as"), open questions, history, reset.
- **"Click here" highlight** on the next product element, scrolled into view.
- **"Note: reworked" frame** around new or changed parts.
- **Open questions** as yellow stickers right where they apply, with status (open, partly
  answered, answered).
- **Roles** with a short "Now in the system: ..." splash when the actor changes.
- **Branching** inside one scenario (approve or reject) and several scenarios in one file.
- **Autoplay** ("Play"): a cursor runs the scenario by itself, ready for a screen recording.
- **Self-test** (`?selftest`): walks every scenario and branch and reports where hints break.
- **One HTML file**, no dependencies, works offline. Python 3 is needed only to build it.

## Install

### Claude Code

```
git clone https://github.com/lofti198/clickable-prototype-skill ~/.claude/skills/clickable-prototype
```

On Windows (PowerShell):

```powershell
git clone https://github.com/lofti198/clickable-prototype-skill "$env:USERPROFILE\.claude\skills\clickable-prototype"
```

Restart Claude Code. Then just ask: "make a clickable prototype of the new approval flow for the
developers". The skill loads by itself; you can also mention it by name.

### Codex (and other agents that read AGENTS.md)

Clone the repo somewhere stable, for example `~/.codex/skills/clickable-prototype`
(newer Codex versions pick up skills from that folder by its `SKILL.md`). If your version does not
load skills, add one line to your project's `AGENTS.md`:

```
For clickable prototypes, follow ~/.codex/skills/clickable-prototype/SKILL.md and use its kit/.
```

Any other agent: point it at `SKILL.md`; everything it needs is in this repo.

## Use it by hand

```
cp -r examples/stock-reorder my-feature
# edit my-feature/app.css (product look) and my-feature/scenarios.js (screens and steps)
python kit/build.py my-feature          # writes my-feature/index.html
```

`SKILL.md` describes the scenario contract and the rules. `examples/stock-reorder/scenarios.js`
is a complete, commented example: three scenarios, two roles, a branch, three open questions.

For Russian service labels add `../../kit/labels-ru.js` to `js` in `prototype.json` and set
`labels: LABELS_RU` in `SC`.

## The rules behind it

These came from real use with developers and clients:

1. Every step comes from a source (spec, code, what the product owner said). Unknowns become
   visible open questions, never invented behavior.
2. Service elements are never mixed into the imitated product UI, so nobody takes a "Reset"
   button for a real feature.
3. The orange highlight is only on product elements, always visible on screen.
4. New work gets the blue "Note: reworked" frame, so reviewers see what changed.
5. Related scenarios live in one file with real branching.
6. Every scenario is clicked through before the file is handed over.

## License

MIT, see [LICENSE](LICENSE).
