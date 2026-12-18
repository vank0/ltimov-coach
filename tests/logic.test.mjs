import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loginEmail, couponCheck, discountOf, saleUsage, saleState, pickSale, debtOf, toCSV } from '../logic.js';

test('loginEmail', () => {
  assert.equal(loginEmail(' Lyubo '), 'lyubo@ltimov.eu');
});

const cp = (o = {}) => ({ active: true, type: 'percent', value: 10, valid_from: null, valid_to: null, max_uses: null, service_ids: null, ...o });

test('couponCheck rejects expired, used up, other service, inactive', () => {
  let r = couponCheck(cp({ valid_to: '2026-12-01' }), { serviceId: 'a', date: '2026-12-17', uses: 0 });
  assert.equal(r.ok, false); assert.match(r.why, /изтекъл/);
  r = couponCheck(cp({ valid_from: '2027-01-01' }), { serviceId: 'a', date: '2026-12-17', uses: 0 });
  assert.equal(r.ok, false); assert.match(r.why, /валиден от/);
  r = couponCheck(cp({ max_uses: 2 }), { serviceId: 'a', date: '2026-12-17', uses: 2 });
  assert.equal(r.ok, false); assert.match(r.why, /използван/);
  r = couponCheck(cp({ service_ids: ['a'] }), { serviceId: 'b', date: '2026-12-17', uses: 0 });
  assert.equal(r.ok, false); assert.match(r.why, /услуга/);
  r = couponCheck(cp({ active: false }), { serviceId: 'a', date: '2026-12-17', uses: 0 });
  assert.equal(r.ok, false);
  assert.deepEqual(couponCheck(cp({ service_ids: ['a'], max_uses: 3, valid_to: '2026-12-31' }), { serviceId: 'a', date: '2026-12-17', uses: 2 }), { ok: true });
});

test('discountOf', () => {
  assert.equal(discountOf(80, { type: 'percent', value: 15 }), 12);
  assert.equal(discountOf(31, { type: 'fixed', value: 50 }), 31);
  assert.equal(discountOf(52, { type: 'percent', value: 33 }), 17.16);
  assert.equal(discountOf(52, null), 0);
});

const sale = (id, o = {}) => ({ id, kind: 'training', service_id: 's12', sessions: 12, start: '2026-11-01', end: '2026-12-31', ...o });

test('saleUsage counts workouts and done appointments of the sale', () => {
  const w = [{ sale_id: 'A' }, { sale_id: 'A' }, { sale_id: 'B' }];
  const a = [{ sale_id: 'A', status: 'done' }, { sale_id: 'A', status: 'planned' }, { sale_id: 'A', status: 'cancel' }];
  assert.equal(saleUsage({ id: 'A' }, w, a), 3);
});

test('saleState', () => {
  assert.deepEqual(saleState(sale('A'), 10, '2026-12-17'), { left: 2, expired: false, active: true });
  assert.deepEqual(saleState(sale('A'), 12, '2026-12-17'), { left: 0, expired: false, active: false });
  assert.deepEqual(saleState(sale('A'), 1, '2027-01-01'), { left: 11, expired: true, active: false });
  assert.deepEqual(saleState(sale('U', { sessions: null }), 40, '2026-12-17'), { left: null, expired: false, active: true });
  assert.equal(saleState(sale('N', { end: null }), 0, '2030-01-01').active, true);
});

test('pickSale prefers oldest active', () => {
  const A = sale('A'), B = sale('B', { start: '2026-12-10', end: '2027-01-09' });
  assert.deepEqual(pickSale([B, A], { A: 10, B: 0 }, { kind: 'training', date: '2026-12-17' }), { sale: A, over: false });
  assert.deepEqual(pickSale([B, A], { A: 12, B: 0 }, { kind: 'training', date: '2026-12-17' }), { sale: B, over: false });
});

test('pickSale over the package and no sale', () => {
  const A = sale('A');
  assert.deepEqual(pickSale([A], { A: 12 }, { kind: 'training', date: '2026-12-17' }), { sale: A, over: true });
  assert.equal(pickSale([], {}, { kind: 'training', date: '2026-12-17' }), null);
});

test('pickSale for massage needs the same service and never goes over', () => {
  const anti = sale('P', { kind: 'massage', service_id: 'anti', sessions: 10 });
  assert.equal(pickSale([anti], { P: 0 }, { kind: 'massage', serviceId: 'back', date: '2026-12-17' }), null);
  assert.deepEqual(pickSale([anti], { P: 3 }, { kind: 'massage', serviceId: 'anti', date: '2026-12-17' }), { sale: anti, over: false });
  assert.equal(pickSale([anti], { P: 10 }, { kind: 'massage', serviceId: 'anti', date: '2026-12-17' }), null);
});

test('debtOf', () => {
  assert.equal(debtOf({ id: 's', price: 80 }, [{ sale_id: 's', amount: 30 }, { sale_id: 'x', amount: 99 }]), 50);
  assert.equal(debtOf({ id: 's', price: 80 }, [{ sale_id: 's', amount: 100 }]), 0);
});

