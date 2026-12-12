# Instructions for coding agents (Codex, GPT-based agents and others)

This repository is a skill for building clickable HTML prototypes.

## When the user asks for a clickable prototype

Read `SKILL.md` and follow it: collect the sources, plan scenarios, build with `kit/`,
verify every scenario, hand over one HTML file. Start from `examples/stock-reorder/`.

## When you change this repository

- `kit/engine.js`, `kit/shell.css`, `kit/build.py` are shared by every prototype: keep them
  generic, with no product-specific code or texts.
- After any change, rebuild the example and run its self-test:
  `python kit/build.py examples/stock-reorder`, then open
  `examples/stock-reorder/index.html?selftest` in a browser (or headless Chrome with
  `--dump-dom`) and check that every line says `OK`.
- If the change is visible, regenerate the screenshots in `docs/` (see "Verify" in SKILL.md).
- No long dashes and no curly quotes anywhere; plain `-` and straight quotes only.
- Public repository: never add client names, real people, internal URLs, IP addresses or secrets.
  Examples use made-up products only.
