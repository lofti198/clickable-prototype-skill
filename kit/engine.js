/* Clickable prototype engine (MIT). Load AFTER the scenario file that defines the global SC.
   The engine owns everything that is NOT the product: the scenario chooser screen, the bottom
   service panel, the "Click here" highlight, the "Note: reworked" frame, open questions,
   history, reset, roles, autoplay and the self-test. The scenario file owns only the product UI
   and the step logic. See SKILL.md for the SC contract. */
const L = Object.assign({
  lang: 'en',
  chooserLead: 'Pick a scenario. Each one walks through the feature step by step: the orange frame shows where to click, the panel at the bottom says what happens and what to do next.',
  start: 'Start', scenario: 'Scenario', change: 'Change scenario',
  step: (n, m) => 'Step ' + n + ' of ' + m, done: 'Done', todo: 'What to do: ',
  hide: 'hide hints', show: 'show hints', questions: 'Open questions', history: 'History', reset: 'Reset',
  play: 'Play', pause: 'Pause', clickHere: 'Click here', fillHere: 'Fill in here', pickHere: 'Choose here',
  tickHere: 'Tick here', attention: 'Note: reworked', notShown: 'Not shown in this prototype',
  restarted: 'Scenario started again', empty: 'Nothing yet', viewAs: 'View as:', switchTo: 'switch the role to',
  nowIn: 'Now in the system:', known: 'Known so far: ',
  qStatus: { open: 'open', part: 'partly answered', done: 'answered' },
  selftest: 'Self-test'
}, SC.labels || {});

let S;
const PROTO = { L };
function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }
function $(id) { return document.getElementById(id); }
function log(text, color) { S.hist.push({ n: S.hist.length + 1, text, c: color || '' }); }
function toast(t) { const e = $('toast'); e.textContent = t; e.style.display = 'block'; clearTimeout(toast.h); toast.h = setTimeout(() => e.style.display = 'none', 3200); }
/* Yellow sticker for an open question. It sits on top of the product UI but is not part of it. */
function qpin(id) {
  const q = (SC.questions || []).find(q => q.id === id); if (!q) return '';
  return `<span class="qpin ${q.status || 'open'}" data-act="_q" data-v="${esc(id)}" title="${esc(q.text)}">${q.status === 'done' ? '&#10003;' : '?'} ${esc(id)}</span>`;
}
function scenario() { return (SC.scenarios || []).find(s => s.id === S.sc); }
function fresh(scId) {
  const s = Object.assign({}, SC.fresh ? SC.fresh(scId) : {});
  s.sc = scId || null; s.hist = [];
  s.role = s.role || (SC.roles && SC.roles[0] && SC.roles[0].id) || null;
  s.ui = Object.assign({ modal: null, side: null, qsel: null, hintHidden: false }, s.ui);
  return s;
}
function pick(id) { S = fresh(id); const sc = scenario(); if (sc && sc.start) sc.start(S); log(L.scenario + ': ' + sc.title); }

