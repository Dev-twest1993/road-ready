// Road Ready: our plan from the house in Seminole to the forever farm.
// One shared list of "items" (tasks, phases, assets, ledger entries, trip stops...) synced through Supabase.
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
  tab: lsGet('rr-tab') || 'home', view: null,
  tl: 1, who: 'All', hideDone: false, editMode: false,
  period: 'month', cat: 'All', seg: 'ledger', tripTab: 'itinerary',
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

// ---------- distance helpers ----------
function miles(a, b) {
  if (!a || !b || a.lat == null || b.lat == null) return 0;
  const R = 3958.8, t = x => x * Math.PI / 180, dLa = t(b.lat - a.lat), dLo = t(b.lng - a.lng);
  const h = Math.sin(dLa / 2) ** 2 + Math.cos(t(a.lat)) * Math.cos(t(b.lat)) * Math.sin(dLo / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h)) * 1.2; // ~20% added for real roads
}
function tripLegs(trip) {
  const st = trip.data.start || {}; let prev = st.lat != null ? st : null; const legs = [];
  for (const s of kids(trip.id, 'stop')) { const p = s.data; const mi = prev && p.lat != null ? miles(prev, p) : 0; legs.push({ stop: s, mi, days: mi ? Math.max(1, Math.ceil(mi / 300)) : 0 }); if (p.lat != null) prev = p; }
  return legs;
}

