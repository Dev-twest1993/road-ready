// Road Ready: our plan from the house in Seminole to the forever farm.
// One shared list of "items" (tasks, phases, assets, ledger entries, reno projects...) synced through Supabase.
'use strict';
const RR = Object.assign({ env: 'test', backend: 'local' }, window.RR || {});
const ENV = RR.env;
const SB_URL = 'https://zwvgmrutbussrpbjfwmj.supabase.co';
// Public "anon" key: safe to ship in the page. Row Level Security in the database does the protecting.
const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp3dmdtcnV0YnVzc3JwYmpmd21qIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM0MDY3NjYsImV4cCI6MjEwODk4Mjc2Nn0.VdMrWr_2wtSZCa54abM5jnmEWIZ3NB3hPuMqIYN0Pxc';
const sb = RR.backend === 'supabase' && window.supabase ? supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'rr-auth' } }) : null;

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2));
const pad = n => String(n).padStart(2, '0');
const isoOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const TODAY = isoOf(new Date());
const addDays = (n, from = new Date()) => { const d = new Date(from); d.setDate(d.getDate() + n); return isoOf(d); };
const parseD = s => { if (!s) return null; const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d || 1); };
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtD = s => { const d = parseD(s); if (!d) return ''; const y = d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : ''; return `${MON[d.getMonth()]} ${d.getDate()}${y}`; };
const fmtMY = s => { const d = parseD(s); return d ? `${MON[d.getMonth()]} ${d.getFullYear()}` : ''; };
const daysUntil = s => Math.round((parseD(s) - parseD(TODAY)) / 864e5);
const money = n => (n < 0 ? '−' : '') + '$' + Math.round(Math.abs(n)).toLocaleString('en-US');
const kmoney = n => Math.abs(n) >= 1000 ? (n < 0 ? '−' : '') + '$' + (Math.abs(n) / 1000).toFixed(Math.abs(n) >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'k' : money(n);
const num = v => { const n = parseFloat(String(v ?? '').replace(/[^0-9.\-]/g, '')); return isFinite(n) ? n : 0; };

// ---------- icons ----------
const I = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  tasks: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>',
  money: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M16 15h2"/>',
  rig: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
  road: '<path d="M9 4l-5 2v14l5-2 6 2 5-2V4l-5 2z"/><path d="M9 4v14M15 6v14"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  back: '<path d="M15 6l-6 6 6 6"/>',
  grip: '<circle cx="9" cy="7" r="1.3"/><circle cx="15" cy="7" r="1.3"/><circle cx="9" cy="12" r="1.3"/><circle cx="15" cy="12" r="1.3"/><circle cx="9" cy="17" r="1.3"/><circle cx="15" cy="17" r="1.3"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  house: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
  trailer: '<rect x="2" y="7" width="15" height="9" rx="2"/><path d="M17 12h4M6 16v2M13 16v2"/><circle cx="9.5" cy="17.5" r="1.5"/>',
  truck: '<path d="M2 15V8h11v7M13 10h4l3 3v2h-7"/><circle cx="6" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
  boat: '<path d="M3 15l2 4h14l2-4z"/><path d="M12 3v12M12 4l6 9h-6"/>',
  box: '<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  book: '<path d="M4 4h10a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z"/><path d="M4 16a4 4 0 0 1 4-4h10"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
  flag: '<path d="M5 21V4h11l-2 4 2 4H5"/>',
  dollar: '<path d="M12 3v18M16 7H10a2.5 2.5 0 0 0 0 5h4a2.5 2.5 0 0 1 0 5H8"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  map: '<path d="M9 4l-5 2v14l5-2 6 2 5-2V4l-5 2z"/><path d="M9 4v14M15 6v14"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  chev: '<path d="M6 9l6 6 6-6"/>',
};
const ic = (n, s = 20, w = 1.8) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n] || ''}</svg>`;
const RVSVG = `<svg width="72" height="34" viewBox="0 0 84 40" aria-hidden="true"><g stroke="#1E1208" stroke-width="2" stroke-linejoin="round">
<path d="M3 13 Q3 9 7 9 H46 Q54 4 60 6 Q64 7 64 12 V20 H49 V31 H6 Q3 31 3 28 Z" fill="#F7EDE1"/>
<path d="M4 22 H48" stroke="#A9C285" stroke-width="3"/>
<path d="M51 9 Q57 7 61 10 V14 H51 Z" fill="#7FB7C9" stroke-width="1.5"/>
<rect x="9" y="13" width="9" height="6" rx="1.5" fill="#7FB7C9" stroke-width="1.5"/><rect x="31" y="13" width="7" height="5" rx="1.5" fill="#7FB7C9" stroke-width="1.5"/>
<rect x="22" y="13" width="6" height="16" rx="1" fill="#E3A65E" stroke-width="1.5"/>
<rect x="55" y="20" width="3" height="5" fill="#1E1208"/>
<path d="M50 25 H64 V18 Q64 15 67 15 H74 L80 22 V31 H50 Z" fill="#E3A65E"/>
<path d="M67 17 H73 L77 22 H67 Z" fill="#7FB7C9" stroke-width="1.5"/>
<circle cx="14" cy="32" r="4.5" fill="#1E1208" stroke="#C9B29B"/><circle cx="24" cy="32" r="4.5" fill="#1E1208" stroke="#C9B29B"/>
<circle cx="57" cy="32" r="4.5" fill="#1E1208" stroke="#C9B29B"/><circle cx="74" cy="32" r="4.5" fill="#1E1208" stroke="#C9B29B"/></g></svg>`;

// ---------- state ----------
const S = {
  items: new Map(), user: null, member: false, ready: false,
  tab: ['home', 'tasks', 'money', 'rig'].includes(lsGet('rr-tab')) ? lsGet('rr-tab') : 'home', view: null,
  who: 'All', hideDone: false, editMode: false, tseg: lsGet('rr-tseg') === 'shop' ? 'shop' : 'todo', shopFor: 'All', upWho: ['Tyler', 'Taylor'].includes(lsGet('rr-upwho')) ? lsGet('rr-upwho') : 'All',
  period: 'month', cat: 'All', seg: 'ledger',
};
function lsGet(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (_) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) { } }

const all = () => [...S.items.values()];
const byKind = k => all().filter(i => i.kind === k).sort((a, b) => a.position - b.position);
const kids = (pid, k) => all().filter(i => i.parent_id === pid && (!k || i.kind === k)).sort((a, b) => a.position - b.position);
const get = id => S.items.get(id);
const settings = () => byKind('meta').find(i => i.title === 'settings') || { data: {} };
const SET = () => settings().data || {};

// ---------- storage: Supabase or this device ----------
const LKEY = `rr-${ENV}-items`;
const DB = {
  async load() {
    if (!sb) return lsGet(LKEY) || [];
    const out = []; let from = 0;
    for (;;) {
      const { data, error } = await sb.from('rr_items').select('*').eq('env', ENV).range(from, from + 999);
      if (error) throw error; out.push(...data); if (data.length < 1000) break; from += 1000;
    }
    return out;
  },
  saveLocal() { if (!sb) lsSet(LKEY, all()); },
  async insert(rows) {
    if (!sb) return this.saveLocal();
    for (let i = 0; i < rows.length; i += 200) {
      const chunk = rows.slice(i, i + 200).map(r => ({ id: r.id, env: ENV, kind: r.kind, parent_id: r.parent_id || null, position: r.position, title: r.title, done: !!r.done, data: r.data || {} }));
      const { error } = await sb.from('rr_items').insert(chunk); if (error) return fail(error);
    }
  },
  async update(id, patch) {
    if (!sb) return this.saveLocal();
    const { error } = await sb.from('rr_items').update(patch).eq('id', id); if (error) fail(error);
  },
  async remove(ids) {
    if (!sb) return this.saveLocal();
    const { error } = await sb.from('rr_items').delete().in('id', ids); if (error) fail(error);
  },
  async wipe() {
    if (!sb) { S.items.clear(); return this.saveLocal(); }
    const { error } = await sb.from('rr_items').delete().eq('env', ENV); if (error) fail(error);
  },
};
function fail(e) { console.error(e); toast('Could not save: ' + (e.message || e)); }

function add(kind, o = {}) {
  const parent_id = o.parent_id || null;
  const sib = all().filter(i => i.parent_id === parent_id && i.kind === kind);
  const row = { id: uid(), env: ENV, kind, parent_id, position: o.position ?? (sib.reduce((m, i) => Math.max(m, i.position), 0) + 1), title: o.title || '', done: !!o.done, data: o.data || {} };
  S.items.set(row.id, row); render(); DB.insert([row]); return row;
}
function upd(id, patch) {
  const it = get(id); if (!it) return;
  const p = Object.assign({}, patch); if (p.data) p.data = Object.assign({}, it.data, p.data);
  Object.assign(it, p); render(); DB.update(id, p);
}
function descendants(id) { const out = []; const walk = pid => { for (const k of all().filter(i => i.parent_id === pid)) { out.push(k); walk(k.id); } }; walk(id); return out; }
function del(id, label) {
  const it = get(id); if (!it) return;
  const gone = [it, ...descendants(id)].map(r => JSON.parse(JSON.stringify(r)));
  for (const g of gone) S.items.delete(g.id);
  if (S.view && gone.some(g => g.id === S.view.id)) S.view = null;
  render(); DB.remove([id]);
  toast(`${label || 'Item'} deleted`, () => { for (const g of gone) S.items.set(g.id, g); render(); DB.insert(gone); });
}

// ---------- toast ----------
let toastT;
function toast(msg, undo) {
  document.querySelectorAll('.toast').forEach(t => t.remove()); clearTimeout(toastT);
  const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status');
  t.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button>Undo</button>' : ''}`;
  if (undo) t.querySelector('button').onclick = () => { t.remove(); undo(); };
  document.body.appendChild(t); toastT = setTimeout(() => t.remove(), undo ? 6000 : 3500);
}

// ---------- money helpers ----------
const entries = aid => kids(aid, 'entry');
function inPeriod(e, p) {
  if (p === 'all') return true; const d = e.data.date || ''; const t = TODAY;
  return p === 'month' ? d.slice(0, 7) === t.slice(0, 7) : d.slice(0, 4) === t.slice(0, 4);
}
function sums(list) { let inc = 0, out = 0; for (const e of list) { const a = num(e.data.amount); if (e.data.type === 'income') inc += a; else out += a; } return { inc, out, net: inc - out }; }
const assetsIn = g => byKind('asset').filter(a => (a.data.group || 'other') === g);
const field = (a, label) => ((a.data.fields || []).find(f => f.k.toLowerCase() === label.toLowerCase()) || {}).v || '';
const CATCOL = ['#A9C285', '#E3A65E', '#7FB7C9', '#C98FB7', '#D9C27A', '#B0A08F', '#8DD3A0', '#E08A6E'];

// Sample shopping list for the test app. place(type) returns the asset id for that kind of place.
function shopSeed(place) {
  const adelia = place('rental');
  return [['Smart lock for the front door', { for: place('airbnb'), qty: 1, est: 180 }], ['Bath towels, set of 8', { for: place('airbnb'), qty: 2, est: 60 }], ['Pool chemicals', { for: place('airbnb'), qty: 1, est: 90 }],
    ['Smoke detector batteries', { for: adelia, qty: 6, est: 3 }], ['Vinyl plank flooring', { for: place('rv'), qty: 6, est: 45, notes: 'Boxes. Measure the slide first.' }], ['Collapsible desk chairs', { for: place('rv'), qty: 2, est: 120 }],
    ['Sewer hose and macerator kit', { for: place('rv'), qty: 1, est: 230 }], ['Hitch pin and lock', { for: place('truck'), qty: 1, est: 40 }]].filter(x => x[1].for);
}
const placeName = a => !a ? 'No place' : a.title;
const shopPlaces = () => byKind('asset').filter(a => a.data.group === 'property' || a.data.type === 'rv' || a.data.type === 'truck');