test('toCSV escapes', () => {
  const out = toCSV([{ n: 'a;b', t: 'he said "hi"\nok' }], [['n', 'n'], ['t', 't']]);
  assert.equal(out, '﻿n;t\r\n"a;b";"he said ""hi""\nok"');
  assert.equal(toCSV([{ a: null, b: 0 }], [['a', 'A'], ['b', 'B']]), '﻿A;B\r\n;0');
});

test('toCSV writes decimals with a comma for Bulgarian Excel', () => {
  assert.equal(toCSV([{ kg: 37.5, n: 12, s: '12.5' }], [['kg', 'kg'], ['n', 'n'], ['s', 's']]), '﻿kg;n;s\r\n37,5;12;12.5');
});

test('toCSV neutralises text that Excel would run as a formula', () => {
  assert.equal(toCSV([{ t: '- болка в коляното' }, { t: '+359 888' }, { t: '=1+1' }, { t: '@x' }], [['t', 't']]), "﻿t\r\n'- болка в коляното\r\n'+359 888\r\n'=1+1\r\n'@x");
  assert.equal(toCSV([{ n: -3 }], [['n', 'n']]), '﻿n\r\n-3');
});

test('pickSale ignores packs that start after the visit', () => {
  const A = sale('A'), F = sale('F', { start: '2026-12-24', end: '2027-01-22' });
  assert.deepEqual(pickSale([A, F], { A: 12, F: 0 }, { kind: 'training', date: '2026-12-17' }), { sale: A, over: true });
  assert.equal(pickSale([F], {}, { kind: 'training', date: '2026-12-17' }), null);
});

import { move, finishEx, exFilter, flat, link, unlink, ssTags, restDue, finishBl, ivPlan, ivAt, fitSets } from '../logic.js';

test('move reorders in place', () => {
  assert.deepEqual(move(['a', 'b', 'c'], 0, 2), ['b', 'c', 'a']);
  assert.deepEqual(move(['a', 'b', 'c'], 2, 0), ['c', 'a', 'b']);
  assert.deepEqual(move(['a', 'b', 'c'], 1, 9), ['a', 'c', 'b']);
});

test('finishEx keeps only logged sets and exercises that have one', () => {
  const ex = [
    { n: 'Клек', g: 'Крака', target: '8-10', why: 'x', last: 'y', sets: [{ kg: '60,5', r: '8' }, { kg: 60, r: '' }] },
    { n: 'Планк', g: 'Корем', target: '30 сек', sets: [{ kg: '', r: 0 }] },
  ];
  assert.deepEqual(finishEx(ex), [{ n: 'Клек', g: 'Крака', target: '8-10', sets: [{ kg: 60.5, r: 8 }] }]);
});

test('exFilter: text in either language, group, facets OR inside AND across', () => {
  const L = [
    { n: 'Лежанка с щанга', en: 'Barbell Bench Press', g: 'Гърди', eq: 'Barbell', m: ['chest', 'triceps'] },
    { n: 'Лежанка с дъмбели', en: 'Dumbbell Bench Press', g: 'Гърди', eq: 'Dumbbell', m: ['chest'] },
    { n: 'Клек с щанга', en: 'Barbell Squat', g: 'Крака', eq: 'Barbell', m: ['quads'] },
    { n: 'Хип тръст', g: 'Седалище' },
    { n: 'Преса за крака', aka: 'Лег преса', g: 'Крака' },
  ];
  const names = r => r.map(e => e.n);
  assert.deepEqual(names(exFilter(L, { q: 'BENCH' })), ['Лежанка с щанга', 'Лежанка с дъмбели']);
  assert.deepEqual(names(exFilter(L, { q: 'лежанка щанга' })), ['Лежанка с щанга']);
  assert.deepEqual(names(exFilter(L, { g: 'Крака' })), ['Клек с щанга', 'Преса за крака']);
  assert.deepEqual(names(exFilter(L, { f: { eq: ['Barbell', 'Dumbbell'], m: ['chest'] } })), ['Лежанка с щанга', 'Лежанка с дъмбели']);
  assert.deepEqual(names(exFilter(L, { f: { m: ['triceps'] } })), ['Лежанка с щанга']);
  assert.deepEqual(names(exFilter(L, { f: { eq: [] } })).length, 5);
  assert.deepEqual(names(exFilter(L, { q: 'лег' })), ['Преса за крака']);
});

test('blocks: flat, link, unlink keep exercise order and rest', () => {
  const bl = () => [{ rest: 90, ex: [{ n: 'a' }] }, { rest: 60, ex: [{ n: 'b' }] }, { rest: 45, ex: [{ n: 'c' }] }];
  const names = b => b.map(x => x.ex.map(e => e.n).join('+'));
  assert.deepEqual(flat(bl()).map(e => e.n), ['a', 'b', 'c']);
  const l = link(bl(), 0);
  assert.deepEqual(names(l), ['a+b', 'c']);
  assert.equal(l[0].rest, 90);
  assert.deepEqual(names(link(link(bl(), 0), 0)), ['a+b+c']);
  assert.deepEqual(names(unlink(link(bl(), 0), 0, 0)), ['a', 'b', 'c']);
  assert.deepEqual(names(unlink(link(bl(), 0), 0, 1)), ['a', 'b', 'c']);
  assert.deepEqual(names(unlink(link(link(bl(), 0), 0), 0, 1)), ['a+c', 'b']);
  assert.equal(unlink(link(bl(), 0), 0, 1)[1].rest, 90);
  assert.deepEqual(ssTags([{ ex: [1] }, { ex: [1, 2] }, { ex: [1] }, { ex: [1, 2, 3] }]), ['', 'A', '', 'B']);
});