/* ---------- rendering ---------- */
function render() {
  const chooser = !S.sc;
  document.body.classList.toggle('chooser', chooser);
  if (chooser) { $('chooser').innerHTML = renderChooser(); hideTip(); renderSide(); renderModal(); return; }
  $('app').innerHTML = SC.view(S);
  renderPanel(); renderSide(); renderModal(); refreshReq();
  if (SC.after) SC.after(S);
  schedHint();
}
function renderChooser() {
  const qs = SC.questions || [];
  return `<h1>${esc(SC.title || 'Clickable prototype')}</h1><p class="lead">${SC.lead || esc(L.chooserLead)}</p>` +
    SC.scenarios.map(s => `<div class="sc"><b>${esc(s.title)}</b><p>${s.desc || ''}</p><button data-act="_pick" data-v="${esc(s.id)}">${esc(L.start)}</button></div>`).join('') +
    (qs.length ? `<div class="qlist"><h3>${esc(L.questions)} (${qs.length})</h3>${qs.map(q => `<div><b>${esc(q.id)}</b> <i>${esc(L.qStatus[q.status || 'open'])}</i>: ${esc(q.text)}</div>`).join('')}</div>` : '') +
    (PROTO.lastTest ? `<pre class="selftest">${esc(PROTO.lastTest)}</pre>` : '');
}
function renderPanel() {
  const nx = SC.next(S) || {}, sc = scenario(), qs = SC.questions || [];
  const needRole = nx.role && nx.role !== S.role ? (SC.roles || []).find(r => r.id === nx.role) : null;
  const roles = SC.roles ? `<span class="lbl">${esc(L.viewAs)}</span>` + SC.roles.map(r => `<span class="rchip ${r.id === S.role ? 'sel' : ''} ${needRole && r.id === needRole.id ? 'want' : ''}" data-act="_role" data-v="${esc(r.id)}" title="${esc(r.person || '')}">${esc(r.name)}</span>`).join('') : '';
  const pill = nx.done ? `<span class="stp ok">${esc(L.done)}</span>` : nx.step ? `<span class="stp">${esc(L.step(nx.step, nx.of || sc.steps || '?'))}</span>` : '';
  const todo = nx.done ? (nx.todo || '') : needRole ? esc(L.todo) + esc(L.switchTo) + ' <b>' + esc(needRole.name) + '</b>' : nx.todo ? esc(L.todo) + nx.todo : '';
  $('panel').innerHTML = `<div class="grow"><span class="scn">${esc(L.scenario)}: <b>${esc(sc.title)}</b></span><button class="gb" data-act="_choose">${esc(L.change)}</button>${roles}<span class="sp"></span>` +
    `<span class="x" data-act="_hint">${esc(S.ui.hintHidden ? L.show : L.hide)}</span>` +
    `<button class="gb" data-act="_play">${esc(PROTO.playing ? L.pause : L.play)}</button>` +
    (qs.length ? `<button class="gb q" data-act="_qs">${esc(L.questions)} (${qs.length})</button>` : '') +
    `<button class="gb" data-act="_hist">${esc(L.history)}</button><button class="gb red" data-act="_reset">${esc(L.reset)}</button></div>` +
    (S.ui.hintHidden ? '' : `<div id="hint">${pill}<div><div class="story">${nx.story || ''}</div><div class="act">${todo}</div></div></div>`);
  document.documentElement.style.setProperty('--ph', $('panel').offsetHeight + 'px');
}
function renderSide() {
  const el = $('side'), sh = $('shade');
  if (!S.ui.side) { el.classList.remove('open'); sh.classList.remove('on'); return; }
  $('sideBody').innerHTML = S.ui.side === 'q'
    ? `<h2>${esc(L.questions)}</h2>` + (SC.questions || []).map(q => `<div class="qrow ${q.status || 'open'} ${S.ui.qsel === q.id ? 'on' : ''}"><b>${esc(q.id)}</b> <i>${esc(L.qStatus[q.status || 'open'])}</i><div>${esc(q.text)}</div>${q.known ? `<div class="known">${esc(L.known)}${esc(q.known)}</div>` : ''}</div>`).join('')
    : `<h2>${esc(L.history)}</h2>` + (S.hist.length ? S.hist.map(h => `<div class="hrow ${h.c}"><span class="t">${h.n}</span>${esc(h.text)}</div>`).join('') : `<div class="muted">${esc(L.empty)}</div>`);
  sh.classList.add('on'); el.classList.add('open');
}
function renderModal() {
  const m = S.ui.modal, el = $('modal');
  if (!m) { el.classList.remove('on'); return; }
  el.classList.add('on'); $('mbox').innerHTML = SC.modal(m, S);
}
/* Buttons with data-req="#a,#b" stay disabled until those fields are filled. */
function refreshReq() {
  document.querySelectorAll('[data-req]').forEach(b => { b.disabled = !b.dataset.req.split(',').every(s => { const e = document.querySelector(s); return e && String(e.value).trim() !== ''; }); });
}
function splash(text) { const e = $('splash'); e.textContent = text; e.classList.add('on'); clearTimeout(splash.h); splash.h = setTimeout(() => e.classList.remove('on'), 1300); }