// ---------- seed data for testing ----------
function seedRows() {
  const R = [];
  const mk = (kind, title, data = {}, parent = null, done = false) => { const r = { id: uid(), env: ENV, kind, parent_id: parent, position: R.filter(x => x.parent_id === parent && x.kind === kind).length + 1, title, done, data }; R.push(r); return r.id; };
  const d = n => addDays(n);
  mk('meta', 'settings', { launchLabel: 'Late spring 2027', launchDate: '2027-05-15', roadStart: '2027-05-20', truckLeaseEnd: '2027-03-31', startupBudget: 15000, truckPayload: 3600, pinWeight: 2600, cargo: 800, fuelPrice: 3.6, mpg: 10, sunHours: 4.5 });

  const tasks = (phase, list) => list.forEach(([t, who, due, done, notes]) => mk('task', t, { who, due: due == null ? '' : (typeof due === 'number' ? d(due) : due), notes: notes || '' }, phase, !!done));
  let p = mk('phase', 'Florida groundwork', { timeline: 1 });
  tasks(p, [
    ['Read the City of Seminole short-term rental rules', 'Tyler', -20, 1],
    ['Talk to a CPA about losing homestead', 'Both', -12, 1],
    ['Open a business checking account for the Airbnb', 'Taylor', -6, 1],
    ['Enter value, mortgage and rent for all 3 homes', 'Tyler', -2, 0, 'Money tab: Tampa house, Jaywood, Home'],
    ['Call the City of Seminole about rental registration', 'Tyler', 8],
    ['Register for Pinellas tourist development tax', 'Taylor', 11],
    ['Register with Florida DOR for sales tax', 'Taylor', 14],
    ['Get DBPR vacation rental license', 'Taylor', 20],
    ['Short-term rental insurance quotes', 'Tyler', 24],
    ['Form LLCs for the rentals', 'Both', 37, 0, 'Talk to the lender first'],
  ]);
  p = mk('phase', 'Buy and hook up', { timeline: 1 });
  tasks(p, [
    ['Move the Sea Pro boat out of the side yard', 'Tyler', -9, 1],
    ['Get quotes for the 50-amp pedestal', 'Both', 16],
    ['Pick sewer plan: gravity tie-in or macerator', 'Tyler', 25, 0, 'Only use the macerator if the gravity tie-in won\'t work'],
    ['Pull permits and schedule inspections', 'Tyler', 40],
    ['Shop 5th wheels in the $8k to $20k range', 'Both', 30],
    ['Buy the truck before the lease ends', 'Tyler', '2027-02-15'],
    ['Buy the 5th wheel', 'Both', '2027-01-20'],
  ]);
  p = mk('phase', 'Renovate and launch Airbnb', { timeline: 1 });
  tasks(p, [
    ['Smart lock and noise monitor', 'Tyler', -15, 1],
    ['Hire a cleaner and pool service', 'Taylor', 45],
    ['Furnish and stock the house', 'Taylor', 60],
    ['Professional listing photos', 'Taylor', 70],
    ['Write the house manual and guidebook', 'Taylor', 72],
    ['Reseal the RV roof', 'Tyler', 55],
    ['Build two desks for work calls', 'Tyler', 80],
  ]);
  p = mk('phase', 'Shakedown and hit the road', { timeline: 1 });
  tasks(p, [
    ['Install Starlink and test the Progressive VPN', 'Tyler', 110],
    ['Two-night shakedown at a state park', 'Both', 125],
    ['Vet records and travel kit for Wrangler and Murphy', 'Taylor', 130],
    ['Mail forwarding and domicile paperwork', 'Taylor', 135],
    ['Hit the road!', 'Both', '2027-05-20'],
  ]);
  p = mk('phase', 'Loop 1: the three farms', { timeline: 2 });
  tasks(p, [
    ['Volunteer weekend at White Oak Pastures', 'Both', '2027-06-05'],
    ['Polyface tour and volunteer day', 'Both', '2027-07-10'],
    ['Visit Greg Judy at Green Pastures', 'Both', '2027-09-04'],
  ]);
  p = mk('phase', 'Scout NW Arkansas land', { timeline: 2 });
  tasks(p, [['Shortlist 3 counties', 'Both', '2027-10-01'], ['Talk to a rural land agent', 'Tyler', '2027-10-15'], ['Price out a well and septic', 'Tyler', '2027-10-20']]);
  p = mk('phase', 'Buy the forever farm', { timeline: 2 });
  tasks(p, [['Land loan pre-approval', 'Tyler', ''], ['Make an offer', 'Both', ''], ['Pour the RV pad and run utilities', 'Tyler', '']]);

  // money
  const F = o => Object.entries(o).map(([k, v]) => ({ k, v }));
  const ent = (a, list) => list.forEach(([t, type, amount, day, category, note]) => mk('entry', t, { type, amount, date: typeof day === 'number' ? d(day) : day, category, note: note || '' }, a));
  let a = mk('asset', 'Airbnb · Home, Seminole', { group: 'property', type: 'airbnb', subtitle: 'Short-term rental', fields: F({ 'Estimated value': '', 'Mortgage balance': '', 'Nightly rate': '$189', 'Cleaner': 'TBD', 'Pool service': 'TBD', 'LLC': 'Not formed yet' }) });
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
  a = mk('asset', 'Tampa house', { group: 'property', type: 'rental', subtitle: 'Long-term rental', fields: F({ 'Estimated value': '', 'Mortgage balance': '', 'Monthly payment': '', 'Monthly rent': '$2,100', 'Lease ends': 'Jul 2027', 'Tenant': 'Sample tenant' }) });
  ent(a, [['Rent', 'income', 2100, m0 + '01', 'Rent'], ['Rent', 'income', 2100, -32, 'Rent'], ['Mortgage', 'expense', 1600, m0 + '01', 'Mortgage'], ['Mortgage', 'expense', 1600, -32, 'Mortgage'], ['Water heater repair', 'expense', 180, -18, 'Repairs']]);
  a = mk('asset', 'Jaywood · Seminole', { group: 'property', type: 'rental', subtitle: 'Long-term rental', fields: F({ 'Estimated value': '', 'Mortgage balance': '', 'Monthly payment': '', 'Monthly rent': '$1,850', 'Lease ends': 'Mar 2027', 'Tenant': 'Sample tenant' }) });
  ent(a, [['Rent', 'income', 1850, m0 + '01', 'Rent'], ['Rent', 'income', 1850, -32, 'Rent'], ['Mortgage', 'expense', 1350, m0 + '01', 'Mortgage'], ['Mortgage', 'expense', 1350, -32, 'Mortgage'], ['Lawn care', 'expense', 60, -6, 'Upkeep']]);
  a = mk('asset', '5th wheel', { group: 'move', type: 'rv', subtitle: 'Price and renovation', fields: F({ 'Price paid': '', 'Target price': '$8k to $20k', 'Year and model': '', 'Pin weight': '2,600 lb' }) });
  ent(a, [['Roof sealant and supplies', 'expense', 410, -8, 'Renovation'], ['Plywood for the soft floor', 'expense', 180, -3, 'Renovation'], ['LED light swap', 'expense', 110, -25, 'Renovation']]);
  a = mk('asset', 'New truck', { group: 'move', type: 'truck', subtitle: 'Replaces the leased Dodge', fields: F({ 'Budget': '$40,000', 'Lease ends': 'Mar 2027', 'Payload': '3,600 lb', 'Towing capacity': '' }) });
  ent(a, [['5th wheel hitch (used)', 'expense', 650, -14, 'Hitch']]);
  a = mk('asset', 'Sea Pro boat', { group: 'other', type: 'boat', subtitle: 'Keep if we can', fields: F({ 'Estimated value': '$25k to $28k', 'Plan': 'Keep if possible, sell if needed' }) });
  ent(a, [['Detailing and wax', 'expense', 220, -21, 'Upkeep']]);

  // rig
  [['200 W solar panel', { qty: 4, watts: 200, cost: 520 }, 1], ['100 Ah LiFePO4 battery', { qty: 4, ah: 100, cost: 1080 }], ['3000 W inverter/charger', { qty: 1, cost: 900 }], ['MPPT charge controller', { qty: 1, cost: 280 }], ['Cables, fuses and breakers', { qty: 1, cost: 260 }]].forEach(([t, dd, dn]) => mk('solar', t, dd, null, !!dn));
  [['Two work laptops', 120, 9], ['Starlink', 50, 12], ['12V fridge (average)', 45, 24], ['Lights and fans', 40, 5], ['Phones and iPad', 20, 4], ['Water pump', 60, 0.5]].forEach(([t, watts, hours]) => mk('load', t, { watts, hours }));
  ['Size the system', 'Buy panels', 'Mount panels on the roof', 'Run wire through the fridge vent', 'Install batteries and inverter', 'Wire the charge controller', 'Test, label and fuse everything'].forEach((t, i) => mk('solarstep', t, {}, null, i < 2));
  [['Roof reseal', 'Done', 400, 410], ['LED lights', 'Done', 120, 110], ['Blackout shades', 'Done', 250, 230], ['Soft floor by the door', 'In progress', 300, 180], ['Two desks for work calls', 'Next', 350, 0], ['Dog crate nook for Wrangler and Murphy', 'Next', 200, 0], ['Bunk room into Mason\'s room', 'Next', 800, 0], ['Carpet out, vinyl plank in', 'Next', 900, 0], ['New mattress', 'Next', 600, 0], ['Paint the cabinets', 'Next', 220, 0], ['Water heater anode rod', 'Next', 30, 0]].forEach(([t, status, budget, spent]) => mk('reno', t, { status, budget, spent }, null, status === 'Done'));
  [['Trailer tires turn 6 years old', d(50), 'Replace before the first trip'], ['Repack wheel bearings', d(90), ''], ['Roof inspection', d(30), 'Every 90 days'], ['Torque the pin box bolts', d(100), '']].forEach(([t, due, notes]) => mk('maint', t, { due, notes }));

  // road
  const trip = mk('trip', 'Loop 1: The three farms', { dates: 'May to Nov 2027', start: { place: 'Home, Seminole FL', lat: 27.8395, lng: -82.7912 } });
  [['White Oak Pastures, GA', 31.5235, -84.8669, 14, 'Farm', true, 'Full hookup', 700, 'Clear', 'Volunteer weekend'],
  ['Smokies / Blue Ridge, NC', 35.4748, -83.3149, 7, 'Campground', false, 'Water + 30A', 350, 'Trees', '3 campground ideas'],
  ['Polyface Farm, VA', 38.1385, -79.2087, 21, 'Farm', false, 'Dry camping', 0, 'Clear', 'Ask about weekend volunteer days'],
  ['Green Pastures Farm, MO', 39.37, -92.40, 14, 'Farm', true, 'Electric only', 280, 'Clear', 'Greg Judy: bring work gloves'],
  ['Fayetteville, AR (family + land scouting)', 36.0822, -94.1719, 21, 'Boondock', false, 'None', 0, 'Unknown', 'Scout Washington and Madison counties']]
    .forEach(([t, lat, lng, nights, type, booked, hookups, cost, starlink, notes]) => mk('stop', t, { lat, lng, nights, type, booked, hookups, cost, starlink, notes, confirmation: booked ? 'RR-' + Math.floor(Math.random() * 9000 + 1000) : '' }, trip));
  [['Buffalo National River, AR', 36.0634, -92.9077, 'Free camping at Tyler Bend'], ['Mammoth Cave, KY', 37.1862, -86.1, 'Good halfway stop'], ['Harvest Host near Chattanooga', 35.0456, -85.3097, 'Winery overnight']]
    .forEach(([t, lat, lng, notes]) => mk('idea', t, { lat, lng, notes }, trip));
  [['Helped move the broiler shelters at sunrise. Ask how many birds per shelter they start with.', 'Polyface Farm, VA', -3], ['Watched the cattle move across the paddock. Greg uses polywire and step-in posts, nothing fancy.', 'Green Pastures Farm, MO', -10]]
    .forEach(([t, place, day]) => mk('journal', t, { place, date: d(day) }));
  [['20 acres near Gentry, AR', { acres: 20, price: 180000, notes: 'Creek, some woods, no well yet', link: '' }], ['35 acres in Madison County, AR', { acres: 35, price: 210000, notes: 'Open pasture, county road frontage', link: '' }]]
    .forEach(([t, dd]) => mk('land', t, dd));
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
  else if (S.view && S.view.t === 'trip') h = viewTrip();
  else if (S.view && S.view.t === 'settings') h = viewSettings();
  else h = ({ home: viewHome, tasks: viewTasks, money: viewMoney, rig: viewRig, road: viewRoad }[S.tab] || viewHome)();
  app.innerHTML = `<div class="wrap">${ENV === 'test' ? '<div class="banner"><b>TEST</b> Sample data. Change anything you like. Reset it in Settings.</div>' : ''}${h}</div>`;
  app.dataset.k = key; app.scrollTop = keep;
  const authed = !sb || (S.user && S.member);
  $('tabs').hidden = !authed; $('fab').hidden = !authed;
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === S.tab));
  wireSortables(); if (S.view && S.view.t === 'trip') drawMap();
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
function rowWrap(it, inner, { grip = false, cls = '' } = {}) {
  return `<div class="rowwrap" data-id="${it.id}"><div class="acts"><button class="e" data-act="edit" data-id="${it.id}">Edit</button><button class="d" data-act="del" data-id="${it.id}">Delete</button></div><div class="row ${cls}" data-act="edit" data-id="${it.id}">${grip ? `<span class="grip" aria-label="Drag to reorder">${ic('grip', 18, 2)}</span>` : ''}${inner}</div></div>`;
}
const checkBtn = it => `<button class="check ${it.done ? 'on' : ''}" data-act="toggle" data-id="${it.id}" aria-label="${it.done ? 'Mark not done' : 'Mark done'}">${it.done ? ic('check', 16, 3) : ''}</button>`;
const addRow = (label, act, attrs = '') => `<button class="addrow" data-act="${act}" ${attrs}>${ic('plus', 16, 2.2)}${esc(label)}</button>`;

