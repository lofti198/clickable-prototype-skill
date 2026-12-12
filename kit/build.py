"""Build one self-contained HTML file from a prototype folder.

Usage:
    python kit/build.py examples/stock-reorder
    python kit/build.py path/to/my-prototype --allow-typography

The folder needs prototype.json:
    {"title": "...", "lang": "en", "css": ["app.css"], "js": ["scenarios.js"], "out": "index.html"}

The kit's shell.css and engine.js are added automatically (engine.js goes last).
By default the build fails on long dashes and curly quotes, so they never reach the people
who read the prototype. Pass --allow-typography to skip that check.
"""
import io
import json
import os
import sys

KIT = os.path.dirname(os.path.abspath(__file__))
BAD = {0x2014: 'em dash', 0x2013: 'en dash', 0xAB: 'angle quote', 0xBB: 'angle quote',
       0x201C: 'curly quote', 0x201D: 'curly quote', 0x2018: 'curly quote', 0x2019: 'curly quote',
       0x201E: 'low quote'}


def read(path):
    with io.open(path, encoding='utf-8') as f:
        return f.read()


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not args:
        print(__doc__)
        sys.exit(2)
    src = os.path.abspath(args[0])
    meta = json.loads(read(os.path.join(src, 'prototype.json')))
    css = '\n'.join(read(os.path.join(src, f)) for f in meta.get('css', []))
    js = '\n'.join(read(os.path.join(src, f)) for f in meta.get('js', []))
    title = meta.get('title', 'Clickable prototype')
    html = f'''<!DOCTYPE html>
<html lang="{meta.get('lang', 'en')}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<style>{css}
{read(os.path.join(KIT, 'shell.css'))}</style></head><body>
<div id="chooser"></div><div id="app"></div>
<div id="modal"><div id="mbox"></div></div>
<div id="shade"></div><div id="side"><div class="close" data-act="_close">&#10005;</div><div id="sideBody"></div></div>
<div id="panel"></div><div id="toast"></div><div id="tip"></div><div id="splash"></div><div id="cursor"></div>
<script>
{js}
{read(os.path.join(KIT, 'engine.js'))}
</script></body></html>
'''
    if '--allow-typography' not in sys.argv:
        found = sorted({f'{BAD[ord(c)]} U+{ord(c):04X}' for c in html if ord(c) in BAD})
        if found:
            for i, line in enumerate(html.splitlines(), 1):
                if any(ord(c) in BAD for c in line):
                    print(f'  line {i}: {line.strip()[:100]}')
            print('Build stopped, found:', ', '.join(found))
            sys.exit(1)
    out = os.path.join(src, meta.get('out', 'index.html'))
    with io.open(out, 'w', encoding='utf-8', newline='\n') as f:
        f.write(html)
    print('built', out, len(html), 'bytes')


if __name__ == '__main__':
    main()