// ---------- seed data for testing ----------
function seedRows() {
  const R = [];
  const mk = (kind, title, data = {}, parent = null, done = false) => { const r = { id: uid(), env: ENV, kind, parent_id: parent, position: R.filter(x => x.parent_id === parent && x.kind === kind).length + 1, title, done, data }; R.push(r); return r.id; };
  const d = n => addDays(n);
  mk('meta', 'settings', { launchLabel: 'Late spring 2027', launchDate: '2027-05-15', truckLeaseEnd: '2027-03-31', truckPayload: 3600, pinWeight: 2600, cargo: 800, sunHours: 4.5 });

  const tasks = (phase, list) => list.forEach(([t, who, due, done, notes]) => mk('task', t, { who, due: due == null ? '' : (typeof due === 'number' ? d(due) : due), notes: notes || '' }, phase, !!done));
  const cat = {}; CATS.forEach(([key, title]) => { cat[key] = mk('phase', title, { timeline: 1, key }); });
  tasks(cat.airbnb, [
    ['Read the City of Seminole short-term rental rules', 'Tyler', -20, 1],
    ['Call the City of Seminole about rental registration', 'Tyler', 8],
    ['Get DBPR vacation rental license', 'Taylor', 20],
    ['Get quotes for the 50-amp pedestal', 'Both', 16],
    ['Pick sewer plan: gravity tie-in or macerator', 'Tyler', 25, 0, 'Only use the macerator if the gravity tie-in won\'t work'],
    ['Pull permits and schedule inspections', 'Tyler', 40],
    ['Move the Sea Pro boat out of the side yard', 'Tyler', -9, 1],
    ['Smart lock and noise monitor', 'Tyler', -15, 1],
    ['Hire a cleaner and pool service', 'Taylor', 45],
    ['Furnish and stock the house', 'Taylor', 60],
    ['Professional listing photos', 'Taylor', 70],
    ['Write the house manual and guidebook', 'Taylor', 72],
  ]);
  tasks(cat.rv, [
    ['Shop 5th wheels in the $8k to $20k range', 'Both', 30],
    ['Buy the 5th wheel', 'Both', '2027-01-20'],
    ['Install Starlink and test the Progressive VPN', 'Tyler', 110],
    ['Two-night shakedown at a state park', 'Both', 125],
    ['Vet records and travel kit for Wrangler and Murphy', 'Taylor', 130],
  ]);
  tasks(cat.truck, [
    ['Decide: buy out the Dodge lease or buy new', 'Tyler', 20],
    ['Get truck loan pre-approval', 'Tyler', 35],
    ['Buy the truck before the lease ends', 'Tyler', '2027-02-15'],
    ['Install the 5th wheel hitch', 'Tyler', '2027-02-25'],
  ]);
  tasks(cat.airbnb, [
    ['Talk to a CPA about losing homestead', 'Both', -12, 1],
    ['Open a business checking account for the Airbnb', 'Taylor', -6, 1],
    ['Enter value, mortgage and rent for the Airbnb home', 'Tyler', -2, 0, 'Financials: Airbnb'],
    ['Register for Pinellas tourist development tax', 'Taylor', 11],
    ['Register with Florida DOR for sales tax', 'Taylor', 14],
    ['Short-term rental insurance quotes', 'Tyler', 24],
    ['Form LLCs for the rentals', 'Both', 37, 0, 'Talk to the lender first'],
  ]);
  tasks(cat.rv, [['Mail forwarding and domicile paperwork', 'Taylor', 135]]);
  tasks(cat.adelia, [
    ['Enter value, mortgage and rent for Adelia', 'Tyler', 5, 0, 'Financials: Adelia'],
    ['Decide on the lease renewal (ends Jul 2027)', 'Both', 150],
    ['Line up a handyman for repairs while we travel', 'Tyler', 90],
  ]);
  tasks(cat.jaywood, [
    ['Enter value, mortgage and rent for Jaywood', 'Tyler', 5, 0, 'Financials: Jaywood'],
    ['Decide on the lease renewal (ends Mar 2027)', 'Both', 60],
    ['Set up online rent payments', 'Taylor', 30],
  ]);

  // money
  const F = o => Object.entries(o).map(([k, v]) => ({ k, v }));
  const ent = (a, list) => list.forEach(([t, type, amount, day, category, note]) => mk('entry', t, { type, amount, date: typeof day === 'number' ? d(day) : day, category, notes: note || '' }, a));
  let a = mk('asset', 'Airbnb', { group: 'property', type: 'airbnb', subtitle: 'Home, Seminole · short-term rental', fields: F({ 'Estimated value': '', 'Mortgage balance': '', 'Nightly rate': '$189', 'Cleaner': 'TBD', 'Pool service': 'TBD', 'LLC': 'Not formed yet' }) });
  const m0 = TODAY.slice(0, 8);
  ent(a, [
    ['Payout: 4-night stay', 'income', 1120, m0 + '03', 'Income', 'Taxes collected by Airbnb'],
    ['Payout: 3-night stay', 'income', 860, -4, 'Income'],
    ['Payout: 5-night stay', 'income', 1480, -40, 'Income'],
    ['Payout: weekend stay', 'income', 740, -55, 'Income'],
    ['RV electrical hookup (50A pedestal)', 'expense', 2900, -30, 'Setup', 'Counts as Airbnb setup, not RV'],
    ['Smart lock and noise monitor', 'expense', 410, -15, 'Setup'],
    ['Macerator pump and hose', 'expense', 640, -10, 'Setup'],
    ['Furniture for the living room', 'expense', 1850, -45, 'Setup'],
    ['Turnover cleaning', 'expense', 145, m0 + '04', 'Turnovers'],
    ['Turnover cleaning', 'expense', 145, -38, 'Turnovers'],
    ['Pool service', 'expense', 120, m0 + '01', 'Pool', 'Repeats weekly'],
    ['Pool service', 'expense', 120, -33, 'Pool'],
    ['Duke Energy', 'expense', 238, m0 + '02', 'Utilities'],
    ['Guest supplies', 'expense', 210, -20, 'Supplies'],
  ]);
  a = mk('asset', 'Adelia', { group: 'property', type: 'rental', subtitle: 'Tampa · long-term rental', fields: F({ 'Estimated value': '', 'Mortgage balance': '', 'Monthly payment': '', 'Monthly rent': '$2,100', 'Lease ends': 'Jul 2027', 'Tenant': 'Sample tenant' }) });
  ent(a, [['Rent', 'income', 2100, m0 + '01', 'Rent'], ['Rent', 'income', 2100, -32, 'Rent'], ['Mortgage', 'expense', 1600, m0 + '01', 'Mortgage'], ['Mortgage', 'expense', 1600, -32, 'Mortgage'], ['Water heater repair', 'expense', 180, -18, 'Repairs']]);
  a = mk('asset', 'Jaywood', { group: 'property', type: 'rental', subtitle: 'Seminole · long-term rental', fields: F({ 'Estimated value': '', 'Mortgage balance': '', 'Monthly payment': '', 'Monthly rent': '$1,850', 'Lease ends': 'Mar 2027', 'Tenant': 'Sample tenant' }) });
  ent(a, [['Rent', 'income', 1850, m0 + '01', 'Rent'], ['Rent', 'income', 1850, -32, 'Rent'], ['Mortgage', 'expense', 1350, m0 + '01', 'Mortgage'], ['Mortgage', 'expense', 1350, -32, 'Mortgage'], ['Lawn care', 'expense', 60, -6, 'Upkeep']]);
  a = mk('asset', 'RV', { group: 'move', type: 'rv', subtitle: '5th wheel price and renovation', fields: F({ 'Price paid': '', 'Target price': '$8k to $20k', 'Year and model': '', 'Pin weight': '2,600 lb' }) });
  ent(a, [['Roof sealant and supplies', 'expense', 410, -8, 'Renovation'], ['Plywood for the soft floor', 'expense', 180, -3, 'Renovation'], ['LED light swap', 'expense', 110, -25, 'Renovation']]);
  a = mk('asset', 'Truck', { group: 'move', type: 'truck', subtitle: 'Replaces the leased Dodge', fields: F({ 'Budget': '$40,000', 'Lease ends': 'Mar 2027', 'Payload': '3,600 lb', 'Towing capacity': '' }) });
  ent(a, [['5th wheel hitch (used)', 'expense', 650, -14, 'Hitch']]);
  a = mk('asset', 'Sea Pro boat', { group: 'other', type: 'boat', subtitle: 'Keep if we can', fields: F({ 'Estimated value': '$25k to $28k', 'Plan': 'Keep if possible, sell if needed' }) });
  ent(a, [['Detailing and wax', 'expense', 220, -21, 'Upkeep']]);

  // rig
  [['200 W solar panel', { qty: 4, watts: 200, cost: 520 }, 1], ['100 Ah LiFePO4 battery', { qty: 4, ah: 100, cost: 1080 }], ['3000 W inverter/charger', { qty: 1, cost: 900 }], ['MPPT charge controller', { qty: 1, cost: 280 }], ['Cables, fuses and breakers', { qty: 1, cost: 260 }]].forEach(([t, dd, dn]) => mk('solar', t, dd, null, !!dn));
  [['Two work laptops', 120, 9], ['Starlink', 50, 12], ['12V fridge (average)', 45, 24], ['Lights and fans', 40, 5], ['Phones and iPad', 20, 4], ['Water pump', 60, 0.5]].forEach(([t, watts, hours]) => mk('load', t, { watts, hours }));
  ['Size the system', 'Buy panels', 'Mount panels on the roof', 'Run wire through the fridge vent', 'Install batteries and inverter', 'Wire the charge controller', 'Test, label and fuse everything'].forEach((t, i) => mk('solarstep', t, {}, null, i < 2));
  [['Roof reseal', 'Done', 400, 410], ['LED lights', 'Done', 120, 110], ['Blackout shades', 'Done', 250, 230], ['Soft floor by the door', 'In progress', 300, 180], ['Two desks for work calls', 'Next', 350, 0], ['Dog crate nook for Wrangler and Murphy', 'Next', 200, 0], ['Bunk room into Mason\'s room', 'Next', 800, 0], ['Carpet out, vinyl plank in', 'Next', 900, 0], ['New mattress', 'Next', 600, 0], ['Paint the cabinets', 'Next', 220, 0], ['Water heater anode rod', 'Next', 30, 0]].forEach(([t, status, budget, spent]) => mk('reno', t, { status, budget, spent }, null, status === 'Done'));
  [['Trailer tires turn 6 years old', d(50), 'Replace before the first trip', 'RV'], ['Repack wheel bearings', d(90), '', 'RV'], ['Roof inspection', d(30), 'Every 90 days', 'RV'], ['Torque the pin box bolts', d(100), '', 'RV'], ['Oil change before the first tow', d(120), '', 'Truck'], ['Brake and tire check', d(125), '', 'Truck']].forEach(([t, due, notes, vehicle]) => mk('maint', t, { due, notes, vehicle }));

  shopSeed(type => (R.find(r => r.kind === 'asset' && r.data.type === type) || {}).id).forEach(([t, dd]) => mk('shop', t, dd));
  [['Truck lease ends', '2027-03-31', 'Tyler'], ['Renew boat registration', d(40), 'Tyler'], ['Mason\'s 1st birthday', '2027-01-27', 'Both']].forEach(([t, date, who]) => mk('reminder', t, { date, who }));
  return R;
}

// ---------- rendering ----------
function render() {
  if (!S.ready) return;
  const app = $('app'); const key = S.tab + '|' + (S.view ? S.view.t + S.view.id : ''); const keep = app.dataset.k === key ? app.scrollTop : 0;
  let h = '';
  if (sb && (!S.user || S.authMode === 'newpass')) h = viewLogin();
  else if (sb && !S.member) h = viewJoin();
  else if (S.view && S.view.t === 'asset') h = viewAsset();
  else if (S.view && S.view.t === 'settings') h = viewSettings();
  else h = ({ home: viewHome, tasks: viewTasks, money: viewMoney, rig: viewRig }[S.tab] || viewHome)();
  app.innerHTML = `<div class="wrap">${ENV === 'test' ? '<div class="banner"><b>TEST</b> Sample data. Change anything you like. Reset it in Settings.</div>' : ''}${h}</div>`;
  app.dataset.k = key; app.scrollTop = keep;
  const authed = !sb || (S.user && S.member);
  $('tabs').hidden = !authed; $('fab').hidden = !authed;
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === S.tab));
  wireSortables();
}


// ---------- movable sections (drag the dots on a section header) ----------
const TGRIP = `<span class="tgrip" aria-label="Drag to move this section">${ic('grip', 18, 2)}</span>`;
const secH = (label, right = '') => `<div class="sec"><span class="sl">${label}</span><span class="sp"></span>${right}${TGRIP}</div>`;
function layoutOrder(screen, ids) { let o = lsGet('rr-layout-' + screen); if (!Array.isArray(o)) o = []; o = o.filter(k => ids.includes(k)); for (const k of ids) if (!o.includes(k)) o.push(k); return o; }
function board(screen, blocks) {
  blocks = blocks.filter(b => b && b[1]); const map = Object.fromEntries(blocks.map(b => [b[0], b]));
  return `<div class="board" data-board="${screen}">${layoutOrder(screen, blocks.map(b => b[0])).map(id => `<section class="dtile ${map[id][2] ? 'full' : ''}" data-tile="${id}">${map[id][1]}</section>`).join('')}</div>`;
}

// row markup helpers
function rowWrap(it, inner, { grip = false, cls = '', acts = '' } = {}) {
  return `<div class="rowwrap" data-id="${it.id}"><div class="acts">${acts || `<button class="e" data-act="edit" data-id="${it.id}">Edit</button><button class="d" data-act="del" data-id="${it.id}">Delete</button>`}</div><div class="row ${cls}" data-act="edit" data-id="${it.id}">${grip ? `<span class="grip" aria-label="Drag to reorder">${ic('grip', 18, 2)}</span>` : ''}${inner}</div></div>`;
}
const lateDot = (d, done) => d && d < TODAY && !done ? '<span class="late" title="Overdue"></span>' : '';
const tiOnly = (t, extra = '') => `<div class="main one"><span class="ti">${extra}${esc(t)}</span></div>`;
const shortD = s => { const d = parseD(s); return d ? `${MON[d.getMonth()]} ${d.getDate()}` : ''; };
const checkBtn = it => `<button class="check ${it.done ? 'on' : ''}" data-act="toggle" data-id="${it.id}" aria-label="${it.done ? 'Mark not done' : 'Mark done'}">${it.done ? ic('check', 16, 3) : ''}</button>`;
const addRow = (label, act, attrs = '') => `<button class="addrow" data-act="${act}" ${attrs}>${ic('plus', 16, 2.2)}${esc(label)}</button>`;