function phasesOf(tl) { return byKind('phase').filter(p => (p.data.timeline || 1) == tl); }
function tlStats(tl) { const ph = phasesOf(tl); const ts = ph.flatMap(p => kids(p.id, 'task')); const done = ts.filter(t => t.done).length; return { ph, ts, done, pct: ts.length ? Math.round(done / ts.length * 100) : 0 }; }

function roadStrip(tl, startLabel, endLabel) {
  const { ph, pct } = tlStats(tl); const n = ph.length;
  const pts = ph.map((p, i) => { const ts = kids(p.id, 'task'); const on = ts.length && ts.every(t => t.done); const x = n > 1 ? (i / (n - 1)) * 100 : 50; return `<span class="ms ${on ? 'on' : ''}" style="left:${x}%"></span><span class="ml ${n > 1 && i === 0 ? 'first' : ''} ${n > 1 && i === n - 1 ? 'last' : ''}" style="left:${x}%;--mlw:${n > 1 ? Math.min(96, Math.floor(300 / n)) : 120}px">${esc(p.title)}</span>`; }).join('');
  return `<div class="road" aria-label="${pct}% of the way"><div class="ln"></div><div class="done" style="width:${pct}%"></div>${pts}<span class="rv" style="left:calc(36px + (100% - 72px) * ${pct / 100})">${RVSVG}</span></div>`;
}

function viewHome() {
  const tl = S.tl, st = tlStats(tl), s = SET();
  const title = tl === 1 ? 'Road to Launch' : 'Road to the Farm';
  const open = st.ph.flatMap(p => kids(p.id, 'task').filter(t => !t.done).map(t => ({ t, p })));
  open.sort((a, b) => (a.t.data.due || '9999') < (b.t.data.due || '9999') ? -1 : 1);
  const rem = byKind('reminder').filter(r => r.data.date && daysUntil(r.data.date) >= -7).sort((a, b) => a.data.date < b.data.date ? -1 : 1).slice(0, 3);
  const upNext = open.slice(0, 5).map(({ t, p }) => {
    const late = t.data.due && t.data.due < TODAY;
    return rowWrap(t, `${checkBtn(t)}<div class="main"><span class="ti">${esc(t.title)}</span><span class="sub">${esc(p.title)}${t.data.due ? ` · <span class="${late ? 'bad' : ''}">${late ? 'Overdue' : 'Due ' + fmtD(t.data.due)}</span>` : ''}</span></div><span class="who ${esc(t.data.who)}">${esc(t.data.who || 'Both')}</span>`);
  }).join('');
  const renos = byKind('reno');
  const air = byKind('asset').find(a => a.data.type === 'airbnb');
  const airNet = air ? sums(entries(air.id).filter(e => inPeriod(e, 'month'))).net : 0;
  const startup = startupSpent();
  return `
  <div class="top"><div class="t"><span class="eyebrow">Phase ${tl} · ${tl === 1 ? 'Prep in Florida' : 'On the road'}</span><h1>${title}</h1></div>
    <button class="btn icon" data-act="settings" aria-label="Settings">${ic('gear')}</button></div>
  <div class="seg" role="tablist"><button class="${tl === 1 ? 'on' : ''}" data-act="tl" data-v="1">Road to Launch</button><button class="${tl === 2 ? 'on' : ''}" data-act="tl" data-v="2">Road to the Farm</button></div>
  ${board('home', [
    ['progress', secH('Progress') + `<div class="card">
      <div style="display:flex;align-items:baseline;gap:10px"><span class="num" style="font-size:40px;font-family:var(--serif)">${st.pct}%</span><span class="muted">${st.done} of ${st.ts.length} tasks done</span></div>
      ${roadStrip(tl)}
      ${tl === 1 ? `<button class="link" data-act="settings" style="text-align:left">Target launch: <b style="color:var(--text)">${esc(s.launchLabel || 'Not set')}</b> <span class="dim">· flexible</span></button>` : `<button class="link" data-act="tab" data-v="road" style="text-align:left">Open the road plan</button>`}
    </div>`, true],
    ['upnext', secH('Up next', '<button class="link" data-act="tab" data-v="tasks">See all</button>') + `<div class="card flush list">${upNext || '<div class="empty">Nothing open. Nice work.</div>'}${rem.map(r => rowWrap(r, `<span class="bubble">${ic('bell', 16)}</span><div class="main"><span class="ti">${esc(r.title)}</span><span class="sub">Reminder · ${fmtD(r.data.date)}</span></div>`)).join('')}</div>`],
    ['glance', secH('At a glance') + `<div class="grid2">
        <button class="stat" data-act="settings"><span class="l">Truck lease ends</span><span class="v">${s.truckLeaseEnd ? fmtMY(s.truckLeaseEnd) : 'Set date'}</span><span class="l">${s.truckLeaseEnd ? daysUntil(s.truckLeaseEnd) + ' days' : ''}</span></button>
        <button class="stat" data-act="tab" data-v="money"><span class="l">Startup spent</span><span class="v">${kmoney(startup)}</span><span class="l">of ${kmoney(num(s.startupBudget))} budget</span></button>
        <button class="stat" data-act="tab" data-v="rig"><span class="l">Reno projects</span><span class="v">${renos.filter(r => r.done).length} / ${renos.length}</span><span class="l">done</span></button>
        <button class="stat" ${air ? `data-act="asset" data-id="${air.id}"` : ''}><span class="l">Airbnb this month</span><span class="v ${airNet >= 0 ? 'ok' : 'bad'}">${airNet >= 0 ? '+' : ''}${money(airNet)}</span><span class="l">profit</span></button>
      </div>`],
  ])}`;
}

