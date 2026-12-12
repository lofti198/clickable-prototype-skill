# Claude Code instructions

This repository is the `clickable-prototype` skill; `SKILL.md` is the skill itself.
The rules for working on the repository are the same as for other agents: see `AGENTS.md`.

Key points:

- Keep `kit/` generic. Product-specific code goes only into a prototype folder.
- After changing `kit/` or the example: rebuild (`python kit/build.py examples/stock-reorder`),
  run `index.html?selftest`, all lines must be `OK`; refresh `docs/*.png` if the look changed.
- No long dashes, no curly quotes, no client data (public repo).