const CATS = [['airbnb', 'Airbnb', 'house', '#F2B84B'], ['rv', 'RV', 'trailer', '#49CC68'], ['truck', 'Truck', 'truck', '#5AA9F0'], ['adelia', 'Adelia', 'house', '#F07A8C'], ['jaywood', 'Jaywood', 'house', '#4FD1C5']];
function phasesOf(tl) { return byKind('phase').filter(p => (p.data.timeline || 1) == tl); }
function tlStats(tl) { const ph = phasesOf(tl); const ts = ph.flatMap(p => kids(p.id, 'task')); const done = ts.filter(t => t.done).length; return { ph, ts, done, pct: ts.length ? Math.round(done / ts.length * 100) : 0 }; }
const catMeta = c => { const m = CATS.find(x => x[0] === c.data.key); return { icon: m ? m[2] : 'flag', color: m ? m[3] : '#9AA6B2' }; };
// Everything that counts toward a category: its tasks, plus RV reno/solar/maintenance for RV ready and truck maintenance for Truck ready.
function catItems(c) {
  const out = kids(c.id, 'task');
  if (c.data.key === 'rv') out.push(...byKind('reno'), ...byKind('solarstep'), ...byKind('maint').filter(m => (m.data.vehicle || 'RV') === 'RV'));
  if (c.data.key === 'truck') out.push(...byKind('maint').filter(m => m.data.vehicle === 'Truck'));
  return out;
}
function catStat(c) { const it = catItems(c); const done = it.filter(x => x.done).length; return { n: it.length, done, pct: it.length ? Math.round(done / it.length * 100) : 0 }; }
function readiness() { const st = phasesOf(1).map(c => Object.assign({ c }, catStat(c))); const used = st.filter(x => x.n); return { st, pct: used.length ? Math.round(used.reduce((a, x) => a + x.pct, 0) / used.length) : 0 }; }
function rvTrack(pct) {
  return `<div class="road short" aria-label="${pct}% ready"><div class="ln"></div><div class="done" style="width:${pct}%"></div><span class="flag">${ic('flag', 18, 2)}</span><span class="rv" style="left:calc(36px + (100% - 72px) * ${pct / 100})">${RVSVG}</span></div>`;
}
function guessCat(text) {
  const t = text.toLowerCase();
  if (/truck|hitch|dodge|lease/.test(t)) return 'truck';
  if (/adelia|tampa/.test(t)) return 'adelia';
  if (/jaywood/.test(t)) return 'jaywood';
  if (/\brv\b|domicile|mail forwarding|5th wheel|fifth|roof|desk|starlink|shakedown|solar|camper|mattress|hit the road|vet records|wrangler|murphy/.test(t)) return 'rv';
  return 'airbnb';
}
// One-time switch from the old step-by-step phases to the four readiness categories. Also gives a brand-new (live) app its categories.
async function ensureCats() {
  if (phasesOf(1).some(p => p.data.key)) return;
  const made = {}, rows = [];
  CATS.forEach(([key, title], i) => { const r = { id: uid(), env: ENV, kind: 'phase', parent_id: null, position: i + 1, title, done: false, data: { timeline: 1, key } }; S.items.set(r.id, r); rows.push(r); made[key] = r.id; });
  await DB.insert(rows);
  const old = byKind('phase').filter(p => !p.data.key); const pos = {};
  for (const p of old) if ((p.data.timeline || 1) == 1) for (const t of kids(p.id, 'task')) { const k = guessCat(t.title); pos[k] = (pos[k] || 0) + 1; t.parent_id = made[k]; t.position = pos[k]; await DB.update(t.id, { parent_id: made[k], position: pos[k] }); }
  for (const m of byKind('maint')) if (!m.data.vehicle) { m.data.vehicle = /truck|oil|brake/i.test(m.title) ? 'Truck' : 'RV'; await DB.update(m.id, { data: m.data }); }
  if (old.length) { for (const p of old) { for (const d of descendants(p.id)) S.items.delete(d.id); S.items.delete(p.id); } await DB.remove(old.map(p => p.id)); }
}

function catTile(x) {
  const m = catMeta(x.c);
  return `<button class="cattile" data-act="gocat" data-id="${x.c.id}" style="--cc:${m.color}">
    <span class="ct"><span class="bubble cb">${ic(m.icon, 16)}</span><span class="nm">${esc(x.c.title)}</span></span>
    <span class="pc">${x.pct}%</span>
    <span class="bar thin"><i style="width:${x.pct}%"></i></span>
    <span class="l">${x.n ? `${x.done} of ${x.n} done` : 'Nothing added yet'}</span></button>`;
}
// One-time: Money category goes away (its tasks move to Airbnb, or RV for mail forwarding/domicile); Adelia and Jaywood get their own categories.
async function catsV2() {
  const st = settings(); if (!st.id || st.data.catsV >= 2) return;
  const ph = phasesOf(1); const by = k => ph.find(p => p.data.key === k);
  let pos = ph.reduce((m, p) => Math.max(m, p.position), 0);
  const SAMPLE = { adelia: ['Enter value, mortgage and rent for Adelia', 'Decide on the lease renewal (ends Jul 2027)', 'Line up a handyman for repairs while we travel'], jaywood: ['Enter value, mortgage and rent for Jaywood', 'Decide on the lease renewal (ends Mar 2027)', 'Set up online rent payments'] };
  for (const [key, title] of CATS) if (!by(key)) {
    const r = { id: uid(), env: ENV, kind: 'phase', parent_id: null, position: ++pos, title, done: false, data: { timeline: 1, key } }; S.items.set(r.id, r); ph.push(r);
    const ts = ENV === 'test' ? (SAMPLE[key] || []).map((t, i) => ({ id: uid(), env: ENV, kind: 'task', parent_id: r.id, position: i + 1, title: t, done: false, data: { who: 'Both', due: '', notes: '' } })) : [];
    ts.forEach(x => S.items.set(x.id, x)); await DB.insert([r, ...ts]);
  }
  const money = by('money');
  if (money) {
    for (const t of kids(money.id, 'task')) {
      let k = /domicile|mail forwarding/i.test(t.title) ? 'rv' : 'airbnb'; const g = guessCat(t.title); if (g === 'adelia' || g === 'jaywood') k = g;
      const to = by(k); const p = { parent_id: to.id, position: kids(to.id, 'task').reduce((m, i) => Math.max(m, i.position), 0) + 1 };
      Object.assign(t, p); await DB.update(t.id, p);
    }
    S.items.delete(money.id); await DB.remove([money.id]);
  }
  st.data.catsV = 2; await DB.update(st.id, { data: st.data });
}

// One-time: Financials ledgers get the same short names the shopping list and task categories use.
async function namesV3() {
  const st = settings(); if (!st.id || st.data.namesV >= 3) return;
  const MAP = { 'Airbnb · Home, Seminole': ['Airbnb', 'Home, Seminole · short-term rental'], 'Jaywood · Seminole': ['Jaywood', 'Seminole · long-term rental'], '5th wheel': ['RV', '5th wheel price and renovation'], 'New truck': ['Truck', null], 'Adelia': ['Adelia', 'Tampa · long-term rental'] };
  for (const a of byKind('asset')) { const m = MAP[a.title]; if (!m) continue; if (a.title === 'Adelia' && a.data.subtitle !== 'Long-term rental, Tampa') continue; a.title = m[0]; if (m[1]) a.data.subtitle = m[1]; await DB.update(a.id, { title: a.title, data: a.data }); }
  for (const x of all()) if (x.data && typeof x.data.notes === 'string' && /Money tab/.test(x.data.notes)) { x.data.notes = x.data.notes.replace(/Money tab: Airbnb · Home/g, 'Financials: Airbnb').replace(/Money tab/g, 'Financials'); await DB.update(x.id, { data: x.data }); }
  st.data.namesV = 3; await DB.update(st.id, { data: st.data });
}

// Up next order: pinned, then overdue, then due within a week, then the tasks that move the readiness score most.
function upNextTasks() {
  const used = phasesOf(1).filter(c => catStat(c).n).length || 1; const out = [];
  for (const c of phasesOf(1)) { const n = catStat(c).n || 1; for (const t of kids(c.id, 'task')) if (!t.done && !(t.data.snooze && t.data.snooze > TODAY)) out.push({ t, c, impact: 100 / (n * used) }); }
  const grp = x => x.t.data.pinned ? 0 : (x.t.data.due && x.t.data.due < TODAY) ? 1 : (x.t.data.due && daysUntil(x.t.data.due) <= 7) ? 2 : 3;
  out.sort((a, b) => grp(a) - grp(b) || (grp(a) === 0 ? a.t.data.pinned - b.t.data.pinned : 0) || (grp(a) === 3 ? b.impact - a.impact : 0) || ((a.t.data.due || '9999') < (b.t.data.due || '9999') ? -1 : (a.t.data.due || '9999') > (b.t.data.due || '9999') ? 1 : 0));
  out.forEach(x => { x.t._cat = x.c; }); return out.map(x => x.t);
}
function upRow(t) {
  const m = catMeta(t._cat || get(t.parent_id) || { data: {} });
  const acts = `<button class="p" data-act="pin" data-id="${t.id}">${t.data.pinned ? 'Unpin' : 'Pin'}</button><button class="s" data-act="snooze" data-id="${t.id}">Snooze</button><button class="w" data-act="reassign" data-id="${t.id}">Who</button>`;
  const due = t.data.due ? `<span class="meta ${t.data.due < TODAY ? 'bad' : ''}">${shortD(t.data.due)}</span>` : '';
  return rowWrap(t, `${checkBtn(t)}<span class="cdot" style="background:${m.color}" title="${esc((t._cat || {}).title || '')}"></span>${tiOnly(t.title, (t.data.pinned ? `<span class="pinned">${ic('pin', 13, 2.2)}</span>` : '') + lateDot(t.data.due, t.done))}${due}<span class="who ${esc(t.data.who)}">${esc(t.data.who || 'Both')}</span>`, { acts });
}
function openChoice(title, sub, opts) {
  const s = $('sheet'); s.hidden = false; SHEET = { choice: true };
  s.innerHTML = `<div class="scrim" data-act="closesheet"><div class="sheet" role="dialog" aria-label="${esc(title)}"><div class="hd"><button type="button" class="link" data-act="closesheet">Cancel</button><h2>${esc(title)}</h2><span style="width:52px"></span></div>
  <span class="muted small">${esc(sub)}</span>${opts.map(([label, act, id, v, on]) => `<button class="btn ${on ? 'acc' : ''}" data-act="${act}" data-id="${id}" data-v="${v}">${esc(label)}</button>`).join('')}</div></div>`;
}

function viewHome() {
  const s = SET(), R = readiness();
  const total = R.st.reduce((a, x) => a + x.n, 0), totalDone = R.st.reduce((a, x) => a + x.done, 0);
  const uw = S.upWho, mineOk = w => uw === 'All' || (w || 'Both') === uw || (w || 'Both') === 'Both';
  const open = upNextTasks().filter(t => mineOk(t.data.who));
  const rem = byKind('reminder').filter(r => r.data.date && daysUntil(r.data.date) >= -7 && mineOk(r.data.who)).sort((a, b) => a.data.date < b.data.date ? -1 : 1).slice(0, 3);
  const upNext = open.slice(0, 6).map(upRow).join('');
  const toBuy = byKind('shop').filter(x => !x.done); const buyEst = toBuy.reduce((t, x) => t + num(x.data.est) * (num(x.data.qty) || 1), 0);
  const nudge = toBuy.length ? `<button class="nudge" data-act="goshop">${ic('box', 16)}<span>${toBuy.length} item${toBuy.length === 1 ? '' : 's'} to buy${buyEst ? ` · about ${money(buyEst)}` : ''}</span><span class="dim">Shopping list</span></button>` : '';
  return `
  <div class="top"><div class="t"><span class="eyebrow">Prep in Florida</span><h1>Road to Launch</h1></div>
    <button class="btn icon" data-act="settings" aria-label="Settings">${ic('gear')}</button></div>
  ${board('home', [
    ['progress', secH('Launch readiness') + `<div class="card">
      <div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap"><span class="num" style="font-size:40px;font-family:var(--serif)">${R.pct}%</span><span class="muted">ready to roll · ${totalDone} of ${total} done</span></div>
      ${rvTrack(R.pct)}
      <button class="link" data-act="settings" style="text-align:left">Target launch: <b style="color:var(--text)">${esc(s.launchLabel || 'Not set')}</b> <span class="dim">· flexible</span></button>
    </div>`, true],
    ['cats', secH('Categories', '<span class="small dim">in any order</span>') + `<div class="grid2">${R.st.map(catTile).join('') || '<div class="card empty">No categories yet.</div>'}</div>`],
    ['upnext', secH('Up next', '<button class="link" data-act="tab" data-v="tasks">See all</button>') + `<div class="chips mini">${[['Tyler', 'Tyler'], ['Taylor', 'Taylor'], ['All', 'Both of us']].map(([v, l]) => `<button class="chip ${uw === v ? 'on' : ''}" data-act="upwho" data-v="${v}">${l}</button>`).join('')}</div>
      <div class="card flush list">${upNext || '<div class="empty">Nothing open. Nice work.</div>'}${rem.map(r => rowWrap(r, `<span class="bubble">${ic('bell', 16)}</span>${tiOnly(r.title)}<span class="meta">${shortD(r.data.date)}</span>`)).join('')}${nudge}</div>
      ${open.length ? '<span class="small dim">Swipe a task left to pin, snooze or reassign it.</span>' : ''}`],
    ['glance', secH('At a glance', '<button class="link" data-act="glancepick">Choose</button>') + `<div class="grid2 glancegrid" data-glance="1">${glanceKeys().map(k => GLANCE[k] ? `<div class="gwrap" data-g="${k}">${GLANCE[k][1]()}</div>` : '').join('') || '<div class="card empty">Tap Choose to pick some numbers.</div>'}</div>
      <span class="small dim">Press and hold a tile to move it.</span>`],
  ])}`;
}

