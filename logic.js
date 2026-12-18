// Pure money and counting rules. No DOM, no network: tested by `node --test tests/`.

export const loginEmail = u => `${String(u).trim().toLowerCase()}@ltimov.eu`;

const r2 = n => Math.round(n * 100) / 100;

// Is this coupon usable for this service on this date? `uses` = sales already carrying it.
export function couponCheck(c, { serviceId, date, uses }) {
  if (!c || !c.active) return { ok: false, why: 'Купонът не е активен.' };
  if (c.valid_from && date < c.valid_from) return { ok: false, why: `Купонът е валиден от ${c.valid_from.split('-').reverse().join('.')}.` };
  if (c.valid_to && date > c.valid_to) return { ok: false, why: 'Купонът е изтекъл.' };
  if (c.max_uses != null && uses >= c.max_uses) return { ok: false, why: 'Купонът вече е използван максималния брой пъти.' };
  if (c.service_ids?.length && !c.service_ids.includes(serviceId)) return { ok: false, why: 'Купонът не важи за тази услуга.' };
  return { ok: true };
}

export function discountOf(listPrice, c) {
  if (!c) return 0;
  const v = c.type === 'percent' ? listPrice * c.value / 100 : c.value;
  return r2(Math.min(listPrice, Math.max(0, v)));
}

export const saleUsage = (sale, workouts, appts) =>
  workouts.filter(w => w.sale_id === sale.id).length +
  appts.filter(a => a.sale_id === sale.id && a.status === 'done').length;

export function saleState(sale, used, today) {
  const left = sale.sessions == null ? null : sale.sessions - used;
  const expired = sale.end != null && sale.end < today;
  return { left, expired, active: !expired && (left == null || left > 0) };
}

// Which sale does a visit on `date` count against? Oldest active first, so an early
// renewal doesn't burn the sessions left on the old pack. Training falls back to the
// newest pack ("over the package"); other kinds return null so the caller sells a new one.
export function pickSale(sales, usageById, { kind, serviceId, date }) {
  const cand = sales.filter(s => s.kind === kind && s.start <= date && (!serviceId || s.service_id === serviceId))
    .sort((a, b) => a.start.localeCompare(b.start));
  const act = cand.find(s => saleState(s, usageById[s.id] || 0, date).active);
  if (act) return { sale: act, over: false };
  if (kind === 'training' && cand.length) return { sale: cand[cand.length - 1], over: true };
  return null;
}

export const debtOf = (sale, payments) =>
  Math.max(0, r2(sale.price - payments.filter(p => p.sale_id === sale.id).reduce((a, p) => a + Number(p.amount), 0)));

// Excel-friendly CSV for Bulgarian locale: BOM, `;`, CRLF, decimal comma.
// Text starting with = + - @ gets a leading ' so Excel shows it instead of running it.
export function toCSV(rows, cols) {
  const cell = v => {
    let s = v == null ? '' : typeof v === 'number' ? String(v).replace('.', ',') : String(v);
    if (typeof v === 'string' && /^[=+\-@]/.test(s)) s = "'" + s;
    return /[;"\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return '﻿' + [cols.map(c => cell(c[1])).join(';'), ...rows.map(r => cols.map(c => cell(r[c[0]])).join(';'))].join('\r\n');
}

// Move one item of `arr` (in place) from index `from` to `to`.
export function move(arr, from, to) {
  const [x] = arr.splice(from, 1);
  arr.splice(Math.max(0, Math.min(to, arr.length)), 0, x);
  return arr;
}

const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isFinite(n) ? n : 0; };

// What a finished workout keeps: sets with reps/time > 0, exercises with at least one such set.
export const finishEx = ex => ex
  .map(e => ({ n: e.n, g: e.g, target: e.target, sets: e.sets.filter(s => num(s.r) > 0).map(s => ({ kg: num(s.kg), r: num(s.r) })) }))
  .filter(e => e.sets.length);

const fold = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');

// Catalogue search: every word of `q` in the Bulgarian, English or other (`aka`) name; `g` exact group;
// `f` = {key: [values]}: OR inside a key, AND across keys; an entry without the key fails it.
export function exFilter(list, { q = '', g = '', f = {} } = {}) {
  const words = fold(q).split(/\s+/).filter(Boolean);
  const fs = Object.entries(f).filter(([, v]) => v?.length);
  return list.filter(e => {
    if (g && e.g !== g) return false;
    if (words.length) { const t = fold(e.n + ' ' + (e.en || '') + ' ' + (e.aka || '')); if (!words.every(w => t.includes(w))) return false; }
    return fs.every(([k, vs]) => { const v = e[k]; return v != null && (Array.isArray(v) ? v.some(x => vs.includes(x)) : vs.includes(v)); });
  });
}

// Workout/program/routine lists are blocks {rest, ex:[...]}; 2+ exercises in a block make a superset.
export const flat = bl => bl.flatMap(b => b.ex);
// Join block i+1 into block i (keeps block i's rest).
export function link(bl, i) { bl[i].ex.push(...bl[i + 1].ex); bl.splice(i + 1, 1); return bl; }
// Take exercise k out of block i into its own block: the first goes before the block, any other after it.
export function unlink(bl, i, k) {
  const [e] = bl[i].ex.splice(k, 1);
  bl.splice(k ? i + 1 : i, 0, { rest: bl[i].rest, ex: [e] });
  return bl;
}
// Superset letters per block ('' for a single exercise).
export const ssTags = bl => { let n = 0; return bl.map(b => b.ex.length > 1 ? String.fromCharCode(65 + n++) : ''); };
// Rest starts when round j is complete: every exercise that has a set j has it done.
export const restDue = (b, j) => b.ex.some(e => e.sets[j]) && b.ex.every(e => !e.sets[j] || e.sets[j].d);
export const finishBl = bl => bl.map(b => ({ rest: b.rest, ...(b.iv && { iv: b.iv }), ex: finishEx(b.ex) })).filter(b => b.ex.length);

// Intervals: a block with iv = {work, rest, rounds, rr} (seconds; rr = rest between rounds) runs on a clock.
// The phases: 10 s to get ready, then per round each station's work with `rest` between stations,
// and rr (or rest when rr is 0) between rounds. r = round, s = station (for rests: the station just done).
export function ivPlan(iv, n) {
  const P = [{ k: 'prep', d: 10, r: 0, s: 0 }];
  for (let r = 0; r < iv.rounds; r++) for (let s = 0; s < n; s++) {
    P.push({ k: 'work', d: iv.work, r, s });
    const gap = s < n - 1 ? iv.rest : r < iv.rounds - 1 ? (iv.rr || iv.rest) : 0;
    if (gap > 0) P.push({ k: s < n - 1 ? 'rest' : 'rr', d: gap, r, s });
  }
  return P;
}
// The phase at `sec` seconds into the plan: its index, seconds left (rounded up) and the plan's total.
export function ivAt(P, sec) {
  const total = P.reduce((a, x) => a + x.d, 0);
  let t = 0;
  for (let i = 0; i < P.length; i++) { t += P[i].d; if (sec < t) return { ...P[i], i, left: Math.ceil(t - sec), total, done: false }; }
  return { i: P.length, left: 0, total, done: true };
}
// One set per round in every exercise of an interval block.
export function fitSets(b) {
  for (const e of b.ex) {
    const l = e.sets[e.sets.length - 1] || { kg: 0, r: 10 };
    e.sets.length = Math.min(e.sets.length, b.iv.rounds);
    while (e.sets.length < b.iv.rounds) e.sets.push({ kg: l.kg, r: l.r });
  }
  return b;
}