function startupSpent() {
  let t = 0;
  for (const a of byKind('asset')) for (const e of entries(a.id)) if (e.data.type !== 'income' && ((a.data.group === 'move') || /setup/i.test(e.data.category || ''))) t += num(e.data.amount);
  return t;
}

function viewTasks() {
  const tl = S.tl, ph = phasesOf(tl), em = S.editMode;
  const show = t => (S.who === 'All' || (t.data.who || 'Both') === S.who) && !(S.hideDone && t.done);
  const cards = ph.map((p, i) => {
    const ts = kids(p.id, 'task'); const done = ts.filter(t => t.done).length;
    return `<div class="card flush phase" data-id="${p.id}">
      <div style="display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid var(--div)">
        <span class="bubble num1">${i + 1}</span>
        <button data-act="edit" data-id="${p.id}" style="flex:1;text-align:left;background:none;border:0;color:var(--text);font-family:var(--serif);font-size:18px;font-weight:700;padding:4px 0">${esc(p.title)}</button>
        <span class="muted small">${done} / ${ts.length}</span>
        ${em ? `<button class="btn sm danger" data-act="del" data-id="${p.id}">Delete</button>` : ''}<span class="tgrip pgrip" aria-label="Drag to move this phase">${ic('grip', 18, 2)}</span>
      </div>
      <div class="list tasklist" data-sort="task" data-parent="${p.id}">${ts.filter(show).map(t => rowWrap(t, `${checkBtn(t)}<div class="main"><span class="ti">${esc(t.title)}</span>${t.data.due || t.data.notes ? `<span class="sub">${[t.data.due ? ((t.data.due < TODAY && !t.done) ? '<span class="bad">Overdue · ' + fmtD(t.data.due) + '</span>' : 'Due ' + fmtD(t.data.due)) : '', esc(t.data.notes || '')].filter(Boolean).join(' · ')}</span>` : ''}</div><span class="who ${esc(t.data.who)}">${esc(t.data.who || 'Both')}</span>`, { grip: true, cls: t.done ? 'done' : '' })).join('')}</div>
      ${addRow('Add a task to ' + p.title, 'new', `data-kind="task" data-parent="${p.id}"`)}
    </div>`;
  }).join('');
  return `
  <div class="top"><div class="t"><span class="eyebrow">Drag the dots to move things. Swipe left to edit or delete.</span><h1>Tasks</h1></div>
    <button class="btn ${em ? 'acc' : ''}" data-act="editmode">${em ? 'Done' : 'Edit'}</button></div>
  <div class="seg"><button class="${tl === 1 ? 'on' : ''}" data-act="tl" data-v="1">Road to Launch</button><button class="${tl === 2 ? 'on' : ''}" data-act="tl" data-v="2">Road to the Farm</button></div>
  <div class="chips">${['All', 'Tyler', 'Taylor', 'Both'].map(w => `<button class="chip ${S.who === w ? 'on' : ''}" data-act="who" data-v="${w}">${w}</button>`).join('')}<button class="chip ${S.hideDone ? 'on' : ''}" data-act="hidedone">Hide done</button></div>
  ${em ? '<div class="banner" style="background:rgba(169,194,133,.14);border-color:rgba(169,194,133,.4);color:#D5E6BC">Edit mode: tap a phase name to rename it, delete phases, or drag a task onto another phase to move it.</div>' : ''}
  <div class="phases" data-sort="phase" style="display:flex;flex-direction:column;gap:14px">${cards || '<div class="card empty">No phases yet.</div>'}</div>
  <button class="btn" data-act="new" data-kind="phase" data-tl="${tl}">${ic('plus', 16, 2.2)}Add a phase</button>`;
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
  <div class="top"><div class="t"><span class="eyebrow">${MON[new Date().getMonth()]} ${new Date().getFullYear()}</span><h1>Money</h1></div>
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
  const head = `<div class="top" style="align-items:center"><button class="btn icon" data-act="back" aria-label="Back to Money">${ic('back')}</button><div class="t"><span class="eyebrow">${esc(a.data.subtitle || '')}</span><h1 style="font-size:24px">${esc(a.title)}</h1></div></div>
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
      <div class="card flush list">${list.map(e => rowWrap(e, `<div class="main"><span class="ti">${esc(e.title)}</span><span class="sub">${fmtD(e.data.date)} · ${e.data.type === 'income' ? 'Income' : esc(e.data.category || 'Other')}${e.data.note ? ' · ' + esc(e.data.note) : ''}</span></div><span class="amt ${e.data.type === 'income' ? 'ok' : ''}">${e.data.type === 'income' ? '+' : '−'}${money(num(e.data.amount))}</span>`)).join('') || '<div class="empty">No entries in this period.</div>'}${addRow('Add income or expense', 'new', `data-kind="entry" data-parent="${a.id}"`)}</div>`, true],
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
    ['parts', secH('Solar parts', '<span class="small dim">checked = bought</span>') + `<div class="card flush">${list(byKind('solar'), p => `${checkBtn(p)}<div class="main"><span class="ti">${esc(p.title)}</span><span class="sub">${num(p.data.qty) > 1 ? p.data.qty + ' × ' : ''}${p.data.watts ? p.data.watts + ' W' : ''}${p.data.ah ? p.data.ah + ' Ah' : ''}</span></div><span class="amt">${money(num(p.data.cost))}</span>`, 'solar')}${addRow('Add a part', 'new', 'data-kind="solar"')}</div>`],
    ['loads', secH('What we run each day') + `<div class="card flush">${list(byKind('load'), l => `<div class="main"><span class="ti">${esc(l.title)}</span><span class="sub">${l.data.watts} W × ${l.data.hours} h</span></div><span class="amt">${(num(l.data.watts) * num(l.data.hours) / 1000).toFixed(2)} kWh</span>`, 'load')}${addRow('Add a device', 'new', 'data-kind="load"')}</div>`],
    ['steps', secH('DIY install steps') + `<div class="card flush">${list(steps, x => `${checkBtn(x)}<div class="main"><span class="ti">${esc(x.title)}</span></div>`, 'solarstep')}${addRow('Add a step', 'new', 'data-kind="solarstep"')}</div>`],
    ['reno', secH('Renovation', `<span class="small dim">${renos.filter(r => r.done).length}/${renos.length} · ${kmoney(renoSpent)} of ${kmoney(renoBud)}</span>`) + `<div class="card flush">${list(renos, r => `${checkBtn(r)}<div class="main"><span class="ti">${esc(r.title)}</span><span class="sub">${esc(r.data.status || 'Next')}${num(r.data.spent) ? ' · ' + money(num(r.data.spent)) + ' spent' : ''}${num(r.data.budget) ? ' · budget ' + money(num(r.data.budget)) : ''}</span></div>${r.data.status === 'In progress' ? '<span class="pill no">In progress</span>' : ''}`, 'reno')}${addRow('Add a reno project', 'new', 'data-kind="reno"')}</div>`],
    ['maint', secH('Maintenance') + `<div class="card flush">${list(maint, m => { const dd = m.data.due ? daysUntil(m.data.due) : null; return `${checkBtn(m)}<div class="main"><span class="ti">${esc(m.title)}</span><span class="sub">${m.data.due ? (dd < 0 ? '<span class="bad">Overdue</span>' : 'Due ' + fmtD(m.data.due)) : ''}${m.data.notes ? ' · ' + esc(m.data.notes) : ''}</span></div>`; }, 'maint')}${addRow('Add maintenance', 'new', 'data-kind="maint"')}</div>`],
  ])}`;
}

function viewRoad() {
  const s = SET(); const st = tlStats(2); const trips = byKind('trip'); const trip = trips[0];
  const legs = trip ? tripLegs(trip) : []; const mi = legs.reduce((t, l) => t + l.mi, 0);
  const rs = s.roadStart ? daysUntil(s.roadStart) : null;
  const next = legs.find(l => !l.stop.done);
  const jour = byKind('journal').sort((a, b) => (b.data.date || '') < (a.data.date || '') ? -1 : 1);
  const land = byKind('land');
  const air = byKind('asset').find(a => a.data.type === 'airbnb'); const am = air ? sums(entries(air.id).filter(e => inPeriod(e, 'month'))) : { inc: 0, net: 0 };
  return `
  <div class="top"><div class="t"><span class="eyebrow">Phase 2 · On the road</span><h1>Road to the Farm</h1></div></div>
  ${board('road', [
    ['progress', secH('Progress') + `<div class="card">
      <div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap"><span class="num" style="font-size:26px;font-family:var(--serif)">${rs == null ? 'Set a road date' : rs > 0 ? rs + ' days to go' : 'Day ' + (1 - rs) + ' on the road'}</span><span class="muted">${legs.length} stops · about ${Math.round(mi).toLocaleString()} mi</span></div>
      ${roadStrip(2)}
      <span class="muted small">${st.done} of ${st.ts.length} farm-path tasks done. Edit these phases on the Tasks tab.</span></div>`, true],
    ['next', next ? secH('Next stop') + `<button class="card" data-act="trip" data-id="${trip.id}" style="text-align:left;color:var(--text);display:flex;flex-direction:column;gap:8px">
      <b style="font-family:var(--serif);font-size:20px">${esc(next.stop.title)}</b>
      <span class="muted small">${next.days ? next.days + ' travel day' + (next.days > 1 ? 's' : '') + ' · ' : ''}${next.stop.data.booked ? 'Booked' : 'Not booked yet'} · ${num(next.stop.data.nights)} nights</span>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><span class="pill ${next.stop.data.starlink === 'Clear' ? '' : 'no'}">Starlink: ${esc(next.stop.data.starlink || 'Unknown')}</span><span class="pill no">${esc(next.stop.data.hookups || 'Hookups unknown')}</span></div></button>` : ''],
    ['trips', secH('Trips') + `<div class="list" data-sort="trip" style="gap:10px">${trips.map(t => `<div class="rowwrap" data-id="${t.id}" style="border:0"><button class="tile" data-act="trip" data-id="${t.id}"><div class="tt"><span class="ic">${ic('map')}</span><span class="nm">${esc(t.title)}</span><span class="muted small">${kids(t.id, 'stop').length} stops</span></div><span class="muted small">${esc(t.data.dates || '')} · Open trip planner</span></button></div>`).join('')}</div>
      <button class="btn" data-act="new" data-kind="trip">${ic('plus', 16, 2.2)}New trip</button>`],
    ['journal', secH('Farm journal', `<span class="small dim">${jour.length} logged</span>`) + `<div class="card flush list">${jour.map(j => rowWrap(j, `<div class="main"><span class="sub">${esc(j.data.place || '')}${j.data.date ? ' · ' + fmtD(j.data.date) : ''}</span><span class="ti" style="font-size:14px">${esc(j.title)}</span></div>`)).join('') || '<div class="empty">No notes yet.</div>'}${addRow('Add a journal note', 'new', 'data-kind="journal"')}</div>`],
    ['land', secH('Land scouting') + `<div class="card flush"><div class="list" data-sort="land">${land.map(l => rowWrap(l, `<div class="main"><span class="ti">${esc(l.title)}</span><span class="sub">${[l.data.acres ? l.data.acres + ' acres' : '', num(l.data.price) ? money(num(l.data.price)) : '', num(l.data.acres) && num(l.data.price) ? money(num(l.data.price) / num(l.data.acres)) + '/acre' : '', esc(l.data.notes || '')].filter(Boolean).join(' · ')}</span></div>${l.data.link ? `<a href="${esc(l.data.link)}" target="_blank" rel="noopener" class="small">Listing</a>` : ''}`, { grip: true })).join('')}</div>${addRow('Pin a piece of land', 'new', 'data-kind="land"')}</div>`],
    ['home', secH('Back home') + `<button class="card" data-act="tab" data-v="money" style="text-align:left;color:var(--text)"><b>Airbnb this month</b><div class="muted small" style="margin-top:4px">Income ${money(am.inc)} · profit ${money(am.net)}</div></button>`],
  ])}`;
}

function viewTrip() {
  const t = get(S.view.id); if (!t) { S.view = null; return viewRoad(); }
  const legs = tripLegs(t); const mi = legs.reduce((x, l) => x + l.mi, 0); const days = legs.reduce((x, l) => x + l.days, 0);
  const s = SET(); const fuel = mi / (num(s.mpg) || 10) * (num(s.fuelPrice) || 3.6);
  const tab = S.tripTab; const ideas = kids(t.id, 'idea');
  let body = '';
  if (tab === 'itinerary') {
    body = `<div class="card flush"><div class="list" data-sort="stop" data-parent="${t.id}">${legs.map((l, i) => { const p = l.stop.data; return rowWrap(l.stop, `<span class="pin">${i + 1}</span><div class="main"><span class="ti">${esc(l.stop.title)}</span><span class="sub">${l.mi ? `≈${Math.round(l.mi)} mi · ${l.days} day${l.days > 1 ? 's' : ''} drive · ` : ''}${num(p.nights)} nights · ${p.booked ? '<span class="ok">Booked</span>' : '<span class="amber">Not booked</span>'}${p.hookups ? ' · ' + esc(p.hookups) : ''}${p.notes ? ' · ' + esc(p.notes) : ''}</span></div>`, { grip: true, cls: l.stop.done ? 'done' : '' }); }).join('')}</div>${addRow('Add a stop', 'new', `data-kind="stop" data-parent="${t.id}"`)}</div>
    <a class="btn" target="_blank" rel="noopener" href="${gmapsUrl(t)}">${ic('map', 16)}Open driving route in Google Maps</a>
    <p class="dim small" style="margin:0">Miles are straight-line distance plus 20% for roads. Check RV height and weight limits in your RV GPS before you drive.</p>`;
  } else if (tab === 'ideas') {
    body = `<div class="card flush list">${ideas.map(x => rowWrap(x, `<span class="pin idea">${ic('pin', 14, 2)}</span><div class="main"><span class="ti">${esc(x.title)}</span><span class="sub">${esc(x.data.notes || '')}</span></div><button class="btn sm" data-act="promote" data-id="${x.id}">Add to route</button>`)).join('') || '<div class="empty">Save places you might visit.</div>'}${addRow('Add an idea', 'new', `data-kind="idea" data-parent="${t.id}"`)}</div>`;
  } else if (tab === 'bookings') {
    body = `<div class="card flush list">${legs.map(({ stop }) => rowWrap(stop, `<div class="main"><span class="ti">${esc(stop.title)}</span><span class="sub">${num(stop.data.nights)} nights${stop.data.confirmation ? ' · Conf. ' + esc(stop.data.confirmation) : ''}${stop.data.type ? ' · ' + esc(stop.data.type) : ''}</span></div><button class="pill ${stop.data.booked ? '' : 'no'}" style="border:0;min-height:32px" data-act="book" data-id="${stop.id}">${stop.data.booked ? 'Booked' : 'Not booked'}</button>`)).join('')}</div>`;
  } else {
    const stay = legs.reduce((x, l) => x + num(l.stop.data.cost), 0);
    body = `<div class="grid3"><div class="stat"><span class="l">Stays</span><span class="v">${kmoney(stay)}</span></div><div class="stat"><span class="l">Fuel (est.)</span><span class="v">${kmoney(fuel)}</span></div><div class="stat"><span class="l">Total</span><span class="v amber">${kmoney(stay + fuel)}</span></div></div>
    <div class="card flush list">${legs.map(({ stop, mi }) => rowWrap(stop, `<div class="main"><span class="ti">${esc(stop.title)}</span><span class="sub">${num(stop.data.nights)} nights${mi ? ` · ≈${Math.round(mi)} mi · fuel ${money(mi / (num(s.mpg) || 10) * (num(s.fuelPrice) || 3.6))}` : ''}</span></div><span class="amt">${money(num(stop.data.cost))}</span>`)).join('')}</div>
    <button class="link" data-act="settings" style="text-align:left">Fuel uses ${s.mpg || 10} mpg towing and $${s.fuelPrice || 3.6}/gal. Change in Settings.</button>`;
  }
  return `
  <div class="top" style="align-items:center"><button class="btn icon" data-act="back" aria-label="Back to Road">${ic('back')}</button><div class="t"><span class="eyebrow">${esc(t.data.dates || '')} · ${legs.length} stops</span><h1 style="font-size:24px">${esc(t.title)}</h1></div><button class="btn sm" data-act="edit" data-id="${t.id}">Edit</button></div>
  ${board('trip', [
    ['map', secH('Map') + '<div id="map" role="img" aria-label="Map of the trip"></div>', true],
    ['totals', secH('Totals') + `<div class="grid3"><div class="stat"><span class="l">Distance</span><span class="v">${Math.round(mi).toLocaleString()} mi</span></div><div class="stat"><span class="l">Drive days</span><span class="v">${days}</span></div><div class="stat"><span class="l">Nights</span><span class="v">${legs.reduce((x, l) => x + num(l.stop.data.nights), 0)}</span></div></div>`],
    ['plan', secH('Plan') + `<div class="seg">${['itinerary', 'ideas', 'bookings', 'costs'].map(k => `<button class="${tab === k ? 'on' : ''}" data-act="triptab" data-v="${k}">${k[0].toUpperCase() + k.slice(1)}</button>`).join('')}</div>${body}`, true],
  ])}`;
}
function gmapsUrl(t) {
  const st = t.data.start; const stops = kids(t.id, 'stop').filter(s => s.data.lat != null);
  if (!stops.length) return 'https://www.google.com/maps';
  const ll = p => `${p.lat},${p.lng}`; const dest = stops[stops.length - 1].data; const way = stops.slice(0, -1).slice(0, 9).map(s => ll(s.data)).join('|');
  return `https://www.google.com/maps/dir/?api=1&travelmode=driving${st && st.lat != null ? '&origin=' + ll(st) : ''}&destination=${ll(dest)}${way ? '&waypoints=' + encodeURIComponent(way) : ''}`;
}
let MAP = null;
function drawMap() {
  const el = $('map'); if (!el || !window.L) return;
  if (MAP) { try { MAP.remove(); } catch (_) { } MAP = null; }
  const t = get(S.view.id); MAP = L.map(el, { zoomControl: false, attributionControl: true });
  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', { maxZoom: 18, attribution: '&copy; OpenStreetMap &copy; CARTO' }).addTo(MAP);
  const pts = []; const st = t.data.start;
  if (st && st.lat != null) { pts.push([st.lat, st.lng]); L.marker([st.lat, st.lng], { icon: L.divIcon({ className: '', html: `<div class="pin" style="background:#F7EDE1">${ic('home', 14, 2.2)}</div>`, iconSize: [28, 28], iconAnchor: [14, 14] }) }).addTo(MAP).bindPopup(esc(st.place || 'Start')); }
  kids(t.id, 'stop').forEach((s, i) => { if (s.data.lat == null) return; pts.push([s.data.lat, s.data.lng]); L.marker([s.data.lat, s.data.lng], { icon: L.divIcon({ className: '', html: `<div class="pin">${i + 1}</div>`, iconSize: [28, 28], iconAnchor: [14, 14] }) }).addTo(MAP).bindPopup(esc(s.title)); });
  if (S.tripTab === 'ideas') kids(t.id, 'idea').forEach(s => { if (s.data.lat == null) return; L.marker([s.data.lat, s.data.lng], { icon: L.divIcon({ className: '', html: `<div class="pin idea">★</div>`, iconSize: [28, 28], iconAnchor: [14, 14] }) }).addTo(MAP).bindPopup(esc(s.title)); });
  if (pts.length > 1) L.polyline(pts, { color: getComputedStyle(document.body).getPropertyValue('--acc').trim() || '#A9C285', weight: 4, opacity: .9, dashArray: '8 8' }).addTo(MAP);
  if (pts.length) MAP.fitBounds(pts, { padding: [30, 30], maxZoom: 9 }); else MAP.setView([33, -88], 4);
}