// At a glance tiles. Each can be turned on or off (Choose) and reordered by press-and-hold; kept per device.
const monthOut = list => list.reduce((t, a) => t + sums(entries(a.id).filter(e => inPeriod(e, 'month'))).out, 0);
const monthNet = a => a ? sums(entries(a.id).filter(e => inPeriod(e, 'month'))).net : 0;
const signed = n => `${n >= 0 ? '+' : '−'}${money(Math.abs(n))}`;
function nextDue() {
  const t = byKind('task').filter(x => !x.done && x.data.due && x.data.due >= TODAY).map(x => [x.data.due, x.title, x]);
  const r = byKind('reminder').filter(x => x.data.date && x.data.date >= TODAY).map(x => [x.data.date, x.title, x]);
  return [...t, ...r].sort((a, b) => a[0] < b[0] ? -1 : 1)[0];
}
const GLANCE = {
  spent: ['Spent this month', () => { const pl = shopPlaces(); const out = monthOut(pl); const inc = pl.reduce((t, a) => t + sums(entries(a.id).filter(e => inPeriod(e, 'month'))).inc, 0);
    return `<button class="stat" data-act="tab" data-v="money"><span class="l">Spent this month</span><span class="v">${money(out)}</span><span class="l">In ${money(inc)} · all 5 places</span></button>`; }],
  rentals: ['Rental cash flow', () => { const rs = byKind('asset').filter(a => a.data.type === 'rental'); const net = rs.reduce((t, a) => t + monthNet(a), 0);
    return `<button class="stat" data-act="tab" data-v="money"><span class="l">Rental cash flow</span><span class="v ${net >= 0 ? 'ok' : 'bad'}">${signed(net)}</span><span class="l">${rs.map(a => `${esc(a.title)} ${signed(monthNet(a))}`).join(' · ') || 'Add a rental'}</span></button>`; }],
  lease: ['Truck lease countdown', () => { const s = SET();
    return `<button class="stat" data-act="settings"><span class="l">Truck lease ends</span><span class="v">${s.truckLeaseEnd ? daysUntil(s.truckLeaseEnd) + ' days' : 'Set date'}</span><span class="l">${s.truckLeaseEnd ? fmtD(s.truckLeaseEnd) : ''}</span></button>`; }],
  nextdue: ['Next due date', () => { const n = nextDue(); if (!n) return '<div class="stat"><span class="l">Next due</span><span class="v">Nothing</span><span class="l">No dates coming up</span></div>';
    const dd = daysUntil(n[0]); return `<button class="stat" data-act="edit" data-id="${n[2].id}"><span class="l">Next due · ${dd === 0 ? 'today' : dd === 1 ? 'tomorrow' : 'in ' + dd + ' days'}</span><span class="v sm2">${esc(n[1])}</span><span class="l">${fmtD(n[0])}</span></button>`; }],
  launch: ['Launch countdown', () => { const s = SET();
    return `<button class="stat" data-act="settings"><span class="l">Target launch</span><span class="v">${s.launchDate ? daysUntil(s.launchDate) + ' days' : 'Set date'}</span><span class="l">${esc(s.launchLabel || '')}</span></button>`; }],
  airbnb: ['Airbnb this month', () => { const air = byKind('asset').find(a => a.data.type === 'airbnb'); const net = monthNet(air);
    return `<button class="stat" ${air ? `data-act="asset" data-id="${air.id}"` : ''}><span class="l">Airbnb this month</span><span class="v ${net >= 0 ? 'ok' : 'bad'}">${signed(net)}</span><span class="l">profit</span></button>`; }],
  reno: ['RV reno projects', () => { const r = byKind('reno');
    return `<button class="stat" data-act="tab" data-v="rig"><span class="l">RV reno projects</span><span class="v">${r.filter(x => x.done).length} / ${r.length}</span><span class="l">done</span></button>`; }],
};
const GLANCE_DEFAULT = ['spent', 'rentals', 'lease', 'nextdue'];
function glanceKeys() { const k = lsGet('rr-glance'); return Array.isArray(k) ? k.filter(x => GLANCE[x]) : GLANCE_DEFAULT; }
function openGlancePick() {
  const on = glanceKeys(); const s = $('sheet'); s.hidden = false; SHEET = { glance: true };
  s.innerHTML = `<div class="scrim" data-act="closesheet"><div class="sheet" role="dialog" aria-label="Choose tiles"><div class="hd"><span style="width:52px"></span><h2>At a glance</h2><button type="button" class="link" data-act="closesheet">Done</button></div>
  <span class="muted small">Pick the numbers you want on Home. Press and hold a tile on Home to move it.</span>
  <div class="card flush">${Object.entries(GLANCE).map(([k, [l]]) => `<button class="gpick" data-act="glancetoggle" data-v="${k}"><span>${esc(l)}</span><span class="check ${on.includes(k) ? 'on' : ''}">${on.includes(k) ? ic('check', 16, 3) : ''}</span></button>`).join('')}</div></div></div>`;
}

function rigNote(c) {
  const k = c.data.key; if (k !== 'rv' && k !== 'truck') return '';
  const m = byKind('maint').filter(x => (x.data.vehicle || 'RV') === (k === 'rv' ? 'RV' : 'Truck'));
  const parts = k === 'rv' ? [[byKind('reno'), 'reno projects'], [byKind('solarstep'), 'solar steps'], [m, 'RV maintenance']] : [[m, 'truck maintenance']];
  const txt = parts.filter(([l]) => l.length).map(([l, n]) => `${l.filter(x => x.done).length}/${l.length} ${n}`).join(', ');
  return txt ? `<button class="rignote" data-act="tab" data-v="rig">${ic('rig', 14)}<span>Also counts ${txt} from the Rig tab</span></button>` : '';
}
function viewShop() {
  const places = shopPlaces(); const f = S.shopFor || 'All';
  const mine = byKind('shop').filter(x => f === 'All' || x.data.for === f);
  const open = mine.filter(x => !x.done), got = mine.filter(x => x.done);
  const est = open.reduce((t, x) => t + num(x.data.est) * (num(x.data.qty) || 1), 0);
  const paid = got.reduce((t, x) => t + num(x.data.paid), 0);
  const row = x => rowWrap(x, `${checkBtn(x)}${tiOnly(x.title + (num(x.data.qty) > 1 ? ` ×${num(x.data.qty)}` : ''))}${f === 'All' ? `<span class="vtag">${esc(placeName(get(x.data.for)))}</span>` : ''}<span class="amt">${money(x.done ? num(x.data.paid) : num(x.data.est) * (num(x.data.qty) || 1))}</span>`, { grip: true, cls: x.done ? 'done' : '' });
  return `
  <div class="chips">${[['All', 'All'], ...places.map(a => [a.id, placeName(a)])].map(([v, l]) => `<button class="chip ${f === v ? 'on' : ''}" data-act="shopfor" data-v="${v}">${esc(l)}</button>`).join('')}</div>
  <div class="grid2"><div class="stat"><span class="l">Still to buy</span><span class="v">${money(est)}</span><span class="l">${open.length} item${open.length === 1 ? '' : 's'}, estimated</span></div><div class="stat"><span class="l">Bought</span><span class="v">${money(paid)}</span><span class="l">added to Money</span></div></div>
  <div class="card flush"><div class="list" data-sort="shop">${open.map(row).join('') || '<div class="empty">Nothing on the list.</div>'}</div>${addRow('Add to the list', 'new', `data-kind="shop"`)}</div>
  ${got.length ? secH('Bought', '<span class="small dim">uncheck to undo the expense</span>') + `<div class="card flush"><div class="list" data-sort="shop">${got.map(row).join('')}</div></div>` : ''}
  <span class="small dim">Check an item off when you buy it. You'll enter what it really cost and it goes into that place's ledger on the Financials tab.</span>`;
}
function openBought(it) {
  const a = get(it.data.for); const guess = num(it.data.est) * (num(it.data.qty) || 1);
  const s = $('sheet'); s.hidden = false; SHEET = { bought: it.id };
  s.innerHTML = `<div class="scrim" data-act="closesheet"><form class="sheet" id="boughtForm" role="dialog" aria-label="Bought"><div class="hd"><button type="button" class="link" data-act="closesheet">Cancel</button><h2>Bought it</h2><button class="link" type="submit">Save</button></div>
  <h3 class="dtitle">${esc(it.title)}</h3>
  <div class="fld"><label for="bpaid">What did it really cost? ($)</label><input class="in" id="bpaid" type="number" inputmode="decimal" step="0.01" value="${guess || ''}"></div>
  <div class="fld"><label for="bdate">Date</label><input class="in" id="bdate" type="date" value="${TODAY}"></div>
  <button class="btn acc" type="submit">${a ? `Add to ${esc(placeName(a))} expenses` : 'Check it off'}</button>
  ${a ? '<button type="button" class="btn" data-act="boughtnoexp">Just check it off (no expense)</button>' : ''}</form></div>`;
  setTimeout(() => { const el = $('bpaid'); if (el) { el.focus(); el.select(); } }, 50);
}
function finishBought(withExp) {
  const it = get(SHEET.bought); if (!it) return closeSheet(); const a = get(it.data.for);
  const paid = num($('bpaid').value), date = $('bdate').value || TODAY; closeSheet();
  let entry = '';
  if (withExp && a && paid) entry = add('entry', { parent_id: a.id, title: it.title, data: { type: 'expense', amount: paid, date, category: 'Shopping', notes: 'From the shopping list' } }).id;
  upd(it.id, { done: true, data: { paid, entry, bought: date } });
  toast(entry ? `Added ${money(paid)} to ${placeName(a)}` : 'Checked off');
}
function unBuy(it) {
  const e = it.data.entry && get(it.data.entry);
  if (e) { S.items.delete(e.id); DB.remove([e.id]); }
  upd(it.id, { done: false, data: { entry: '', paid: '' } });
  toast(e ? 'Unchecked and the expense was removed' : 'Unchecked');
}
function viewTasks() {
  const seg = `<div class="seg"><button class="${S.tseg !== 'shop' ? 'on' : ''}" data-act="tseg" data-v="todo">To do</button><button class="${S.tseg === 'shop' ? 'on' : ''}" data-act="tseg" data-v="shop">Shopping list</button></div>`;
  if (S.tseg === 'shop') return `<div class="top"><div class="t"><span class="eyebrow">For the houses, the RV and the truck</span><h1>Tasks</h1></div></div>${seg}${viewShop()}`;
  const ph = phasesOf(1), em = S.editMode, col = lsGet('rr-collapsed') || [];
  const show = t => (S.who === 'All' || (t.data.who || 'Both') === S.who) && !(S.hideDone && t.done);
  const cards = ph.map(p => {
    const ts = kids(p.id, 'task'); const st = catStat(p); const m = catMeta(p); const shut = col.includes(p.id);
    return `<div class="card flush phase ${shut ? 'shut' : ''}" data-id="${p.id}" style="--cc:${m.color}">
      <div class="phead" data-act="${em ? 'edit' : 'collapse'}" data-id="${p.id}" role="button" aria-expanded="${!shut}">
        <span class="bubble cb">${ic(m.icon, 16)}</span>
        <span class="pt"><span class="pn">${esc(p.title)}</span><span class="bar thin"><i style="width:${st.pct}%"></i></span></span>
        <span class="muted small pcount">${st.pct}%</span>
        ${em ? `<button class="btn sm danger" data-act="del" data-id="${p.id}">Delete</button>` : `<span class="chev">${ic('chev', 18, 2.2)}</span>`}<span class="tgrip pgrip" aria-label="Drag to move this category">${ic('grip', 18, 2)}</span>
      </div>
      <div class="pbody">
      <div class="list tasklist" data-sort="task" data-parent="${p.id}">${ts.filter(show).map(t => rowWrap(t, `${checkBtn(t)}${tiOnly(t.title, lateDot(t.data.due, t.done))}<span class="who ${esc(t.data.who)}">${esc(t.data.who || 'Both')}</span>`, { grip: true, cls: t.done ? 'done' : '' })).join('')}</div>
      ${addRow('Add a task to ' + p.title, 'new', `data-kind="task" data-parent="${p.id}"`)}
      ${rigNote(p)}
      </div>
    </div>`;
  }).join('');
  return `
  <div class="top"><div class="t"><span class="eyebrow">Tap a category to open or close it.</span><h1>Tasks</h1></div>
    <button class="btn ${em ? 'acc' : ''}" data-act="editmode">${em ? 'Done' : 'Edit'}</button></div>
  ${seg}
  <div class="chips">${['All', 'Tyler', 'Taylor', 'Both'].map(w => `<button class="chip ${S.who === w ? 'on' : ''}" data-act="who" data-v="${w}">${w}</button>`).join('')}<button class="chip ${S.hideDone ? 'on' : ''}" data-act="hidedone">Hide done</button>${col.length ? '<button class="chip" data-act="openall">Open all</button>' : '<button class="chip" data-act="closeall">Close all</button>'}</div>
  ${em ? '<div class="banner" style="background:rgba(169,194,133,.14);border-color:rgba(169,194,133,.4);color:#D5E6BC">Edit mode: tap a category to rename it, delete categories, or drag a task onto another category to move it.</div>' : ''}
  <div class="phases" data-sort="phase" style="display:flex;flex-direction:column;gap:14px">${cards || '<div class="card empty">No categories yet.</div>'}</div>
  <button class="btn" data-act="new" data-kind="phase">${ic('plus', 16, 2.2)}Add a category</button>`;
}

function assetIcon(a) { return ic({ airbnb: 'house', rental: 'house', rv: 'trailer', truck: 'truck', boat: 'boat' }[a.data.type] || 'box'); }
function assetTile(a) {
  const es = entries(a.id), m = sums(es.filter(e => inPeriod(e, 'month'))), allS = sums(es);
  let line = '', right = '';
  if (a.data.group === 'property') {
    if (es.length) { line = `In ${money(m.inc)} · Out ${money(m.out)} this month`; right = `<span class="net ${m.net >= 0 ? 'ok' : 'bad'}">${m.net >= 0 ? '+' : ''}${money(m.net)}</span>`; }
    else line = 'Add rent and expenses';
  } else if (a.data.type === 'rv') {
    line = `Price ${field(a, 'Price paid') || '$0'} · Renovation ${money(allS.out)}`;
  } else {
    const f = (a.data.fields || []).filter(f => f.v).slice(0, 2).map(f => `${f.k}: ${f.v}`).join(' · ');
    line = f || 'Tap to add details'; if (allS.out) right = `<span class="net muted">${money(allS.out)} spent</span>`;
  }
  return `<div class="rowwrap" data-id="${a.id}" style="border:0"><button class="tile" data-act="asset" data-id="${a.id}"><div class="tt"><span class="ic">${assetIcon(a)}</span><span class="nm">${esc(a.title)}</span>${right}</div><span class="muted small">${esc(a.data.subtitle || '')}${a.data.subtitle ? ' · ' : ''}${esc(line)}</span></button></div>`;
}
function viewMoney() {
  const prop = assetsIn('property').flatMap(a => entries(a.id)).filter(e => inPeriod(e, 'month'));
  const ps = sums(prop); const move = sums(assetsIn('move').flatMap(a => entries(a.id)));
  const group = (g, label) => [g, secH(label) + `<div class="list assets" data-sort="asset" data-group="${g}" style="gap:10px">${assetsIn(g).map(assetTile).join('') || '<div class="card empty">Nothing here yet. Drag a tile here or add an asset.</div>'}</div>`];
  return `
  <div class="top"><div class="t"><span class="eyebrow">${MON[new Date().getMonth()]} ${new Date().getFullYear()}</span><h1>Financials</h1></div>
    <button class="btn acc" data-act="new" data-kind="entry">${ic('plus', 16, 2.2)}Expense</button></div>
  ${board('money', [
    ['totals', secH('This month') + `<div class="grid3">
      <div class="stat"><span class="l">Rental income</span><span class="v ok">${kmoney(ps.inc)}</span><span class="l">this month</span></div>
      <div class="stat"><span class="l">Expenses</span><span class="v">${kmoney(ps.out)}</span><span class="l">this month</span></div>
      <div class="stat"><span class="l">Move spend</span><span class="v amber">${kmoney(move.out)}</span><span class="l">RV + truck</span></div></div>`, true],
    group('property', 'Properties'), group('move', 'The move'), group('other', 'Other assets'),
  ])}
  <button class="btn" data-act="new" data-kind="asset">${ic('plus', 16, 2.2)}Add asset</button>
  <p class="dim small" style="margin:0">Drag the dots on a section header to move the whole section. Hold a tile to move just that tile.</p>`;
}