/* ---------- actions ---------- */
const BASE = {
  _pick(el) { pick(el.dataset.v); },
  _choose() { stopPlay(); S = fresh(null); },
  _hint() { S.ui.hintHidden = !S.ui.hintHidden; },
  _reset() { stopPlay(); const id = S.sc; pick(id); toast(L.restarted); },
  _hist() { S.ui.side = 'h'; }, _qs() { S.ui.side = 'q'; S.ui.qsel = null; },
  _q(el) { S.ui.side = 'q'; S.ui.qsel = el.dataset.v; },
  _close() { S.ui.side = null; }, _closeModal() { S.ui.modal = null; },
  _role(el) { if (S.role === el.dataset.v) return; S.role = el.dataset.v; S.ui.modal = null; S.ui.side = null; const r = SC.roles.find(r => r.id === S.role); splash(L.nowIn + ' ' + r.name); if (SC.onRole) SC.onRole(S); },
  _play() { PROTO.playing ? stopPlay() : startPlay(); },
  na() { toast(L.notShown); }
};
const A = Object.assign({}, BASE, SC.actions || {});
function isField(c) { return ['INPUT', 'TEXTAREA', 'SELECT'].includes(c.tagName) && c.type !== 'radio' && c.type !== 'checkbox'; }
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
  if (isField(el)) return;
  const f = A[el.dataset.act]; if (!f) { console.warn('No action', el.dataset.act); return; }
  if (e.isTrusted && PROTO.playing && el.dataset.act !== '_play') stopPlay();
  e.preventDefault(); f(el, S); render();
});
document.addEventListener('input', e => { if (!S.sc) return; const r = SC.onInput ? SC.onInput(e.target, S) : false; if (r === 'full') render(); else { renderPanel(); refreshReq(); schedHint(); } });
document.addEventListener('change', e => { if (!S.sc || !SC.onChange) return; if (SC.onChange(e.target, S)) render(); });
$('shade').addEventListener('click', () => { S.ui.side = null; render(); });

/* ---------- hint: orange "Click here" on product UI only, blue dashed frame for reworked parts ---------- */
function vis(e) { return e.offsetParent !== null && !e.disabled; }
function filled(c) { return c.dataset.want != null ? c.value === c.dataset.want : String(c.value).trim() !== ''; }
function findTarget() {
  if (!S.sc) return null;
  const nx = SC.next(S) || {};
  if (nx.done) { const a = (nx.attention || []).map(s => [...document.querySelectorAll(s)].find(vis)).find(Boolean); return a ? { el: a, att: true, nx } : { nx }; }
  if (nx.role && nx.role !== S.role) return { role: nx.role, nx };
  for (const sel of nx.targets || []) {
    const c = [...document.querySelectorAll(sel)].find(e => vis(e) && !e.closest('#panel') && !e.closest('#side') && !(S.ui.modal && !e.closest('#modal')));
    if (!c) continue;
    if (isField(c) && filled(c)) continue;
    if ((c.type === 'checkbox' || c.type === 'radio') && c.checked) continue;
    return { el: c, nx };
  }
  const a = (nx.attention || []).map(s => [...document.querySelectorAll(s)].find(vis)).find(Boolean);
  return a ? { el: a, att: true, nx } : { nx, stuck: true };
}
function hideTip() { $('tip').style.display = 'none'; document.querySelectorAll('.nx,.att').forEach(e => e.classList.remove('nx', 'att')); }
function placeHint() {
  hideTip();
  if (!S.sc || S.ui.hintHidden || S.ui.side) return;
  const t = findTarget(); if (!t || !t.el) return;
  const el = t.el, tip = $('tip');
  el.classList.add(t.att ? 'att' : 'nx');
  tip.classList.toggle('attn', !!t.att);
  tip.textContent = t.att ? L.attention : el.tagName === 'SELECT' ? L.pickHere : isField(el) ? L.fillHere : (el.type === 'checkbox' || el.type === 'radio') ? L.tickHere : L.clickHere;
  const key = (t.att ? 'a' : 'n') + '|' + (el.id || '') + '|' + (el.dataset.act || '') + '|' + (el.dataset.v || '') + '|' + el.textContent.slice(0, 30);
  const r = el.getBoundingClientRect(), ph = $('panel').offsetHeight;
  if (key !== placeHint.last && (r.top < 60 || r.bottom > innerHeight - ph - 16)) el.scrollIntoView({ block: 'center' });
  placeHint.last = key;
  const q = el.getBoundingClientRect(); tip.style.display = 'block';
  const below = q.top < 48; tip.classList.toggle('below', below);
  tip.style.left = Math.max(6, Math.min(innerWidth - tip.offsetWidth - 6, q.left)) + 'px';
  tip.style.top = (below ? q.bottom + 10 : q.top - tip.offsetHeight - 10) + 'px';
}
let _ph; function schedHint() { clearTimeout(_ph); _ph = setTimeout(placeHint, 60); }
addEventListener('resize', () => placeHint());
document.addEventListener('scroll', () => { if (S && S.sc && !S.ui.hintHidden) schedHint(); }, true);