test('restDue: after each set alone, after the whole round in a superset', () => {
  const s = (...d) => d.map(x => ({ kg: 0, r: 8, d: x }));
  assert.equal(restDue({ ex: [{ sets: s(true, false) }] }, 0), true);
  assert.equal(restDue({ ex: [{ sets: s(true, false) }] }, 1), false);
  const ss = { ex: [{ sets: s(true, true, true) }, { sets: s(false, true) }] };
  assert.equal(restDue(ss, 0), false);
  assert.equal(restDue(ss, 1), true);
  assert.equal(restDue(ss, 2), true); // second exercise has no third set
  assert.equal(restDue(ss, 3), false);
});

test('finishBl drops empty exercises and empty blocks, keeps rest', () => {
  const bl = [
    { rest: 60, ex: [{ n: 'Клек', g: 'Крака', target: '8', sets: [{ kg: '50', r: '8', d: true }] }, { n: 'Скок', g: 'Крака', target: '5', sets: [{ kg: 0, r: '' }] }] },
    { rest: 90, ex: [{ n: 'Планк', g: 'Корем', target: '30 сек', sets: [] }] },
  ];
  assert.deepEqual(finishBl(bl), [{ rest: 60, ex: [{ n: 'Клек', g: 'Крака', target: '8', sets: [{ kg: 50, r: 8 }] }] }]);
});

test('ivPlan: prep, stations with rest between, round rest between rounds, zero phases skipped', () => {
  const ks = p => p.map(x => `${x.k}${x.d}`).join(' ');
  assert.equal(ks(ivPlan({ work: 20, rest: 10, rounds: 2, rr: 0 }, 1)), 'prep10 work20 rr10 work20');
  assert.equal(ks(ivPlan({ work: 40, rest: 20, rounds: 2, rr: 60 }, 2)), 'prep10 work40 rest20 work40 rr60 work40 rest20 work40');
  assert.equal(ks(ivPlan({ work: 60, rest: 0, rounds: 3, rr: 0 }, 1)), 'prep10 work60 work60 work60');
  const p = ivPlan({ work: 40, rest: 20, rounds: 2, rr: 60 }, 2);
  assert.deepEqual([p[3].r, p[3].s, p[5].r, p[5].s], [0, 1, 1, 0]);
});

test('ivAt: phase at a second, seconds left, done at the end', () => {
  const p = ivPlan({ work: 20, rest: 10, rounds: 2, rr: 0 }, 1); // 10 + 20 + 10 + 20 = 60
  assert.deepEqual([ivAt(p, 0).k, ivAt(p, 0).left], ['prep', 10]);
  assert.deepEqual([ivAt(p, 9.2).k, ivAt(p, 9.2).left], ['prep', 1]);
  assert.deepEqual([ivAt(p, 10).k, ivAt(p, 10).i, ivAt(p, 10).left], ['work', 1, 20]);
  assert.deepEqual([ivAt(p, 35).k, ivAt(p, 35).r], ['rr', 0]);
  assert.equal(ivAt(p, 59.9).k, 'work');
  assert.equal(ivAt(p, 59.9).total, 60);
  assert.equal(ivAt(p, 60).done, true);
});

test('fitSets: one set per round; finishBl keeps iv, drops the run', () => {
  const b = { iv: { work: 20, rest: 10, rounds: 3, rr: 0 }, ex: [{ sets: [{ kg: 10, r: 12, d: true }] }, { sets: [{ kg: 0, r: 8 }, { kg: 0, r: 8 }, { kg: 0, r: 8 }, { kg: 0, r: 8 }] }] };
  fitSets(b);
  assert.deepEqual(b.ex[0].sets, [{ kg: 10, r: 12, d: true }, { kg: 10, r: 12 }, { kg: 10, r: 12 }]);
  assert.equal(b.ex[1].sets.length, 3);
  const bl = [{ rest: 0, iv: { work: 20, rest: 10, rounds: 1, rr: 0 }, run: { t0: 1, p: null }, ex: [{ n: 'Бърпи', g: 'Кардио', target: '8', sets: [{ kg: 0, r: 9, d: true }] }] }];
  assert.deepEqual(finishBl(bl), [{ rest: 0, iv: { work: 20, rest: 10, rounds: 1, rr: 0 }, ex: [{ n: 'Бърпи', g: 'Кардио', target: '8', sets: [{ kg: 0, r: 9 }] }] }]);
});