function viewAsset() {
  const a = get(S.view.id); if (!a) { S.view = null; return viewMoney(); }
  const es = entries(a.id); const inP = es.filter(e => inPeriod(e, S.period));
  const s = sums(inP); const cats = {}; for (const e of inP) if (e.data.type !== 'income') cats[e.data.category || 'Other'] = (cats[e.data.category || 'Other'] || 0) + num(e.data.amount);
  const catList = Object.entries(cats).sort((x, y) => y[1] - x[1]);
  const allCats = [...new Set(es.map(e => e.data.type === 'income' ? 'Income' : (e.data.category || 'Other')))];
  const list = inP.filter(e => S.cat === 'All' || (e.data.type === 'income' ? 'Income' : (e.data.category || 'Other')) === S.cat).sort((x, y) => (y.data.date || '') < (x.data.date || '') ? -1 : 1);
  const seg = S.seg;
  const head = `<div class="top" style="align-items:center"><button class="btn icon" data-act="back" aria-label="Back to Financials">${ic('back')}</button><div class="t"><span class="eyebrow">${esc(a.data.subtitle || '')}</span><h1 style="font-size:24px">${esc(a.title)}</h1></div></div>
  <div class="seg"><button class="${seg === 'ledger' ? 'on' : ''}" data-act="seg" data-v="ledger">Ledger</button><button class="${seg === 'details' ? 'on' : ''}" data-act="seg" data-v="details">Details</button></div>`;
  if (seg === 'details') {
    const fs = a.data.fields || [];
    return head + `<span class="muted small">Tap a value to change it. Swipe a row left to remove it.</span>
    <div class="card flush list">${fs.map((f, i) => `<div class="rowwrap" data-fi="${i}"><div class="acts"><button class="e" data-act="field" data-i="${i}">Edit</button><button class="d" data-act="delfield" data-i="${i}">Remove</button></div><div class="row" data-act="field" data-i="${i}"><span class="main"><span class="sub" style="font-size:14px">${esc(f.k)}</span></span><span class="amt" style="color:${f.v ? 'var(--text)' : 'var(--link)'}">${esc(f.v || 'Add')}</span></div></div>`).join('')}</div>
    ${addRow('Add a field (tenant, insurance, LLC...)', 'field', 'data-i="-1"')}
    <button class="btn" data-act="edit" data-id="${a.id}">Rename or regroup this asset</button>
    <button class="btn danger" data-act="del" data-id="${a.id}">Delete this asset</button>`;
  }
  return head + board('ledger', [
    ['totals', secH('Totals') + `<div class="chips">${['month', 'year', 'all'].map(p => `<button class="chip ${S.period === p ? 'on' : ''}" data-act="period" data-v="${p}">${{ month: 'This month', year: 'This year', all: 'All time' }[p]}</button>`).join('')}</div>
      <div class="grid3"><div class="stat"><span class="l">Income</span><span class="v ok">${kmoney(s.inc)}</span></div><div class="stat"><span class="l">Expenses</span><span class="v">${kmoney(s.out)}</span></div><div class="stat"><span class="l">Profit</span><span class="v ${s.net >= 0 ? 'ok' : 'bad'}">${kmoney(s.net)}</span></div></div>`],
    ['split', catList.length ? secH('Where the money went') + `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div class="catbar">${catList.map(([c, v], i) => `<i style="width:${v / s.out * 100}%;background:${CATCOL[i % CATCOL.length]}"></i>`).join('')}</div><div class="legend">${catList.map(([c, v], i) => `<span><i style="background:${CATCOL[i % CATCOL.length]}"></i>${esc(c)} ${Math.round(v / s.out * 100)}%</span>`).join('')}</div></div>` : ''],
    ['entries', secH('Entries') + `<div class="chips">${['All', ...allCats].map(c => `<button class="chip ${S.cat === c ? 'on' : ''}" data-act="cat" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div>
      <div class="card flush list">${list.map(e => rowWrap(e, `${tiOnly(e.title)}<span class="meta">${shortD(e.data.date)}</span><span class="amt ${e.data.type === 'income' ? 'ok' : ''}">${e.data.type === 'income' ? '+' : '−'}${money(num(e.data.amount))}</span>`)).join('') || '<div class="empty">No entries in this period.</div>'}${addRow('Add income or expense', 'new', `data-kind="entry" data-parent="${a.id}"`)}</div>`, true],
  ]);
}

function solarCalc() {
  const s = SET(); const parts = byKind('solar');
  const W = parts.reduce((t, p) => t + num(p.data.watts) * (num(p.data.qty) || 1), 0);
  const Ah = parts.reduce((t, p) => t + num(p.data.ah) * (num(p.data.qty) || 1), 0);
  const use = byKind('load').reduce((t, l) => t + num(l.data.watts) * num(l.data.hours), 0) / 1000; // kWh/day
  const make = W * (num(s.sunHours) || 4.5) * 0.75 / 1000; // kWh/day after losses
  const store = Ah * 12.8 * 0.9 / 1000;
  const deficit = use - make;
  const days = deficit <= 0 ? Infinity : store / deficit;
  return { W, Ah, use, make, store, days };
}
function viewRig() {
  const s = SET(); const pay = num(s.truckPayload), pin = num(s.pinWeight), cargo = num(s.cargo); const fits = pay && pin ? pin + cargo <= pay : null;
  const sc = solarCalc(); const steps = byKind('solarstep'); const renos = byKind('reno'); const maint = byKind('maint');
  const rv = byKind('asset').find(a => a.data.type === 'rv');
  const renoSpent = renos.reduce((t, r) => t + num(r.data.spent), 0), renoBud = renos.reduce((t, r) => t + num(r.data.budget), 0);
  const list = (items, inner, sort) => `<div class="list" data-sort="${sort}">${items.map(it => rowWrap(it, inner(it), { grip: true, cls: it.done ? 'done' : '' })).join('')}</div>`;
  return `
  <div class="top"><div class="t"><span class="eyebrow">Truck, 5th wheel, solar</span><h1>Rig</h1></div>${rv ? `<button class="btn sm" data-act="asset" data-id="${rv.id}">RV ledger</button>` : ''}</div>
  ${board('rig', [
    ['payload', secH('Payload check', fits == null ? '<span class="pill no">Enter numbers</span>' : fits ? '<span class="pill">Fits</span>' : '<span class="pill red">Over</span>') + `<button class="card" data-act="payload" style="text-align:left;color:var(--text);display:flex;flex-direction:column;gap:10px">
      <div class="bar" style="width:100%"><i style="width:${pay ? Math.min(100, (pin + cargo) / pay * 100) : 0}%;${fits === false ? 'background:var(--bad)' : ''}"></i></div>
      <span class="muted small">Pin weight ${pin.toLocaleString()} lb + family, dogs, gear ${cargo.toLocaleString()} lb = ${(pin + cargo).toLocaleString()} of ${pay ? pay.toLocaleString() + ' lb payload' : 'truck payload (from the door sticker)'}. Tap to change.</span></button>`],
    ['solar', secH('Solar and boondocking', `<span class="small dim">${steps.filter(x => x.done).length} of ${steps.length} steps</span>`) + `<div class="card" style="display:flex;flex-direction:column;gap:12px">
      <div class="grid3"><div class="stat"><span class="l">Panels</span><span class="v">${sc.W} W</span></div><div class="stat"><span class="l">Battery</span><span class="v">${sc.Ah} Ah</span></div><div class="stat"><span class="l">Daily use</span><span class="v">${sc.use.toFixed(1)} kWh</span></div></div>
      <span class="small muted">Panels make about ${sc.make.toFixed(1)} kWh on a ${s.sunHours || 4.5}-sun-hour day. ${sc.days === Infinity ? '<b class="ok">Solar covers your daily use: you can stay off-grid as long as the sun shines.</b>' : `With no shore power you can stay off-grid about <b class="amber">${sc.days.toFixed(1)} days</b> before the batteries run down.`}</span></div>`],
    ['parts', secH('Solar parts', '<span class="small dim">checked = bought</span>') + `<div class="card flush">${list(byKind('solar'), p => `${checkBtn(p)}${tiOnly(p.title)}<span class="amt">${money(num(p.data.cost))}</span>`, 'solar')}${addRow('Add a part', 'new', 'data-kind="solar"')}</div>`],
    ['loads', secH('What we run each day') + `<div class="card flush">${list(byKind('load'), l => `${tiOnly(l.title)}<span class="amt">${(num(l.data.watts) * num(l.data.hours) / 1000).toFixed(2)} kWh</span>`, 'load')}${addRow('Add a device', 'new', 'data-kind="load"')}</div>`],
    ['steps', secH('DIY install steps') + `<div class="card flush">${list(steps, x => `${checkBtn(x)}${tiOnly(x.title)}`, 'solarstep')}${addRow('Add a step', 'new', 'data-kind="solarstep"')}</div>`],
    ['reno', secH('Renovation', `<span class="small dim">${renos.filter(r => r.done).length}/${renos.length} · ${kmoney(renoSpent)} of ${kmoney(renoBud)}</span>`) + `<div class="card flush">${list(renos, r => `${checkBtn(r)}${tiOnly(r.title)}${r.data.status === 'In progress' ? '<span class="pill no">In progress</span>' : ''}`, 'reno')}${addRow('Add a reno project', 'new', 'data-kind="reno"')}</div>`],
    ['maint', secH('Maintenance') + `<div class="card flush">${list(maint, m => { return `${checkBtn(m)}${tiOnly(m.title, lateDot(m.data.due, m.done))}<span class="vtag">${esc(m.data.vehicle || 'RV')}</span><span class="meta ${m.data.due && m.data.due < TODAY && !m.done ? 'bad' : ''}">${shortD(m.data.due)}</span>`; }, 'maint')}${addRow('Add maintenance', 'new', 'data-kind="maint"')}</div>`],
  ])}`;
}

function viewSettings() {
  const s = SET();
  const f = (k, label, type = 'text') => `<div class="fld"><label for="s_${k}">${label}</label><input class="in" id="s_${k}" data-set="${k}" type="${type}" value="${esc(s[k] ?? '')}"></div>`;
  return `
  <div class="top" style="align-items:center"><button class="btn icon" data-act="back" aria-label="Back">${ic('back')}</button><div class="t"><span class="eyebrow">${ENV === 'test' ? 'Test environment' : 'Live'}</span><h1 style="font-size:24px">Settings</h1></div></div>
  <div class="card" style="display:flex;flex-direction:column;gap:12px">
    <b>Dates</b>
    ${f('launchLabel', 'Target launch (what Home shows)')}
    <div class="row2">${f('launchDate', 'Launch date', 'date')}${f('truckLeaseEnd', 'Truck lease ends', 'date')}</div>
    <b style="margin-top:6px">Rig</b>
    <div class="row2">${f('truckPayload', 'Truck payload (lb)', 'number')}${f('pinWeight', 'Pin weight (lb)', 'number')}</div>
    <div class="row2">${f('cargo', 'Family, dogs, gear (lb)', 'number')}${f('sunHours', 'Sun hours per day', 'number')}</div>
    <span class="dim small">Changes save as you type.</span>
  </div>
  <div class="card" style="display:flex;flex-direction:column;gap:10px"><b>Look</b><span class="muted small">Try a color theme. This only changes this device.</span>
    <div class="chips">${THEMES.map(([k, l]) => `<button class="chip ${(document.body.dataset.theme || 'cedar') === k ? 'on' : ''}" data-act="theme" data-v="${k}">${l}</button>`).join('')}</div>
    <button class="btn sm" data-act="resetlayout" style="align-self:flex-start">Put all sections back in the original order</button></div>
  ${ENV === 'test' ? `<div class="card" style="display:flex;flex-direction:column;gap:10px"><b>Test data</b><span class="muted small">Wipes everything in the test app and loads the sample data again. The live app is never touched.</span><button class="btn danger" data-act="reseed">Reset test data</button></div>` : ''}
  ${sb ? `<button class="btn" data-act="signout">Sign out${S.user ? ' (' + esc(S.user.email) + ')' : ''}</button>` : '<span class="dim small">Test data is saved on this device only.</span>'}`;
}

function viewLogin() {
  const m = S.authMode || 'in';
  if (m === 'newpass') return `<div class="login"><h1>New password</h1><span class="muted">Pick a new password for ${esc(S.user ? S.user.email : 'your account')}.</span>
  <form id="newPassForm" class="card" style="display:flex;flex-direction:column;gap:12px">
    <div class="fld"><label for="npass">New password</label><input class="in" id="npass" type="password" autocomplete="new-password" minlength="6" required></div>
    <button class="btn acc" type="submit">Save password</button></form></div>`;
  const up = m === 'up';
  return `<div class="login"><h1>Road Ready</h1><span class="muted">${up ? 'Create your login. Use the same email and password as 75 Hard if you like.' : 'Sign in with your email and password (same as 75 Hard).'}</span>
  <form id="loginForm" class="card" style="display:flex;flex-direction:column;gap:12px">
    <div class="fld"><label for="lemail">Email</label><input class="in" id="lemail" type="email" autocomplete="email" required></div>
    <div class="fld"><label for="lpass">Password</label><input class="in" id="lpass" type="password" autocomplete="${up ? 'new-password' : 'current-password'}" minlength="6" required></div>
    <button class="btn acc" type="submit">${up ? 'Create account' : 'Sign in'}</button>
  </form>
  <button class="link" data-act="authmode" data-v="${up ? 'in' : 'up'}">${up ? 'Already have a login? Sign in' : 'New here? Create an account'}</button>
  ${up ? '' : '<button class="link" data-act="forgot">Forgot password?</button>'}</div>`;
}
function viewJoin() {
  return `<div class="login"><h1>Join the family plan</h1><span class="muted">Enter the household code once. After that this account is in.</span>
  <form id="joinForm" class="card" style="display:flex;flex-direction:column;gap:12px">
    <div class="fld"><label for="jname">Your name</label><input class="in" id="jname" placeholder="Tyler or Taylor" required></div>
    <div class="fld"><label for="jcode">Household code</label><input class="in" id="jcode" autocapitalize="none" autocomplete="off" required></div>
    <button class="btn acc" type="submit">Join</button>
  </form><button class="link" data-act="signout">Use a different account</button></div>`;
}


// ---------- details card: tap a row to see everything about it, with notes you can edit ----------
function fmtVal(it, f) {
  const [path, label, type, opts] = f; const v = getPath(it, path);
  if (path === 'parent_id') { const p = get(v); return p ? p.title : ''; }
  if (type === 'toggle') return v ? 'Yes' : 'No';
  if (type === 'date') return v ? fmtD(v) + (/due/i.test(label) && v < TODAY && !it.done ? ' (overdue)' : '') : '';
  if (type === 'chips' || type === 'select') { const o = (typeof opts === 'function' ? opts() : opts) || []; const m = o.map(x => Array.isArray(x) ? x : [x, x]).find(x => String(x[0]) === String(v)); return m ? m[1] : (v ?? ''); }
  if (type === 'number' && /\$/.test(label)) return v === '' || v == null ? '' : money(num(v));
  if (type === 'number' && it.kind === 'load' && /watts/i.test(label) && v !== '') return v + ' W';
  if (type === 'number' && it.kind === 'load' && /hours/i.test(label) && v !== '') return v + ' h';
  return v ?? '';
}
const DONE_KINDS = { shop: ['Mark bought', 'Bought'], task: ['Mark done', 'Done'], reno: ['Mark done', 'Done'], solar: ['Mark bought', 'Bought'], solarstep: ['Mark done', 'Done'], maint: ['Mark done', 'Done'] };
function openDetail(it) {
  const F = FORMS[it.kind]; if (!F) return openForm(it.kind, it);
  const rows = F.f.filter(f => f[0] !== 'title' && f[0] !== 'done' && !/^data\.notes?$/.test(f[0])).map(f => [f[1].replace(/ \(.*?\)$/, '').replace(/\?$/, ''), fmtVal(it, f)]).filter(x => x[1] !== '' && x[1] != null);
  if (it.kind === 'task' && it.data.snooze && it.data.snooze > TODAY) rows.push(['Snoozed until', fmtD(it.data.snooze)]);
  if (it.kind === 'shop' && it.done) rows.push(['Paid', money(num(it.data.paid)) + (it.data.entry ? ' · in Financials' : '')]);
  if (it.kind === 'load') rows.push(['Per day', (num(it.data.watts) * num(it.data.hours) / 1000).toFixed(2) + ' kWh']);
  const notes = it.data.notes ?? it.data.note ?? '';
  const dn = DONE_KINDS[it.kind];
  const s = $('sheet'); s.hidden = false; SHEET = { detail: it.id };
  s.innerHTML = `<div class="scrim" data-act="closesheet"><div class="sheet" role="dialog" aria-label="${esc(it.title)}">
    <div class="hd"><button type="button" class="link" data-act="closesheet">Close</button><h2 style="font-size:15px;font-family:var(--sans);font-weight:600;color:var(--muted)">${esc(F.name)}</h2><button class="link" data-act="editform" data-id="${it.id}">Edit</button></div>
    <h3 class="dtitle ${it.done ? 'isdone' : ''}">${esc(it.title)}</h3>
    ${dn ? `<button class="btn ${it.done ? '' : 'acc'}" data-act="toggle" data-id="${it.id}">${it.done ? ic('check', 16, 3) + dn[1] + ' · tap to undo' : dn[0]}</button>` : ''}
    ${it.kind === 'task' && !it.done ? `<button class="btn" data-act="pin" data-id="${it.id}">${ic('pin', 16, 2)}${it.data.pinned ? 'Unpin from Up next' : 'Pin to the top of Up next'}</button>` : ''}
    ${rows.length ? `<div class="card flush dl">${rows.map(([k, v]) => `<div class="dr"><span class="dk">${esc(k)}</span><span class="dv">${esc(v)}</span></div>`).join('')}</div>` : ''}
    <div class="fld"><label for="dnotes">Notes</label><textarea class="in" id="dnotes" data-notes="${it.id}" placeholder="Add details, links, phone numbers, quotes...">${esc(notes)}</textarea><span class="small dim" id="dsaved">Saves as you type.</span></div>
    <button class="btn danger" data-act="del" data-id="${it.id}">Delete</button>
  </div></div>`;
}

// ---------- forms ----------
const WHO = ['Tyler', 'Taylor', 'Both'];
function phaseOpts() { return phasesOf(1).map(p => [p.id, p.title]); }
const FORMS = {
  task: { name: 'Task', f: [['title', 'What needs doing?', 'text'], ['parent_id', 'Category', 'select', phaseOpts], ['data.who', 'Who', 'chips', WHO], ['data.due', 'Due', 'date'], ['data.notes', 'Notes (optional)', 'textarea']] },
  phase: { name: 'Category', f: [['title', 'Category name', 'text']] },
  entry: { name: 'Income or expense', f: [['data.type', 'Type', 'chips', [['expense', 'Expense'], ['income', 'Income']]], ['title', 'Description', 'text'], ['data.amount', 'Amount ($)', 'number'], ['parent_id', 'Which asset', 'select', () => byKind('asset').map(a => [a.id, a.title])], ['data.category', 'Category', 'cat'], ['data.date', 'Date', 'date'], ['data.notes', 'Notes', 'textarea']] },
  asset: { name: 'Asset', f: [['title', 'Name', 'text'], ['data.subtitle', 'Short description', 'text'], ['data.group', 'Section', 'select', () => [['property', 'Properties'], ['move', 'The move'], ['other', 'Other assets']]], ['data.type', 'Kind', 'select', () => [['airbnb', 'Airbnb'], ['rental', 'Long-term rental'], ['rv', '5th wheel'], ['truck', 'Truck'], ['boat', 'Boat'], ['other', 'Other']]]] },
  reno: { name: 'Reno project', f: [['title', 'Project', 'text'], ['data.status', 'Status', 'chips', ['Next', 'In progress', 'Done']], ['data.budget', 'Budget ($)', 'number'], ['data.spent', 'Spent so far ($)', 'number'], ['data.notes', 'Notes', 'textarea']] },
  reminder: { name: 'Reminder', f: [['title', 'Remind us to...', 'text'], ['data.date', 'Date', 'date'], ['data.who', 'Who', 'chips', WHO], ['data.notes', 'Notes', 'textarea']] },
  solar: { name: 'Solar part', f: [['title', 'Part', 'text'], ['data.qty', 'How many', 'number'], ['data.watts', 'Watts each (panels)', 'number'], ['data.ah', 'Amp-hours each (batteries)', 'number'], ['data.cost', 'Total cost ($)', 'number'], ['done', 'Bought', 'toggle'], ['data.notes', 'Notes', 'textarea']] },
  load: { name: 'Device', f: [['title', 'Device', 'text'], ['data.watts', 'Watts', 'number'], ['data.hours', 'Hours per day', 'number'], ['data.notes', 'Notes', 'textarea']] },
  solarstep: { name: 'Install step', f: [['title', 'Step', 'text'], ['done', 'Done', 'toggle'], ['data.notes', 'Notes', 'textarea']] },
  shop: { name: 'Shopping item', f: [['title', 'What to buy', 'text'], ['data.for', 'For', 'select', () => shopPlaces().map(a => [a.id, placeName(a)])], ['data.qty', 'How many', 'number'], ['data.est', 'Estimated price each ($)', 'number'], ['data.notes', 'Notes', 'textarea']] },
  maint: { name: 'Maintenance', f: [['title', 'What', 'text'], ['data.vehicle', 'For', 'chips', ['Truck', 'RV']], ['data.due', 'Due', 'date'], ['data.notes', 'Notes', 'textarea']] },
};
const ADDABLE = [['task', 'Task', 'tasks'], ['shop', 'Shopping item', 'box'], ['entry', 'Expense', 'dollar'], ['reno', 'Reno project', 'wrench'], ['reminder', 'Reminder', 'bell'], ['phase', 'Category', 'flag'], ['asset', 'Asset', 'layers'], ['solar', 'Solar part', 'sun'], ['load', 'Device', 'bolt'], ['maint', 'Maintenance', 'rig']];

function getPath(it, p) { if (p.startsWith('data.')) return (it.data || {})[p.slice(5)]; return it[p]; }
let SHEET = null;
function closeSheet() { const s = $('sheet'); s.innerHTML = ''; s.hidden = true; SHEET = null; }
function openPicker() {
  const s = $('sheet'); s.hidden = false;
  s.innerHTML = `<div class="scrim" data-act="closesheet"><div class="sheet" role="dialog" aria-label="Add new"><div class="hd"><button class="link" data-act="closesheet">Cancel</button><h2>Add new</h2><span style="width:52px"></span></div>
  <span class="muted small">What are you adding?</span>
  <div class="kinds">${ADDABLE.map(([k, l, i]) => `<button data-act="new" data-kind="${k}">${ic(i)}${l}</button>`).join('')}</div></div></div>`;
}
function openForm(kind, item, ctx = {}) {
  const F = FORMS[kind]; if (!F) return;
  if (item && item.data && item.data.notes == null && item.data.note) item.data.notes = item.data.note;
  const it = item || { kind, title: '', data: {}, done: false, parent_id: ctx.parent || null };
  if (!item) { // sensible defaults
    if (kind === 'task') { it.data.who = 'Both'; it.parent_id = ctx.parent || (phasesOf(1)[0] || byKind('phase')[0] || {}).id; }
    if (kind === 'phase') it.data.timeline = 1;
    if (kind === 'maint') it.data.vehicle = 'RV';
    if (kind === 'shop') { it.data.qty = 1; const f = S.shopFor && S.shopFor !== 'All' ? S.shopFor : (shopPlaces()[0] || {}).id; it.data.for = f; }
    if (kind === 'entry') { it.data.type = 'expense'; it.data.date = TODAY; it.parent_id = ctx.parent || (S.view && S.view.t === 'asset' ? S.view.id : (byKind('asset')[0] || {}).id); }
    if (kind === 'reno') it.data.status = 'Next';
    if (kind === 'reminder') { it.data.who = 'Both'; it.data.date = addDays(7); }
    if (kind === 'asset') { it.data.group = 'other'; it.data.type = 'other'; }
  }
  if (kind === 'phase' && it.data.timeline != null) it.data.timeline = String(it.data.timeline);
  SHEET = { kind, item, it, place: kind === 'trip' ? (it.data.start || null) : (it.data.lat != null ? { place: it.title, lat: it.data.lat, lng: it.data.lng } : null) };
  const fields = F.f.map(([path, label, type, opts], i) => {
    const id = 'f' + i; const v = getPath(it, path);
    if (type === 'select') { const o = typeof opts === 'function' ? opts() : opts; return `<div class="fld"><label for="${id}">${label}</label><select class="in" id="${id}" data-path="${path}">${o.map(([k, l]) => `<option value="${esc(k)}" ${String(v) === String(k) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></div>`; }
    if (type === 'chips') { const o = opts.map(x => Array.isArray(x) ? x : [x, x]); return `<div class="fld"><span class="lb">${label}</span><div class="chips" data-path="${path}" data-chips>${o.map(([k, l]) => `<button type="button" class="chip ${String(v) === k ? 'on' : ''}" data-v="${esc(k)}">${esc(l)}</button>`).join('')}</div></div>`; }
    if (type === 'textarea') return `<div class="fld"><label for="${id}">${label}</label><textarea class="in" id="${id}" data-path="${path}">${esc(v || '')}</textarea></div>`;
    if (type === 'toggle') return `<label class="toggle"><input type="checkbox" data-path="${path}" ${v ? 'checked' : ''}>${label}</label>`;
    if (type === 'cat') { const cats = [...new Set(byKind('entry').map(e => e.data.category).filter(Boolean))]; return `<div class="fld"><label for="${id}">${label}</label><input class="in" id="${id}" data-path="${path}" list="catlist" value="${esc(v || '')}" placeholder="Setup, Turnovers, Pool, Repairs..."><datalist id="catlist">${cats.map(c => `<option value="${esc(c)}">`).join('')}</datalist></div>`; }
    if (type === 'place') { const cur = SHEET.place; return `<div class="fld"><label for="${id}">${label}</label><input class="in" id="${id}" data-place value="${esc(cur ? cur.place || '' : (it.title || ''))}" placeholder="Search a town, farm or park" autocomplete="off"><div id="placeres"></div><span class="small dim" id="placenote">${cur && cur.lat != null ? 'On the map ✓' : 'Type a name, then pick a result to pin it on the map.'}</span></div>`; }
    return `<div class="fld"><label for="${id}">${label}</label><input class="in" id="${id}" data-path="${path}" type="${type === 'number' ? 'text' : type}" ${type === 'number' ? 'inputmode="decimal"' : ''} value="${esc(v ?? '')}"></div>`;
  }).join('');
  const s = $('sheet'); s.hidden = false;
  s.innerHTML = `<div class="scrim" data-act="closesheet"><form class="sheet" id="itemForm" role="dialog" aria-label="${item ? 'Edit' : 'Add'} ${F.name}"><div class="hd"><button type="button" class="link" data-act="closesheet">Cancel</button><h2>${item ? 'Edit' : 'New'} ${F.name.toLowerCase()}</h2><button class="link" type="submit">Save</button></div>${fields}
  <button class="btn acc" type="submit">${item ? 'Save changes' : 'Add ' + F.name.toLowerCase()}</button>
  ${item ? `<button type="button" class="btn danger" data-act="del" data-id="${item.id}">Delete</button>` : ''}</form></div>`;
  const first = s.querySelector('input.in,textarea.in'); if (first && !item && innerWidth > 700) first.focus();
}
function saveForm() {
  const { kind, item } = SHEET; const form = $('itemForm'); const out = { data: {} };
  form.querySelectorAll('[data-path]').forEach(el => {
    const p = el.dataset.path; let v;
    if (el.dataset.chips != null) { const on = el.querySelector('.chip.on'); v = on ? on.dataset.v : ''; }
    else if (el.type === 'checkbox') v = el.checked;
    else v = el.value.trim();
    const type = (FORMS[kind].f.find(f => f[0] === p) || [])[2];
    if (type === 'number') v = v === '' ? '' : num(v);
    if (p.startsWith('data.')) out.data[p.slice(5)] = v; else out[p] = v;
  });
  const pl = form.querySelector('[data-place]');
  if (pl) {
    const txt = pl.value.trim(); const P = SHEET.place && SHEET.place.place === txt ? SHEET.place : { place: txt, lat: null, lng: null };
    if (kind === 'trip') out.data.start = P; else { out.title = txt; out.data.lat = P.lat; out.data.lng = P.lng; }
  }
  if (kind === 'phase') out.data.timeline = item ? (item.data.timeline || 1) : 1;
  if (kind === 'reno') out.done = out.data.status === 'Done';
  if (!out.title && kind !== 'trip') { toast('Give it a name first'); return; }
  if (kind === 'trip' && !out.title) { toast('Give the trip a name'); return; }
  if ((kind === 'entry') && !out.parent_id) { toast('Add an asset first'); return; }
  closeSheet();
  if (item) {
    const patch = { title: out.title ?? item.title, data: out.data }; if ('done' in out) patch.done = out.done;
    if ('parent_id' in out && out.parent_id !== item.parent_id) { patch.parent_id = out.parent_id; patch.position = kids(out.parent_id, kind).reduce((m, i) => Math.max(m, i.position), 0) + 1; }
    upd(item.id, patch); toast('Saved');
  } else {
    const row = add(kind, { parent_id: out.parent_id || null, title: out.title, data: out.data, done: !!out.done });
    toast(FORMS[kind].name + ' added');
    if (kind === 'trip') { S.view = { t: 'trip', id: row.id }; render(); }
  }
}
let geoT;
async function geocode(q) {
  const el = $('placeres'); if (!el) return; if (q.length < 3) { el.innerHTML = ''; return; }
  try {
    const r = await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=5&countrycodes=us&q=' + encodeURIComponent(q), { headers: { 'Accept-Language': 'en' } });
    const js = await r.json(); if (!$('placeres')) return;
    S._geo = js; el.innerHTML = js.length ? `<div class="results">${js.map((x, i) => `<button type="button" data-act="pickplace" data-i="${i}">${esc(x.display_name.split(', ').slice(0, 3).join(', '))}</button>`).join('')}</div>` : '<span class="small dim">No matches. You can still save it without a map pin.</span>';
  } catch (_) { el.innerHTML = '<span class="small dim">Map search is offline right now. You can still save it.</span>'; }
}
function openField(i) {
  const a = get(S.view.id); const fs = a.data.fields || []; const f = i >= 0 ? fs[i] : { k: '', v: '' };
  const s = $('sheet'); s.hidden = false;
  s.innerHTML = `<div class="scrim" data-act="closesheet"><form class="sheet" id="fieldForm" data-i="${i}"><div class="hd"><button type="button" class="link" data-act="closesheet">Cancel</button><h2>${i >= 0 ? 'Edit field' : 'New field'}</h2><button class="link" type="submit">Save</button></div>
  <div class="fld"><label for="fk">Label</label><input class="in" id="fk" value="${esc(f.k)}" placeholder="Tenant, Insurance, LLC..."></div>
  <div class="fld"><label for="fv">Value</label><input class="in" id="fv" value="${esc(f.v)}"></div>
  <button class="btn acc" type="submit">Save</button></form></div>`;
  setTimeout(() => (i >= 0 ? $('fv') : $('fk')).focus(), 50);
}

// ---------- events ----------
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act]'); if (!t) return; const d = t.dataset; const act = d.act;
  if (act === 'closesheet') { if (e.target === t || t.tagName === 'BUTTON') closeSheet(); return; }
  if (justSwiped) { e.preventDefault(); return; }
  const rw = t.closest('.rowwrap.open'); if (rw && t.classList.contains('row')) { closeSwipes(); return; }
  switch (act) {
    case 'tab': S.tab = d.v; S.view = null; lsSet('rr-tab', S.tab); closeSwipes(); render(); $('app').scrollTop = 0; break;
    case 'who': S.who = d.v; render(); break;
    case 'hidedone': S.hideDone = !S.hideDone; render(); break;
    case 'editmode': S.editMode = !S.editMode; render(); break;
    case 'collapse': { if (e.target.closest('.tgrip,.btn')) return; const c = lsGet('rr-collapsed') || []; const i = c.indexOf(d.id); if (i >= 0) c.splice(i, 1); else c.push(d.id); lsSet('rr-collapsed', c); render(); break; }
    case 'tseg': S.tseg = d.v; lsSet('rr-tseg', d.v); S.editMode = false; render(); break;
    case 'shopfor': S.shopFor = d.v; render(); break;
    case 'boughtnoexp': finishBought(false); break;
    case 'upwho': S.upWho = d.v; lsSet('rr-upwho', d.v); render(); break;
    case 'goshop': S.tab = 'tasks'; S.tseg = 'shop'; S.view = null; lsSet('rr-tab', 'tasks'); lsSet('rr-tseg', 'shop'); render(); $('app').scrollTop = 0; break;
    case 'pin': { closeSwipes(); const it = get(d.id); if (!it) break; if (it.data.pinned) { upd(it.id, { data: { pinned: 0 } }); toast('Unpinned'); }
      else { const n = byKind('task').filter(x => x.data.pinned && !x.done).length; if (n >= 3) { toast('You can pin 3 at a time. Unpin one first.'); break; } upd(it.id, { data: { pinned: Date.now(), snooze: '' } }); toast('Pinned to the top of Up next'); }
      if (SHEET && SHEET.detail === it.id) openDetail(get(it.id)); break; }
    case 'snooze': { closeSwipes(); const it = get(d.id); if (it) openChoice('Snooze', `Hide "${it.title}" from Up next until...`, [['Tomorrow', 'snoozeset', it.id, 1], ['Next week', 'snoozeset', it.id, 7]]); break; }
    case 'snoozeset': { const it = get(d.id); closeSheet(); if (!it) break; const prev = { snooze: it.data.snooze || '', pinned: it.data.pinned || 0 }; const until = addDays(+d.v); upd(it.id, { data: { snooze: until, pinned: 0 } }); toast(`Snoozed until ${shortD(until)}`, () => upd(it.id, { data: prev })); break; }
    case 'reassign': { closeSwipes(); const it = get(d.id); if (it) openChoice('Who is doing this?', it.title, WHO.map(w => [w, 'whoset', it.id, w, (it.data.who || 'Both') === w])); break; }
    case 'whoset': { const it = get(d.id); closeSheet(); if (!it) break; upd(it.id, { data: { who: d.v } }); toast(`Now on ${d.v === 'Both' ? 'both of you' : d.v}`); break; }
    case 'glancepick': openGlancePick(); break;
    case 'glancetoggle': { const k = glanceKeys(); const i = k.indexOf(d.v); if (i >= 0) k.splice(i, 1); else k.push(d.v); lsSet('rr-glance', k); render(); openGlancePick(); break; }
    case 'openall': lsSet('rr-collapsed', []); render(); break;
    case 'closeall': lsSet('rr-collapsed', phasesOf(1).map(p => p.id)); render(); break;
    case 'gocat': { lsSet('rr-collapsed', (lsGet('rr-collapsed') || []).filter(x => x !== d.id)); S.tab = 'tasks'; S.view = null; lsSet('rr-tab', 'tasks'); closeSwipes(); render(); const el = document.querySelector(`.phase[data-id="${d.id}"]`); if (el) el.scrollIntoView({ block: 'start' }); break; }
    case 'toggle': { e.stopPropagation(); const it = get(d.id); if (it.kind === 'shop') { if (it.done) { unBuy(it); if (SHEET && SHEET.detail === d.id) openDetail(get(d.id)); } else openBought(it); break; } const patch = { done: !it.done }; if (it.kind === 'reno') patch.data = { status: !it.done ? 'Done' : 'Next' }; upd(d.id, patch); if (SHEET && SHEET.detail === d.id) openDetail(get(d.id)); break; }
    case 'edit': { if (e.target.closest('.check,.grip,a,.btn.sm,.pill')) return; const it = get(d.id); if (it) { closeSwipes(); if (t.classList.contains('row') && FORMS[it.kind] && it.kind !== 'phase') openDetail(it); else openForm(it.kind, it); } break; }
    case 'editform': { const it = get(d.id); if (it) openForm(it.kind, it); break; }
    case 'del': { const it = get(d.id); if (!it) return; closeSheet(); closeSwipes(); const n = descendants(d.id).length; if (n && !confirmDelete(it, n)) return; del(d.id, (FORMS[it.kind] || {}).name); break; }
    case 'new': closeSheet(); openForm(d.kind, null, { parent: d.parent, tl: d.tl }); break;
    case 'asset': S.view = { t: 'asset', id: d.id }; S.cat = 'All'; S.seg = 'ledger'; render(); $('app').scrollTop = 0; break;
    case 'settings': S.view = { t: 'settings', id: '' }; render(); $('app').scrollTop = 0; break;
    case 'back': S.view = null; render(); break;
    case 'period': S.period = d.v; render(); break;
    case 'cat': S.cat = d.v; render(); break;
    case 'seg': S.seg = d.v; render(); break;
    case 'field': closeSwipes(); openField(+d.i); break;
    case 'delfield': { const a = get(S.view.id); const fs = [...(a.data.fields || [])]; const [gone] = fs.splice(+d.i, 1); closeSwipes(); upd(a.id, { data: { fields: fs } }); toast(`${gone.k} removed`, () => { const cur = [...(get(a.id).data.fields || [])]; cur.splice(+d.i, 0, gone); upd(a.id, { data: { fields: cur } }); }); break; }
    case 'payload': S.view = { t: 'settings', id: '' }; render(); setTimeout(() => $('s_truckPayload') && $('s_truckPayload').focus(), 50); break;
    case 'pickplace': { const x = S._geo[+d.i]; const name = x.display_name.split(', ').slice(0, 2).join(', '); SHEET.place = { place: name, lat: +x.lat, lng: +x.lon }; const inp = document.querySelector('[data-place]'); inp.value = name; $('placeres').innerHTML = ''; $('placenote').textContent = 'On the map ✓'; break; }
    case 'reseed': reseed(); break;
    case 'signout': if (sb) sb.auth.signOut(); break;
    case 'resetlayout': try { Object.keys(localStorage).filter(k => k.startsWith('rr-layout-')).forEach(k => localStorage.removeItem(k)); } catch (_) { } toast('Layout reset'); render(); break;
    case 'theme': lsSet('rr-theme', d.v); applyTheme(d.v); render(); break;
    case 'authmode': S.authMode = d.v; render(); break;
    case 'forgot': { const em = ($('lemail') || {}).value; if (!em || !em.includes('@')) return toast('Type your email first'); sb.auth.resetPasswordForEmail(em.trim(), { redirectTo: location.origin + location.pathname }).then(({ error }) => toast(error ? error.message : 'Check your email for a reset link')); break; }
  }
});
function confirmDelete(it, n) { return window.confirm(`Delete "${it.title}" and the ${n} item${n > 1 ? 's' : ''} inside it? You can undo right after.`); }
document.addEventListener('click', e => { const c = e.target.closest('[data-chips] .chip'); if (!c) return; c.parentElement.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === c)); });
document.addEventListener('submit', async e => {
  e.preventDefault();
  if (e.target.id === 'itemForm') return saveForm();
  if (e.target.id === 'boughtForm') return finishBought(true);
  if (e.target.id === 'fieldForm') {
    const i = +e.target.dataset.i; const k = $('fk').value.trim(), v = $('fv').value.trim(); if (!k) return toast('Give the field a label');
    const a = get(S.view.id); const fs = [...(a.data.fields || [])]; if (i >= 0) fs[i] = { k, v }; else fs.push({ k, v }); closeSheet(); upd(a.id, { data: { fields: fs } }); return;
  }
  if (e.target.id === 'loginForm') {
    const email = $('lemail').value.trim(), password = $('lpass').value;
    if (S.authMode === 'up') {
      const { data, error } = await sb.auth.signUp({ email, password, options: { emailRedirectTo: location.origin + location.pathname } });
      if (error) return toast(error.message);
      if (!data.session) { S.authMode = 'in'; render(); return toast('Check your email to confirm, then sign in here.'); }
      return afterLogin(data.session);
    }
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error) return toast(error.message); await afterLogin(data.session);
  }
  if (e.target.id === 'newPassForm') {
    const { error } = await sb.auth.updateUser({ password: $('npass').value });
    if (error) return toast(error.message);
    S.authMode = 'in'; toast('Password saved'); const { data } = await sb.auth.getSession(); if (data.session) await afterLogin(data.session); else render();
  }
  if (e.target.id === 'joinForm') {
    const { data, error } = await sb.rpc('rr_join', { code: $('jcode').value, display_name: $('jname').value });
    if (error) return toast(error.message); if (!data) return toast('That code didn\'t match. Check with Tyler.');
    S.member = true; await loadAll();
  }
});
document.addEventListener('input', e => {
  if (e.target.matches('[data-notes]')) { const id = e.target.dataset.notes, v = e.target.value; const lbl = $('dsaved'); if (lbl) lbl.textContent = 'Saving...'; clearTimeout(e.target._t); e.target._t = setTimeout(() => { upd(id, { data: { notes: v } }); const l2 = $('dsaved'); if (l2) l2.textContent = 'Saved.'; }, 600); return; }
  if (e.target.matches('[data-place]')) { if (SHEET) SHEET.place = null; const n = $('placenote'); if (n) n.textContent = 'Pick a result to pin it on the map.'; clearTimeout(geoT); const q = e.target.value.trim(); geoT = setTimeout(() => geocode(q), 600); }
  if (e.target.matches('[data-set]')) {
    const k = e.target.dataset.set; const v = e.target.type === 'number' ? (e.target.value === '' ? '' : +e.target.value) : e.target.value;
    const st = settings(); if (!st.id) return; Object.assign(st.data, { [k]: v });
    clearTimeout(e.target._t); e.target._t = setTimeout(() => DB.update(st.id, { data: st.data }), 500);
  }
});

