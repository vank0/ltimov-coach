# Live workouts, reorder, Fortivs catalogue, routines — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Concurrent hideable live workouts finished only by an explicit click, drag reorder, the Fortivs exercise catalogue with filters, and a routine library.

**Architecture:** Static site, no build. `app.js` (UI, store), `logic.js` (pure, tested), new generated `exercises.js` (catalogue data). One additive Supabase migration.

**Tech Stack:** Vanilla JS ES modules, Supabase (Postgres + RLS), `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-17-live-workouts-routines-design.md`

## Global Constraints
- UI copy in Bulgarian. No new dependencies. No build step.
- Every new table: `own` policy, `touch` trigger, owner index, restrictive `mfa` policy.
- Live workouts never appear in `S.workouts`.
- Tests: `node --test tests/*.test.mjs` stays green.

## Review Focus
1. Live workout finished while its save request is still pending (debounce) — finish must carry the latest edits.
2. Finish fails (offline) — row must stay live and visible in the dock, not vanish or count.
3. Starting a workout for a client who already has one live — must reopen it, not create a second.
4. Reorder while a set input has unsaved text — the typed value must survive (inputs write to the model on `input`).
5. Old workouts/programs using built-in names that are not in the Fortivs catalogue must still resolve their group.

---

### Task 1: Migration
**Files:** Create `supabase/migrations/20261219000000_live_routines.sql`
- [ ] Write SQL per spec "Data". Apply with `supabase db query --linked -f <file>`.
- [ ] Verify: `select status,count(*) from workouts group by 1` → all `done`; `routines` has 2 policies.
- [ ] Commit.

### Task 2: Pure helpers (TDD)
**Files:** `logic.js`, `tests/logic.test.mjs`
**Produces:** `move(arr, from, to) -> arr` (in place, clamps `to`); `finishEx(ex) -> [{n,g,target,sets:[{kg,r}]}]` (drops sets with r≤0, then exercises with no sets; numbers parsed with `,` as decimal); `exFilter(list, {q, g, f}) -> list` (q matches `n` or `en`, case- and diacritics-insensitive; `g` exact group; `f` = `{key: string[]}` OR within key, AND across keys; an entry value may be a string or array; an entry lacking the key fails a non-empty facet).
- [ ] Tests: `move([a,b,c],0,2)` → `[b,c,a]`; `move([a,b,c],2,0)` → `[c,a,b]`; finishEx drops empty; exFilter on q/en, g, two facets, array facet, missing key.
- [ ] Run, see FAIL; implement; run, see PASS; commit.

### Task 3: Live workouts
**Files:** `app.js`, `index.html`
**Consumes:** `finishEx`.
- [ ] `TB.live='workouts'`, `TB.routines='routines'`; `loadAll` fetches `workouts` once and splits by status.
- [ ] `startLive(cid,o)` replaces `openLogger`: reuse client's live row if any, else create + `db.save('live',row)`.
- [ ] Logger reads/writes the live row (`curLive()`); input handler writes the row and calls `liveSave()` (500 ms debounce).
- [ ] Header: timer + "Скрий"; footer: "Откажи" (confirm, `db.del('live')`) and "Приключи тренировката".
- [ ] `finishLive()`: flush debounce, `finishEx`, set `status='done'`, `ended_at`, `t`, `sale_id`, `appointment_id`; move row from `S.live` to `S.workouts`; on failure move it back.
- [ ] `#dock` after `<main>`: one button per live row, `data-since` timers updated each second; switcher chips in the logger when >1 live.
- [ ] Browser check: start two, hide, reopen, reload page, finish one → appears in history, other still live.
- [ ] Commit.

### Task 4: Reorder
**Files:** `app.js`, `index.html`
**Consumes:** `move`.
- [ ] `[data-sort=key]` wraps items; `[data-grip]` button in each item; pointer drag reorders DOM live with autoscroll near edges; on drop `reorder(key,from,to)`; ArrowUp/Down on grip moves by one and refocuses.
- [ ] Keys: `lg` (live logger), `pe.<day>` (program editor), `rt` (routine editor).
- [ ] Browser check: drag in logger and editor; keyboard move. Commit.

### Task 5: Fortivs catalogue + filters
**Files:** Create `scripts/fortivs-exercises.ts`, `exercises.js`; modify `app.js`, `index.html`
**Consumes:** `exFilter`.
- [ ] Script (run with fortivs' `tsx`) writes `exercises.js`: `export const FX=[[bg,en,g,eq,m1,m2,mech,lvl,mv,force,lat,disc,load,imp],…]` (m1/m2 comma-joined).
- [ ] `rebuildCat` merges FX into built-ins by name (built-in keeps risk/alt, gains facets).
- [ ] Picker: search, group chips, "Филтри" panel with facet chips + labels, count, "Изчисти", paging 60.
- [ ] Browser check: search "bench" and "лежанка"; filter Щанга + Гърди. Commit.

### Task 6: Routines
**Files:** `app.js`
- [ ] Settings tab "Рутини": list, new, edit (`renderRT`, same rows as program editor + grip), delete with undo-free confirm.
- [ ] Program editor day: "От рутина" (append copies) and "Запази като рутина".
- [ ] Logger: "От рутина" fills the live workout's exercises and `day_name`.
- [ ] Browser check, commit.

### Task 7: Verify and review
- [ ] Full test run, mobile + desktop, dark + light screenshots, console clean; fresh reviewer over the branch.
