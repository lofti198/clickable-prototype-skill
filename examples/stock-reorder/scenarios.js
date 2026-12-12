/* Demo: "Shelfy", a made-up stock app for a small coffee shop.
   New feature to explain to developers: reorder low-stock products, with the owner's approval
   when one order costs more than the approval limit.
   Source of every step: the feature brief in README.md of this example. Unknowns are open questions. */
const LIMIT = 500;
const money = v => v.toFixed(2) + ' $';
const P0 = [
  { id: 'p1', name: 'Espresso cups', stock: 120, min: 40, price: 0.8, sup: 'Cup and Co.' },
  { id: 'p2', name: 'Oat milk 1 L', stock: 4, min: 10, price: 1.9, sup: 'North Dairy' },
  { id: 'p3', name: 'Coffee beans 1 kg', stock: 2, min: 20, price: 14.5, sup: 'Bean Brothers' },
  { id: 'p4', name: 'Paper bags', stock: 300, min: 100, price: 0.05, sup: 'Cup and Co.' }
];
const suggest = p => p.min * 2 - p.stock;
const ST = { sent: ['Sent to supplier', 'ok'], pending: ['Waiting for approval', 'warn'], rejected: ['Rejected', 'bad'] };

const SC = {
  title: 'Shelfy: reorder low-stock products',
  lead: 'Clickable prototype for developers. New: a "Reorder" button on low-stock products and the owner\'s approval for orders over ' + LIMIT + ' $. Three scenarios, the second one branches: approve or reject.',
  roles: [{ id: 'manager', name: 'Store manager' }, { id: 'owner', name: 'Owner' }],
  questions: [
    { id: 'Q1', status: 'open', text: 'Is the ' + LIMIT + ' $ approval limit per order, or per supplier per month?' },
    { id: 'Q2', status: 'part', text: 'Does the supplier get the order by e-mail right after it is sent or approved?', known: 'The brief says "the supplier is notified". The channel and the template are not decided.' },
    { id: 'Q3', status: 'done', text: 'How is the suggested quantity calculated?', known: 'Twice the minimum stock minus what is on the shelf (brief, section 2).' }
  ],
  scenarios: [
    { id: 'small', title: 'Small reorder, no approval needed', steps: 4,
      desc: 'The manager sees that oat milk is running low, reorders it with a changed quantity, and the order goes straight to the supplier.' },
    { id: 'big', title: 'Big reorder: the owner approves or rejects',
      desc: 'Coffee beans cost more than ' + LIMIT + ' $, so the order waits for the owner. The owner decides: approve, or reject with a reason. Both branches work.' },
    { id: 'reject', title: 'Rejected order: what the manager sees', steps: 6,
      start(S) { S.role = 'owner'; S.orders.push({ id: 1042, pid: 'p3', qty: 38, total: 38 * 14.5, status: 'pending', by: 'Store manager' }); },
      desc: 'An order for coffee beans is already waiting. The owner rejects it with a reason, then the manager finds the reason on the order.' }
  ],

  fresh() {
    return { view: 'products', products: P0.map(p => Object.assign({}, p)), draft: null, path: '',
      orders: [{ id: 1041, pid: 'p4', qty: 400, total: 20, status: 'sent', by: 'Store manager' }] };
  },

  /* ---------- product UI (imitation of the real app) ---------- */
  view(S) {
    const nav = [['products', 'Products'], ['orders', 'Orders'], ['suppliers', 'Suppliers']];
    const me = SC.roles.find(r => r.id === S.role).name;
    const waiting = S.role === 'owner' ? S.orders.filter(o => o.status === 'pending').length : 0;
    return `<header class="top"><span class="logo">Shelfy</span>${nav.map(([k, t]) => `<a class="${S.view === k ? 'on' : ''}" data-act="${k === 'suppliers' ? 'na' : 'nav'}" data-v="${k}">${t}${k === 'orders' && waiting ? `<i class="badge">${waiting}</i>` : ''}</a>`).join('')}<span class="sp"></span><span class="me">${me}</span></header>
      <main class="page">${S.view === 'orders' ? vOrders(S) : vProducts(S)}</main>`;
  },
  modal(m, S) { return m.k === 'reorder' ? mReorder(S) : mOrder(S, m.id); },

  /* ---------- steps: derived from the state, so Back/Reset/odd clicks never confuse the hint ---------- */
  next(S) {
    const o = S.orders.find(o => o.id === 1042);
    if (S.sc === 'small') {
      if (!o && !S.ui.modal) return { step: 1, story: 'Oat milk is below its minimum, so its row shows a new "Reorder" button.', todo: 'click <b>Reorder</b> in the "Oat milk 1 L" row', targets: ['[data-act=reorder][data-v=p2]'] };
      if (!o && S.draft.qty !== 24) return { step: 2, story: 'The dialog suggests ' + suggest(P0[1]) + ' packs (twice the minimum minus the stock). The manager wants a bit more.', todo: 'change the quantity to <b>24</b>', targets: ['#qty'] };
      if (!o) return { step: 3, story: 'The total is ' + money(24 * 1.9) + ', under the ' + LIMIT + ' $ limit, so no approval is needed.', todo: 'click <b>Send order</b>', targets: ['#sendBtn'] };
      if (S.view !== 'orders') return { step: 4, story: 'The order went straight to the supplier.', todo: 'open <b>Orders</b> to see it', targets: ['[data-act=nav][data-v=orders]'] };
      return { done: true, story: 'Order #1042 is in the list with the status "Sent to supplier". The status column is new.', attention: ['#o1042 .status'] };
    }
    if (S.sc === 'big') {
      const of = S.path === 'reject' ? 6 : 5;
      if (!o && !S.ui.modal) return { step: 1, of, role: 'manager', story: 'Coffee beans are almost gone: 2 left, minimum 20.', todo: 'click <b>Reorder</b> in the "Coffee beans 1 kg" row', targets: ['[data-act=reorder][data-v=p3]'] };
      if (!o) return { step: 2, of, role: 'manager', story: 'The total is ' + money(38 * 14.5) + ', over the ' + LIMIT + ' $ limit. The button changes to "Send for approval" and a note explains why.', todo: 'click <b>Send for approval</b>', targets: ['#sendBtn'] };
      if (o.status === 'pending' && S.role !== 'owner') return { step: 3, of, role: 'owner', story: 'The order waits for the owner. Now look at it from the owner\'s side.' };
      if (o.status === 'pending' && !S.ui.modal && S.view !== 'orders') return { step: 3, of, role: 'owner', story: 'The owner sees a badge on "Orders": one order is waiting.', todo: 'open <b>Orders</b>', targets: ['[data-act=nav][data-v=orders]'] };
      if (o.status === 'pending' && !S.ui.modal) return { step: 4, of, role: 'owner', story: 'Order #1042 is marked "Waiting for approval".', todo: 'open order <b>#1042</b>', targets: ['[data-act=openOrder][data-v="1042"]'] };
      if (o.status === 'pending' && !S.ui.modal.reject) return { step: 5, of, role: 'owner', story: 'The owner sees what, how much and who asked. This is the branching point.', todo: 'click <b>Approve</b> (or <b>Reject</b> to see the other branch)', targets: ['#approveBtn'], branches: { reject: '#rejectBtn' } };
      if (o.status === 'pending') return { step: 6, of, role: 'owner', story: 'A reason is required, the manager will see it.', todo: 'type a reason, then click <b>Reject order</b>', targets: ['#reason', '#rejectOk'] };
      if (o.status === 'sent') return { done: true, story: 'Approved: the order went to the supplier, the same way as a small order.', attention: ['#o1042 .status'] };
      return { done: true, story: 'Rejected: the order stays in the list with the reason, nothing went to the supplier.', attention: ['#o1042 .status'] };
    }
    if (S.sc === 'reject') {
      if (o.status === 'pending' && S.view !== 'orders') return { step: 1, role: 'owner', story: 'The manager has already sent a ' + money(o.total) + ' order for approval.', todo: 'open <b>Orders</b>', targets: ['[data-act=nav][data-v=orders]'] };
      if (o.status === 'pending' && !S.ui.modal) return { step: 2, role: 'owner', story: 'Order #1042 waits for approval.', todo: 'open order <b>#1042</b>', targets: ['[data-act=openOrder][data-v="1042"]'] };
      if (o.status === 'pending' && !S.ui.modal.reject) return { step: 3, role: 'owner', story: 'The owner thinks 38 kg is too much for one order.', todo: 'click <b>Reject</b>', targets: ['#rejectBtn'] };
      if (o.status === 'pending') return { step: 4, role: 'owner', story: 'A reason is required.', todo: 'type a reason, then click <b>Reject order</b>', targets: ['#reason', '#rejectOk'] };
      if (S.role !== 'manager') return { step: 5, role: 'manager', story: 'The order is rejected. Now check what the manager sees.' };
      if (S.view !== 'orders') return { step: 6, role: 'manager', story: 'The manager opens the order list.', todo: 'open <b>Orders</b>', targets: ['[data-act=nav][data-v=orders]'] };
      return { done: true, story: 'The manager sees "Rejected" and the owner\'s reason under it, and can reorder a smaller quantity.', attention: ['#o1042 .status'] };
    }
  },

  /* ---------- product actions ---------- */
  actions: {
    nav(el, S) { S.view = el.dataset.v; },
    reorder(el, S) { const p = S.products.find(p => p.id === el.dataset.v); S.draft = { pid: p.id, qty: suggest(p) }; S.ui.modal = { k: 'reorder' }; },
    send(el, S) {
      const p = S.products.find(p => p.id === S.draft.pid), total = S.draft.qty * p.price, status = total > LIMIT ? 'pending' : 'sent';
      S.orders.push({ id: 1042, pid: p.id, qty: S.draft.qty, total, status, by: 'Store manager' });
      S.ui.modal = null; log('Order #1042: ' + S.draft.qty + ' x ' + p.name + ', ' + money(total) + ', ' + ST[status][0], status === 'sent' ? 'green' : 'blue');
      toast(status === 'sent' ? 'Order #1042 sent to ' + p.sup : 'Order #1042 sent to the owner for approval');
    },
    openOrder(el, S) { S.ui.modal = { k: 'order', id: +el.dataset.v }; },
    approve(el, S) { const o = S.orders.find(o => o.id === S.ui.modal.id); o.status = 'sent'; S.path = 'approve'; S.ui.modal = null; log('Owner approved #' + o.id, 'green'); toast('Approved, sent to the supplier'); },
    rejectStart(el, S) { S.ui.modal.reject = true; S.path = 'reject'; },
    rejectOk(el, S) { const o = S.orders.find(o => o.id === S.ui.modal.id); o.status = 'rejected'; o.reason = val('reason'); S.ui.modal = null; log('Owner rejected #' + o.id + ': ' + o.reason, 'red'); }
  },
  onInput(el, S) {
    if (el.id === 'reason') { S.ui.modal.reason = el.value; return; }
    if (el.id !== 'qty') return;
    S.draft.qty = Math.max(0, parseInt(el.value, 10) || 0);
    const p = S.products.find(p => p.id === S.draft.pid), total = S.draft.qty * p.price, over = total > LIMIT;
    document.getElementById('total').textContent = money(total);
    document.getElementById('sendBtn').textContent = over ? 'Send for approval' : 'Send order';
    document.getElementById('overNote').style.display = over ? '' : 'none';
  }
};
function val(id) { const e = document.getElementById(id); return e ? e.value.trim() : ''; }