// ---------- swipe rows ----------
let sw = null, justSwiped = false;
const actW = w => (w.querySelector('.acts') || {}).offsetWidth || 152;
function closeSwipes(except) { document.querySelectorAll('.rowwrap.open').forEach(w => { if (w !== except) { w.classList.remove('open'); w.querySelector('.row').style.transform = ''; } }); }
document.addEventListener('touchstart', e => {
  const row = e.target.closest('.rowwrap > .row'); if (!row || e.target.closest('.grip')) { if (!e.target.closest('.acts')) closeSwipes(); return; }
  const w = row.parentElement; closeSwipes(w);
  sw = { row, w, x: e.touches[0].clientX, y: e.touches[0].clientY, dx: 0, base: w.classList.contains('open') ? -actW(w) : 0, lock: null };
}, { passive: true });
document.addEventListener('touchmove', e => {
  if (!sw) return; const t = e.touches[0]; const dx = t.clientX - sw.x, dy = t.clientY - sw.y;
  if (sw.lock == null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) sw.lock = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
  if (sw.lock !== 'x') return;
  sw.dx = dx; sw.w.classList.add('swiping'); const x = Math.max(-actW(sw.w) - 18, Math.min(0, sw.base + dx)); sw.row.style.transition = 'none'; sw.row.style.transform = `translateX(${x}px)`;
}, { passive: true });
document.addEventListener('touchend', () => {
  if (!sw) return; const { row, w, dx, base, lock } = sw; sw = null; row.style.transition = ''; setTimeout(() => w.classList.remove('swiping'), 220);
  if (lock !== 'x') return;
  const open = base + dx < -60; w.classList.toggle('open', open); row.style.transform = open ? `translateX(-${actW(w)}px)` : '';
  justSwiped = true; setTimeout(() => justSwiped = false, 350);
});