/* ---------- one step of the scenario, done by the machine (autoplay and self-test use it) ---------- */
function autoStep() {
  const t = findTarget();
  if (!t || t.nx.done || t.att && t.nx.done) return 'done';
  if (t.role) { A._role({ dataset: { v: t.role } }, S); render(); return 'role'; }
  if (!t.el || t.att) return 'stuck';
  const el = t.el;
  if (isField(el)) {
    const v = el.dataset.want != null ? el.dataset.want : el.dataset.demo != null ? el.dataset.demo : el.tagName === 'SELECT' ? (el.options[1] || el.options[0]).value : 'Sample';
    el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
    return 'fill';
  }
  el.click(); return 'click';
}
/* Autoplay: a fake cursor walks the scenario on its own. Good for a demo or a screen recording. */
function startPlay() {
  PROTO.playing = true; renderPanel();
  const tick = () => {
    if (!PROTO.playing) return;
    const t = findTarget(), cur = $('cursor');
    if (!t || t.nx.done || (!t.el && !t.role) || t.att) { stopPlay(); return; }
    if (t.el) { const r = t.el.getBoundingClientRect(); cur.style.display = 'block'; cur.style.left = (r.left + Math.min(r.width / 2, 40)) + 'px'; cur.style.top = (r.top + r.height / 2) + 'px'; }
    PROTO._t = setTimeout(() => { if (!PROTO.playing) return; cur.classList.add('down'); setTimeout(() => cur.classList.remove('down'), 180); autoStep(); PROTO._t = setTimeout(tick, SC.playDelay || 1500); }, 700);
  };
  PROTO._t = setTimeout(tick, 400);
}
function stopPlay() { PROTO.playing = false; clearTimeout(PROTO._t); $('cursor').style.display = 'none'; if (S && S.sc) renderPanel(); }

/* Self-test: walks every scenario through its own hints and reports where it gets stuck.
   At a branching step next() may return branches: {name: selector}; every branch is walked too.
   Run from the console: PROTO.selftest()  or open the file with ?selftest in the URL. */
function walk(id, force) {
  pick(id); render();
  const seen = {}, found = {};
  for (let n = 0; n < 80; n++) {
    placeHint(); const nx = SC.next(S) || {};
    if (nx.done) return { res: 'OK', n, found };
    const sig = (nx.step || '') + '|' + (nx.todo || '');
    if ((seen[sig] = (seen[sig] || 0) + 1) > 6) return { res: 'FAIL: step repeats: ' + sig, n, found };
    const br = nx.branches || {}; Object.keys(br).forEach(k => found[k] = 1);
    const el = force && br[force] ? [...document.querySelectorAll(br[force])].find(vis) : null;
    if (el) { el.click(); continue; }
    if (autoStep() === 'stuck') return { res: 'FAIL: no target on screen at ' + sig, n, found };
  }
  return { res: 'FAIL: more than 80 actions', n: 80, found };
}
PROTO.selftest = function () {
  const out = [];
  for (const sc of SC.scenarios) {
    const r = walk(sc.id); out.push(sc.id + '  ' + r.res + '  (' + r.n + ' actions)');
    for (const b of Object.keys(r.found)) { const rb = walk(sc.id, b); out.push(sc.id + ' / ' + b + '  ' + rb.res + '  (' + rb.n + ' actions)'); }
  }
  S = fresh(null); PROTO.lastTest = L.selftest + ':\n' + out.join('\n'); render();
  console.log(PROTO.lastTest); return out;
};

/* URL shortcuts: ?selftest runs the self-test; #sc=<id> opens a scenario; #sc=<id>&auto=<n> also
   does the first n actions by itself (handy for screenshots and for checking one step). */
S = fresh(null); render();
if (/[?&]selftest\b/.test(location.search)) PROTO.selftest();
else {
  const h = new URLSearchParams(location.hash.slice(1));
  if (h.get('sc') && SC.scenarios.some(s => s.id === h.get('sc'))) {
    pick(h.get('sc')); render();
    for (let i = 0; i < (+h.get('auto') || 0); i++) { if (['done', 'stuck'].includes(autoStep())) break; }
    render();
  }
}