function vProducts(S) {
  return `<h1>Products</h1><table class="tbl"><tr><th>Product</th><th>On shelf</th><th>Minimum</th><th>Supplier</th><th></th></tr>` +
    S.products.map(p => { const low = p.stock < p.min; return `<tr class="${low ? 'low' : ''}"><td>${p.name}</td><td>${p.stock}${low ? ' <span class="chip bad">low</span>' : ''}</td><td>${p.min}</td><td>${p.sup}</td><td>${low ? `<button class="btn" data-act="reorder" data-v="${p.id}">Reorder</button>` : ''}</td></tr>`; }).join('') + `</table>`;
}
function vOrders(S) {
  const waiting = S.orders.filter(o => o.status === 'pending').length;
  return `<h1>Orders ${S.role === 'owner' && waiting ? `<span class="chip warn">${waiting} waiting for you</span>` : ''}</h1><table class="tbl"><tr><th>#</th><th>Product</th><th>Qty</th><th>Total</th><th>Status</th></tr>` +
    S.orders.slice().reverse().map(o => { const p = S.products.find(p => p.id === o.pid); return `<tr id="o${o.id}"><td><a data-act="openOrder" data-v="${o.id}">#${o.id}</a></td><td>${p.name}</td><td>${o.qty}</td><td>${money(o.total)}</td><td><div class="status"><span class="chip ${ST[o.status][1]}">${ST[o.status][0]}</span>${o.status === 'sent' ? qpin('Q2') : ''}${o.reason ? `<div class="reason">Reason: ${esc(o.reason)}</div>` : ''}</div></td></tr>`; }).join('') + `</table>`;
}
function mReorder(S) {
  const p = S.products.find(p => p.id === S.draft.pid), total = S.draft.qty * p.price, over = total > LIMIT;
  return `<div class="dlg"><h2>Reorder: ${p.name}</h2><div class="kv"><span>Supplier</span><b>${p.sup}</b></div><div class="kv"><span>Price</span><b>${money(p.price)}</b></div>
    <label>Quantity <span class="hint">suggested: ${suggest(p)}${qpin('Q3')}</span><input id="qty" type="number" min="1" value="${S.draft.qty}" ${S.sc === 'small' ? 'data-want="24"' : ''}></label>
    <div class="kv big"><span>Total</span><b id="total">${money(total)}</b></div>
    <div id="overNote" class="note" style="${over ? '' : 'display:none'}">Over ${LIMIT} $: the owner must approve this order before it goes to the supplier.${qpin('Q1')}</div>
    <div class="row"><button class="btn ghost" data-act="_closeModal">Cancel</button><button class="btn" id="sendBtn" data-act="send">${over ? 'Send for approval' : 'Send order'}</button></div></div>`;
}
function mOrder(S, id) {
  const o = S.orders.find(o => o.id === id), p = S.products.find(p => p.id === o.pid), can = S.role === 'owner' && o.status === 'pending';
  return `<div class="dlg"><h2>Order #${o.id}</h2><div class="kv"><span>Product</span><b>${p.name}</b></div><div class="kv"><span>Quantity</span><b>${o.qty}</b></div><div class="kv"><span>Supplier</span><b>${p.sup}</b></div><div class="kv big"><span>Total</span><b>${money(o.total)}</b></div><div class="kv"><span>Requested by</span><b>${o.by}</b></div><div class="kv"><span>Status</span><b>${ST[o.status][0]}</b></div>
    ${S.ui.modal.reject ? `<label>Reason for the manager<textarea id="reason" rows="3" data-demo="Too much for one week, order 20 kg">${esc(S.ui.modal.reason || '')}</textarea></label><div class="row"><button class="btn ghost" data-act="_closeModal">Cancel</button><button class="btn bad" id="rejectOk" data-act="rejectOk" data-req="#reason">Reject order</button></div>`
    : can ? `<div class="row"><button class="btn ghost" id="rejectBtn" data-act="rejectStart">Reject</button><button class="btn" id="approveBtn" data-act="approve">Approve</button></div>`
    : `<div class="row"><button class="btn ghost" data-act="_closeModal">Close</button></div>`}</div>`;
}