// ---------- drag whole sections by the dots on their header (same feel as 75 Hard) ----------
document.addEventListener('pointerdown', e => {
  const g = e.target.closest('.tgrip'); if (!g || g.classList.contains('pgrip')) return;
  const tile = g.closest('.dtile'), box = tile && tile.parentElement; if (!tile || !box || !box.dataset.board) return;
  const tiles = [...box.children], i = tiles.indexOf(tile), R = tiles.map(t => t.getBoundingClientRect());
  e.preventDefault(); closeSwipes(); document.body.classList.add('dragging');
  const x0 = e.clientX, y0 = e.clientY, c = R.map(r => [r.left + r.width / 2, r.top + r.height / 2]);
  const app = $('app'), s0 = app.scrollTop;
  tile.classList.add('lift'); tiles.forEach((t, k) => { if (k !== i) t.style.transition = 'transform .22s ease'; });
  let j = i, lastY = y0, raf = 0;
  const place = () => {
    const ds = app.scrollTop - s0, dx = e.pointerType === 'mouse' ? 0 : 0, cx = c[i][0] + (lastX - x0), cy = c[i][1] + (lastY - y0) + ds;
    tile.style.transform = `translate(${lastX - x0}px,${lastY - y0 + ds}px)`;
    let best = Infinity; j = i; c.forEach((q, k) => { const dd = (q[0] - cx) ** 2 + (q[1] - cy) ** 2; if (dd < best) { best = dd; j = k; } });
    tiles.forEach((t, k) => { if (k === i) return; const to = (i < j && k > i && k <= j) ? k - 1 : (i > j && k < i && k >= j) ? k + 1 : k; t.style.transform = to === k ? '' : `translate(${R[to].left - R[k].left}px,${R[to].top - R[k].top}px)`; });
  };
  let lastX = x0;
  const edge = () => { const h = innerHeight; const v = lastY < 90 ? -12 : lastY > h - 130 ? 12 : 0; if (v) { app.scrollTop += v; place(); } raf = requestAnimationFrame(edge); };
  raf = requestAnimationFrame(edge);
  const mv = ev => { lastX = ev.clientX; lastY = ev.clientY; place(); };
  const up = () => {
    cancelAnimationFrame(raf);
    removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
    const ids = tiles.map(t => t.dataset.tile);
    if (j !== i) { const [m] = ids.splice(i, 1); ids.splice(j, 0, m); lsSet('rr-layout-' + box.dataset.board, ids); if (navigator.vibrate) navigator.vibrate(10); }
    tiles.forEach(t => { t.style.transform = ''; t.style.transition = ''; }); tile.classList.remove('lift'); document.body.classList.remove('dragging');
    render();
  };
  addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
});