function viewSettings() {
  const s = SET();
  const f = (k, label, type = 'text') => `<div class="fld"><label for="s_${k}">${label}</label><input class="in" id="s_${k}" data-set="${k}" type="${type}" value="${esc(s[k] ?? '')}"></div>`;
  return `
  <div class="top" style="align-items:center"><button class="btn icon" data-act="back" aria-label="Back">${ic('back')}</button><div class="t"><span class="eyebrow">${ENV === 'test' ? 'Test environment' : 'Live'}</span><h1 style="font-size:24px">Settings</h1></div></div>
  <div class="card" style="display:flex;flex-direction:column;gap:12px">
    <b>Dates</b>
    ${f('launchLabel', 'Target launch (what Home shows)')}
    <div class="row2">${f('launchDate', 'Launch date', 'date')}${f('roadStart', 'First day on the road', 'date')}</div>
    ${f('truckLeaseEnd', 'Truck lease ends', 'date')}
    <b style="margin-top:6px">Money</b>
    ${f('startupBudget', 'Startup budget ($)', 'number')}
    <b style="margin-top:6px">Rig and road</b>
    <div class="row2">${f('truckPayload', 'Truck payload (lb)', 'number')}${f('pinWeight', 'Pin weight (lb)', 'number')}</div>
    <div class="row2">${f('cargo', 'Family, dogs, gear (lb)', 'number')}${f('sunHours', 'Sun hours per day', 'number')}</div>
    <div class="row2">${f('mpg', 'MPG while towing', 'number')}${f('fuelPrice', 'Fuel $/gal', 'number')}</div>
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

// ---------- forms ----------
const WHO = ['Tyler', 'Taylor', 'Both'];
function phaseOpts() { return byKind('phase').sort((a, b) => (a.data.timeline || 1) - (b.data.timeline || 1) || a.position - b.position).map(p => [p.id, (p.data.timeline == 2 ? 'Farm · ' : '') + p.title]); }
const FORMS = {
  task: { name: 'Task', f: [['title', 'What needs doing?', 'text'], ['parent_id', 'Phase', 'select', phaseOpts], ['data.who', 'Who', 'chips', WHO], ['data.due', 'Due', 'date'], ['data.notes', 'Notes (optional)', 'textarea']] },
  phase: { name: 'Phase', f: [['title', 'Phase name', 'text'], ['data.timeline', 'Timeline', 'select', () => [['1', 'Road to Launch'], ['2', 'Road to the Farm']]]] },
  entry: { name: 'Income or expense', f: [['data.type', 'Type', 'chips', [['expense', 'Expense'], ['income', 'Income']]], ['title', 'Description', 'text'], ['data.amount', 'Amount ($)', 'number'], ['parent_id', 'Which asset', 'select', () => byKind('asset').map(a => [a.id, a.title])], ['data.category', 'Category', 'cat'], ['data.date', 'Date', 'date'], ['data.note', 'Note (optional)', 'text']] },
  asset: { name: 'Asset', f: [['title', 'Name', 'text'], ['data.subtitle', 'Short description', 'text'], ['data.group', 'Section', 'select', () => [['property', 'Properties'], ['move', 'The move'], ['other', 'Other assets']]], ['data.type', 'Kind', 'select', () => [['airbnb', 'Airbnb'], ['rental', 'Long-term rental'], ['rv', '5th wheel'], ['truck', 'Truck'], ['boat', 'Boat'], ['other', 'Other']]]] },
  reno: { name: 'Reno project', f: [['title', 'Project', 'text'], ['data.status', 'Status', 'chips', ['Next', 'In progress', 'Done']], ['data.budget', 'Budget ($)', 'number'], ['data.spent', 'Spent so far ($)', 'number'], ['data.notes', 'Notes', 'textarea']] },
  stop: { name: 'Trip stop', f: [['place', 'Place', 'place'], ['parent_id', 'Trip', 'select', () => byKind('trip').map(t => [t.id, t.title])], ['data.nights', 'Nights', 'number'], ['data.type', 'Kind of stay', 'select', () => ['Farm', 'Campground', 'Boondock', 'Harvest Host', 'Family', 'State park'].map(x => [x, x])], ['data.hookups', 'Hookups', 'select', () => ['Full hookup', 'Water + 50A', 'Water + 30A', 'Electric only', 'Dry camping', 'None'].map(x => [x, x])], ['data.starlink', 'Starlink sky view', 'chips', ['Clear', 'Trees', 'Unknown']], ['data.booked', 'Booked', 'toggle'], ['data.confirmation', 'Confirmation #', 'text'], ['data.cost', 'Cost of stay ($)', 'number'], ['data.notes', 'Notes', 'textarea']] },
  idea: { name: 'Place idea', f: [['place', 'Place', 'place'], ['parent_id', 'Trip', 'select', () => byKind('trip').map(t => [t.id, t.title])], ['data.notes', 'Why go?', 'textarea']] },
  trip: { name: 'Trip', f: [['title', 'Trip name', 'text'], ['data.dates', 'When', 'text'], ['start', 'Starting from', 'place']] },
  journal: { name: 'Journal note', f: [['title', 'What happened? What did you learn?', 'textarea'], ['data.place', 'Farm or place', 'text'], ['data.date', 'Date', 'date']] },
  land: { name: 'Land', f: [['title', 'Name', 'text'], ['data.acres', 'Acres', 'number'], ['data.price', 'Price ($)', 'number'], ['data.notes', 'Notes', 'textarea'], ['data.link', 'Listing link', 'text']] },
  reminder: { name: 'Reminder', f: [['title', 'Remind us to...', 'text'], ['data.date', 'Date', 'date'], ['data.who', 'Who', 'chips', WHO]] },
  solar: { name: 'Solar part', f: [['title', 'Part', 'text'], ['data.qty', 'How many', 'number'], ['data.watts', 'Watts each (panels)', 'number'], ['data.ah', 'Amp-hours each (batteries)', 'number'], ['data.cost', 'Total cost ($)', 'number'], ['done', 'Bought', 'toggle']] },
  load: { name: 'Device', f: [['title', 'Device', 'text'], ['data.watts', 'Watts', 'number'], ['data.hours', 'Hours per day', 'number']] },
  solarstep: { name: 'Install step', f: [['title', 'Step', 'text'], ['done', 'Done', 'toggle']] },
  maint: { name: 'Maintenance', f: [['title', 'What', 'text'], ['data.due', 'Due', 'date'], ['data.notes', 'Notes', 'text']] },
};
const ADDABLE = [['task', 'Task', 'tasks'], ['entry', 'Expense', 'dollar'], ['reno', 'Reno project', 'wrench'], ['stop', 'Trip stop', 'pin'], ['journal', 'Journal note', 'book'], ['reminder', 'Reminder', 'bell'], ['phase', 'Phase', 'flag'], ['asset', 'Asset', 'layers'], ['land', 'Land', 'map'], ['solar', 'Solar part', 'sun'], ['load', 'Device', 'bolt'], ['maint', 'Maintenance', 'rig']];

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
  const it = item || { kind, title: '', data: {}, done: false, parent_id: ctx.parent || null };
  if (!item) { // sensible defaults
    if (kind === 'task') { it.data.who = 'Both'; it.parent_id = ctx.parent || (phasesOf(S.tl)[0] || byKind('phase')[0] || {}).id; }
    if (kind === 'phase') it.data.timeline = String(ctx.tl || S.tl);
    if (kind === 'entry') { it.data.type = 'expense'; it.data.date = TODAY; it.parent_id = ctx.parent || (S.view && S.view.t === 'asset' ? S.view.id : (byKind('asset')[0] || {}).id); }
    if (kind === 'reno') it.data.status = 'Next';
    if (kind === 'stop' || kind === 'idea') { it.parent_id = ctx.parent || (S.view && S.view.t === 'trip' ? S.view.id : (byKind('trip')[0] || {}).id); if (kind === 'stop') { it.data.nights = 7; it.data.starlink = 'Unknown'; it.data.type = 'Campground'; it.data.hookups = 'Full hookup'; } }
    if (kind === 'journal') it.data.date = TODAY;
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
  if (kind === 'phase') out.data.timeline = +out.data.timeline || 1;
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
    case 'tl': S.tl = +d.v; render(); break;
    case 'who': S.who = d.v; render(); break;
    case 'hidedone': S.hideDone = !S.hideDone; render(); break;
    case 'editmode': S.editMode = !S.editMode; render(); break;
    case 'toggle': { e.stopPropagation(); const it = get(d.id); const patch = { done: !it.done }; if (it.kind === 'reno') patch.data = { status: !it.done ? 'Done' : 'Next' }; upd(d.id, patch); break; }
    case 'edit': { if (e.target.closest('.check,.grip,a,.btn.sm,.pill')) return; const it = get(d.id); if (it) { closeSwipes(); openForm(it.kind, it); } break; }
    case 'del': { const it = get(d.id); if (!it) return; closeSheet(); closeSwipes(); const n = descendants(d.id).length; if (n && !confirmDelete(it, n)) return; del(d.id, (FORMS[it.kind] || {}).name); break; }
    case 'new': closeSheet(); openForm(d.kind, null, { parent: d.parent, tl: d.tl }); break;
    case 'asset': S.view = { t: 'asset', id: d.id }; S.cat = 'All'; S.seg = 'ledger'; render(); $('app').scrollTop = 0; break;
    case 'trip': S.view = { t: 'trip', id: d.id }; S.tripTab = 'itinerary'; render(); $('app').scrollTop = 0; break;
    case 'settings': S.view = { t: 'settings', id: '' }; render(); $('app').scrollTop = 0; break;
    case 'back': S.view = null; render(); break;
    case 'period': S.period = d.v; render(); break;
    case 'cat': S.cat = d.v; render(); break;
    case 'seg': S.seg = d.v; render(); break;
    case 'triptab': S.tripTab = d.v; render(); break;
    case 'field': closeSwipes(); openField(+d.i); break;
    case 'delfield': { const a = get(S.view.id); const fs = [...(a.data.fields || [])]; const [gone] = fs.splice(+d.i, 1); closeSwipes(); upd(a.id, { data: { fields: fs } }); toast(`${gone.k} removed`, () => { const cur = [...(get(a.id).data.fields || [])]; cur.splice(+d.i, 0, gone); upd(a.id, { data: { fields: cur } }); }); break; }
    case 'payload': S.view = { t: 'settings', id: '' }; render(); setTimeout(() => $('s_truckPayload') && $('s_truckPayload').focus(), 50); break;
    case 'promote': { e.stopPropagation(); const it = get(d.id); const pos = kids(it.parent_id, 'stop').reduce((m, i) => Math.max(m, i.position), 0) + 1; upd(d.id, { kind: 'stop', position: pos, data: { nights: 3, booked: false, starlink: 'Unknown' } }); toast('Added to the route'); break; }
    case 'book': { e.stopPropagation(); const it = get(d.id); upd(d.id, { data: { booked: !it.data.booked } }); break; }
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
  if (e.target.matches('[data-place]')) { if (SHEET) SHEET.place = null; const n = $('placenote'); if (n) n.textContent = 'Pick a result to pin it on the map.'; clearTimeout(geoT); const q = e.target.value.trim(); geoT = setTimeout(() => geocode(q), 600); }
  if (e.target.matches('[data-set]')) {
    const k = e.target.dataset.set; const v = e.target.type === 'number' ? (e.target.value === '' ? '' : +e.target.value) : e.target.value;
    const st = settings(); if (!st.id) return; Object.assign(st.data, { [k]: v });
    clearTimeout(e.target._t); e.target._t = setTimeout(() => DB.update(st.id, { data: st.data }), 500);
  }
});

// ---------- swipe rows ----------
let sw = null, justSwiped = false;
function closeSwipes(except) { document.querySelectorAll('.rowwrap.open').forEach(w => { if (w !== except) { w.classList.remove('open'); w.querySelector('.row').style.transform = ''; } }); }
document.addEventListener('touchstart', e => {
  const row = e.target.closest('.rowwrap > .row'); if (!row || e.target.closest('.grip')) { if (!e.target.closest('.acts')) closeSwipes(); return; }
  const w = row.parentElement; closeSwipes(w);
  sw = { row, w, x: e.touches[0].clientX, y: e.touches[0].clientY, dx: 0, base: w.classList.contains('open') ? -152 : 0, lock: null };
}, { passive: true });
document.addEventListener('touchmove', e => {
  if (!sw) return; const t = e.touches[0]; const dx = t.clientX - sw.x, dy = t.clientY - sw.y;
  if (sw.lock == null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) sw.lock = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
  if (sw.lock !== 'x') return;
  sw.dx = dx; sw.w.classList.add('swiping'); const x = Math.max(-170, Math.min(0, sw.base + dx)); sw.row.style.transition = 'none'; sw.row.style.transform = `translateX(${x}px)`;
}, { passive: true });
document.addEventListener('touchend', () => {
  if (!sw) return; const { row, w, dx, base, lock } = sw; sw = null; row.style.transition = ''; setTimeout(() => w.classList.remove('swiping'), 220);
  if (lock !== 'x') return;
  const open = base + dx < -60; w.classList.toggle('open', open); row.style.transform = open ? 'translateX(-152px)' : '';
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
    if (!settings().id) { const r = { id: uid(), env: ENV, kind: 'meta', parent_id: null, position: 1, title: 'settings', done: false, data: { launchLabel: 'Flexible', startupBudget: 15000, sunHours: 4.5, mpg: 10, fuelPrice: 3.6 } }; S.items.set(r.id, r); DB.insert([r]); }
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
function applyTheme(t) { t = THEMES.some(x => x[0] === t) ? t : 'cedar'; if (t === 'cedar') delete document.body.dataset.theme; else document.body.dataset.theme = t; const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = getComputedStyle(document.body).getPropertyValue('--wood').trim() || '#24130A'; }
applyTheme(new URLSearchParams(location.search).get('theme') || lsGet('rr-theme') || 'cedar');
fitTop(); addEventListener('resize', fitTop);
$('tabs').innerHTML = [['home', 'Home'], ['tasks', 'Tasks'], ['money', 'Money'], ['rig', 'Rig'], ['road', 'Road']].map(([k, l]) => `<button data-act="tab" data-tab="${k}" data-v="${k}">${ic(k === 'home' ? 'home' : k, 22)}${l}</button>`).join('');
$('fab').innerHTML = ic('plus', 26, 2.4); $('fab').onclick = openPicker;
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
(async () => {
  if (sb) {
    sb.auth.onAuthStateChange((ev, session) => { if (ev === 'PASSWORD_RECOVERY') { S.user = session && session.user; S.member = false; S.authMode = 'newpass'; S.ready = true; render(); return; } if (ev === 'SIGNED_OUT') { S.user = null; S.member = false; S.items.clear(); if (chan) { sb.removeChannel(chan); chan = null; } S.ready = true; render(); } });
    const { data } = await sb.auth.getSession();
    if (data.session) await afterLogin(data.session); else { S.ready = true; render(); }
  } else await loadAll();
})();