// ---------- drag to reorder ----------
let sortables = [];
function wireSortables() {
  sortables.forEach(s => s.destroy()); sortables = [];
  if (!window.Sortable) return;
  document.querySelectorAll('[data-glance]').forEach(el => sortables.push(new Sortable(el, {
    animation: 160, draggable: '.gwrap', delay: 250, delayOnTouchOnly: true, ghostClass: 'ghost',
    onEnd: () => { lsSet('rr-glance', [...el.children].map(c => c.dataset.g).filter(Boolean)); setTimeout(render, 0); },
  })));
  document.querySelectorAll('[data-sort]').forEach(el => {
    const kind = el.dataset.sort; const isPhase = kind === 'phase'; const isTile = kind === 'asset' || kind === 'trip';
        sortables.push(new Sortable(el, {
      animation: 160, draggable: isPhase ? '.phase' : '.rowwrap', handle: isPhase ? '.pgrip' : (isTile ? undefined : '.grip'),
      delay: isTile ? 250 : 0, delayOnTouchOnly: true, ghostClass: 'ghost',
      group: kind === 'task' ? 'tasks' : (kind === 'asset' ? 'assets' : kind + Math.random()),
      onEnd: ev => {
        const to = ev.to; const ids = [...to.children].map(c => c.dataset.id).filter(Boolean);
        const parent = to.dataset.parent || null; const grp = to.dataset.group;
        ids.forEach((id, i) => {
          const it = get(id); if (!it) return; const p = {};
          if (it.position !== i + 1) p.position = i + 1;
          if (kind === 'task' && parent && it.parent_id !== parent) p.parent_id = parent;
          if (kind === 'asset' && grp && it.data.group !== grp) p.data = { group: grp };
          if (Object.keys(p).length) { if (p.data) p.data = Object.assign({}, it.data, p.data); Object.assign(it, p); DB.update(id, p); }
        });
        if (ev.from !== to) { const fids = [...ev.from.children].map(c => c.dataset.id).filter(Boolean); fids.forEach((id, i) => { const it = get(id); if (it && it.position !== i + 1) { it.position = i + 1; DB.update(id, { position: i + 1 }); } }); }
        setTimeout(render, 0);
      },
    }));
  });
}

// ---------- startup ----------
async function reseed() {
  if (ENV !== 'test') return;
  if (!window.confirm('Reset all test data back to the sample data?')) return;
  await DB.wipe(); S.items.clear(); const rows = seedRows(); rows.forEach(r => S.items.set(r.id, r)); await DB.insert(rows);
  S.view = null; S.tab = 'home'; render(); toast('Test data reset');
}
async function loadAll() {
  try {
    const rows = await DB.load(); S.items.clear(); rows.forEach(r => S.items.set(r.id, r));
    if (!rows.length && ENV === 'test') { const seed = seedRows(); seed.forEach(r => S.items.set(r.id, r)); await DB.insert(seed); }
    await ensureCats();
    await catsV2();
    for (const c of phasesOf(1)) if (c.data.key && / ready$/i.test(c.title)) { c.title = c.title.replace(/ ready$/i, ''); await DB.update(c.id, { title: c.title }); }
    for (const x of all()) { // Tampa house is now called Adelia
      const t = x.title.replace(/Tampa house/g, 'Adelia'); const n = x.data && typeof x.data.notes === 'string' ? x.data.notes.replace(/Tampa house/g, 'Adelia') : null;
      if (t !== x.title || (n != null && n !== x.data.notes)) { const p = { title: t }; if (x.kind === 'asset' && x.data.subtitle === 'Long-term rental') x.data.subtitle = 'Long-term rental, Tampa'; if (n != null) x.data.notes = n; p.data = x.data; x.title = t; await DB.update(x.id, p); }
    }
    await namesV3();
    if (ENV === 'test' && !byKind('shop').length && settings().id && !SET().shopSeeded) {
      const rows = shopSeed(type => (byKind('asset').find(a => a.data.type === type) || {}).id).map(([title, data], i) => ({ id: uid(), env: ENV, kind: 'shop', parent_id: null, position: i + 1, title, done: false, data }));
      rows.forEach(r => S.items.set(r.id, r)); await DB.insert(rows); const st = settings(); st.data.shopSeeded = true; await DB.update(st.id, { data: st.data });
    }
    if (!settings().id) { const r = { id: uid(), env: ENV, kind: 'meta', parent_id: null, position: 1, title: 'settings', done: false, data: { launchLabel: 'Flexible', sunHours: 4.5, mpg: 10, fuelPrice: 3.6 } }; S.items.set(r.id, r); DB.insert([r]); }
  } catch (err) { toast('Could not load: ' + (err.message || err)); }
  S.ready = true; render(); subscribe();
}
let chan = null;
function subscribe() {
  if (!sb || chan) return;
  chan = sb.channel('rr-' + ENV).on('postgres_changes', { event: '*', schema: 'public', table: 'rr_items', filter: 'env=eq.' + ENV }, p => {
    if (p.eventType === 'DELETE') S.items.delete(p.old.id); else S.items.set(p.new.id, p.new);
    clearTimeout(subscribe._t); subscribe._t = setTimeout(() => { if (!document.activeElement || !document.activeElement.matches('[data-set]')) render(); }, 250);
  }).subscribe();
}
async function afterLogin(session) {
  S.user = session.user;
  const { data } = await sb.rpc('rr_is_member'); S.member = !!data;
  if (S.member) await loadAll(); else { S.ready = true; render(); }
}
function fitTop() {
  const pr = document.createElement('div'); pr.style.cssText = 'position:fixed;top:0;left:0;padding-top:env(safe-area-inset-top)'; document.body.appendChild(pr);
  const envTop = pr.getBoundingClientRect().height; pr.remove();
  const standalone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  document.documentElement.style.setProperty('--top', (envTop > 0 ? envTop : (standalone && innerHeight >= screen.height - 2 ? 47 : 0)) + 'px');
}
const THEMES = [['cedar', 'Cedar cabin'], ['slate', 'Slate'], ['midnight', 'Midnight'], ['graphite', 'Graphite']];
function applyTheme(t) { t = THEMES.some(x => x[0] === t) ? t : 'midnight'; if (t === 'cedar') delete document.body.dataset.theme; else document.body.dataset.theme = t; const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = getComputedStyle(document.body).getPropertyValue('--wood').trim() || '#24130A'; }
if (lsGet('rr-theme-v') !== 2) { lsSet('rr-theme', 'midnight'); lsSet('rr-theme-v', 2); }
applyTheme(new URLSearchParams(location.search).get('theme') || lsGet('rr-theme') || 'midnight');
fitTop(); addEventListener('resize', fitTop);
$('tabs').innerHTML = [['home', 'Home'], ['tasks', 'Tasks'], ['money', 'Financials'], ['rig', 'Rig']].map(([k, l]) => `<button data-act="tab" data-tab="${k}" data-v="${k}">${ic(k === 'home' ? 'home' : k, 22)}${l}</button>`).join('');
$('fab').innerHTML = ic('plus', 26, 2.4); $('fab').onclick = openPicker;
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
(async () => {
  if (sb) {
    sb.auth.onAuthStateChange((ev, session) => { if (ev === 'PASSWORD_RECOVERY') { S.user = session && session.user; S.member = false; S.authMode = 'newpass'; S.ready = true; render(); return; } if (ev === 'SIGNED_OUT') { S.user = null; S.member = false; S.items.clear(); if (chan) { sb.removeChannel(chan); chan = null; } S.ready = true; render(); } });
    const { data } = await sb.auth.getSession();
    if (data.session) await afterLogin(data.session); else { S.ready = true; render(); }
  } else await loadAll();
})();
