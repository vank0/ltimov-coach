# L.TIMOV Coach on Supabase — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the localStorage prototype into a real single-user app backed by Supabase, with login, ltimov.eu light/dark theme, drag-and-drop calendar with context menu, service/coupon/sale catalog, custom exercises and export.

**Architecture:** Stays a static GitHub Pages site. `index.html` keeps its render-string + `data-act` action pattern; pure money/counting/CSV rules move into `logic.js` (ES module, imported by `index.html`, tested with `node --test`). Data loads once after login into the in-memory `S`; every change writes one row through `db.save(table,row)` / `db.del(table,id)`.

**Tech Stack:** vanilla JS (ES modules), `@supabase/supabase-js@2` from `https://esm.sh/@supabase/supabase-js@2`, Postgres 17 + RLS, Supabase Storage, Node built-in test runner.

**Spec:** `docs/superpowers/specs/2026-12-17-supabase-app-design.md`

## Global Constraints

- Project URL `https://hkdyuzxdugxogntnnkik.supabase.co`, publishable key `sb_publishable_Ig1zFuThi9Kv18Tm6vwaew_sWRzh0uS` (public, inline in `index.html`).
- No build step, no npm dependencies. Files served as-is by GitHub Pages.
- All UI copy in Bulgarian. Money in EUR via existing `money()`.
- Every table: `id uuid pk default gen_random_uuid()`, `owner uuid not null default auth.uid() references auth.users on delete cascade`, `created_at`, `updated_at` (trigger). RLS on, single policy `owner = auth.uid()` for all ops, role `authenticated`.
- Login username → email `${username.trim().toLowerCase()}@ltimov.eu`.
- Prototype's MCP section, drafts, sample-data seed and "reset" are removed.
- Claude never types passwords: Любомир creates the auth user and signs in himself (also in the browser pane during verification).

## Review Focus

1. Coupon past `valid_to`, at `max_uses`, or for another service → rejected with a Bulgarian reason, price unchanged. (Task 2 tests.)
2. Renewal while the old pack has sessions left → next workout still goes to the old pack. (Task 2 test `pickSale prefers oldest active`.)
3. Network failure on save → toast, in-memory state rolled back, no phantom row. (Task 3 manual check with DevTools offline.)
4. Touch scroll on the calendar without a 400 ms hold → page scrolls, nothing moves. (Task 6 manual check on mobile viewport.)
5. CSV with `;`, quotes, newlines in a note → opens in Excel as one cell. (Task 2 test `toCSV escapes`.)

---

### Task 1: Database schema, RLS, Storage

**Files:**
- Create: `supabase/migrations/20261217000000_init.sql`

**Interfaces:**
- Produces: tables `clients, services, coupons, sales, payments, appointments, workouts, measures, exercises, templates, photos` with the columns listed in the spec's table; private bucket `photos` with policies on `(storage.foldername(name))[1] = auth.uid()::text`; `coupons` unique `(owner, code)`.

- [ ] **Step 1:** Write the migration: trigger function `public.touch()` (plain plpgsql, no extension) setting `updated_at = now()`; all tables per spec (FKs `client_id → clients on delete cascade`, `sale_id/service_id/coupon_id … on delete set null`); `alter table … enable row level security`; policy `own` `for all to authenticated using (owner = auth.uid()) with check (owner = auth.uid())`; index on `(owner, client_id)` for child tables; `insert into storage.buckets (id,name,public) values ('photos','photos',false)`; storage select/insert/delete policies by first folder.
- [ ] **Step 2:** Apply: `supabase db query --linked -f supabase/migrations/20261217000000_init.sql`. Expected: no error.
- [ ] **Step 3:** Verify RLS: `supabase db query --linked "select relname from pg_class where relnamespace='public'::regnamespace and relkind='r' and not relrowsecurity"` → 0 rows. Then `curl -s "$URL/rest/v1/clients?select=*" -H "apikey: $KEY"` → `[]`; `curl -s -X POST "$URL/rest/v1/clients" -H "apikey: $KEY" -H 'Content-Type: application/json' -d '{"first":"x","last":"y"}'` → 401/403 RLS error.
- [ ] **Step 4:** Commit `supabase/` (`.temp` in `.gitignore`).

### Task 2: Pure rules in `logic.js`

**Files:**
- Create: `logic.js`, `tests/logic.test.mjs`

**Interfaces (all exported, pure, dates are `YYYY-MM-DD` strings):**
- `loginEmail(username: string) -> string`
- `couponCheck(coupon, {serviceId, date, uses}) -> {ok: true} | {ok: false, why: string}` — `uses` = number of sales already carrying this coupon.
- `discountOf(listPrice: number, coupon) -> number` — percent rounded to 0.01, fixed capped at `listPrice`.
- `saleUsage(sale, workouts, appointments) -> number` — workouts + done appointments whose `sale_id === sale.id`.
- `saleState(sale, used, today) -> {left: number|null, expired: boolean, active: boolean}` — `left` null for unlimited (`sessions == null`); `active = !expired && (left == null || left > 0)`; `expired = sale.end != null && sale.end < today`.
- `pickSale(sales, usageById, {kind, serviceId, date}) -> {sale, over: boolean} | null` — candidates by `kind` (and `service_id` when `serviceId` given); oldest active by `start` wins; else for `kind:'training'` newest candidate with `over:true`; else `null`.
- `debtOf(sale, payments) -> number` — `max(0, price − Σ amount where sale_id)`.
- `toCSV(rows: object[], cols: [key, header][]) -> string` — `﻿` BOM, `;` separator, `\r\n`, quote fields containing `;` `"` `\n` with `"` doubled.

- [ ] **Step 1: Write failing tests** in `tests/logic.test.mjs` (`node:test`, `node:assert/strict`):
  - `loginEmail(' Lyubo ') === 'lyubo@ltimov.eu'`
  - coupon `{active:true,type:'percent',value:10,valid_to:'2026-12-01',max_uses:null,service_ids:null}` at `2026-12-17` → `ok:false`, `why` contains `изтекъл`; same with `max_uses:2, uses:2` → `why` contains `използван`; `service_ids:['a']`, `serviceId:'b'` → `why` contains `услуга`; valid one → `ok:true`.
  - `discountOf(80,{type:'percent',value:15}) === 12`; `discountOf(31,{type:'fixed',value:50}) === 31`.
  - `pickSale prefers oldest active`: sales A (12 sessions, start 2026-11-01, end 2026-12-31, used 10) and B (12, start 2026-12-10, used 0), kind training → A, `over:false`.
  - exhausted A only (used 12) → A, `over:true`; no sales → `null`.
  - massage: pack `service_id:'anti'` active, `serviceId:'back'` → `null` (caller creates single sale).
  - unlimited `sessions:null`, used 40, not expired → `saleState().active === true`, `left === null`.
  - `debtOf({id:'s',price:80},[{sale_id:'s',amount:30},{sale_id:'x',amount:99}]) === 50`.
  - `toCSV escapes`: row `{n:'a;b', t:'he said "hi"\nok'}` → `'﻿n;t\r\n"a;b";"he said ""hi""\nok"'`.
- [ ] **Step 2:** `node --test tests/` → FAIL (module missing).
- [ ] **Step 3:** Implement `logic.js` to the interfaces above.
- [ ] **Step 4:** `node --test tests/` → all pass.
- [ ] **Step 5:** Commit.

### Task 3: Supabase client, login, data layer

**Files:**
- Modify: `index.html` (script becomes `<script type="module">`; `store`, `seed`, `save/load`, `dMcp`, drafts, `reset`, `vToday` MCP section)

**Interfaces:**
- Consumes: `loginEmail` from Task 2.
- Produces:
  - `S = {clients, services, coupons, sales, payments, appts, workouts, measures, exercises, templates, photos}` — arrays of rows exactly as in the DB (snake_case columns), except `appts` holds `appointments`. Client `card`/`program` stay JSONB objects.
  - `db.save(table: string, row: object) -> Promise<boolean>` — upsert, replaces the row in `S` with the returned one; on error toasts `Неуспешен запис — провери връзката.`, restores the previous copy, returns `false`.
  - `db.del(table, id) -> Promise<boolean>` — same rollback rule.
  - `loadAll() -> Promise<void>` — parallel `select *` of all tables; on first login with empty `services`, inserts the spec's 11-row starter catalog.
  - `vLogin()` view; `A.login`, `A.logout`.

- [ ] **Step 1:** Add `const sb = createClient(URL, KEY)`; on start `sb.auth.getSession()` → no session → render `vLogin()` (Потребител / Парола / Вход, error `Грешно име или парола.`), else `loadAll()` then `render()`. `sb.auth.onAuthStateChange` handles sign-out.
- [ ] **Step 2:** Replace every `S.x.push(...); save()` with `await db.save(...)`; ids come from `crypto.randomUUID()` client-side so optimistic insert works. Workouts: `day`→`day_name`, `dayId`→`day_id`, `sub`→`sale_id`; appointments `cid`→`client_id`. Remove seed/reset/MCP/drafts code and the `.fine` footer.
- [ ] **Step 3:** `document.addEventListener('visibilitychange', …)` → when visible and signed in and no dialog open: `loadAll()` + `render()`.
- [ ] **Step 4: Manual verify** (Любомир has created the auth user and signs in himself in the browser pane, served via `python3 -m http.server` on localhost): login works; wrong password shows the error; create a client → row visible via `supabase db query --linked "select first,last from clients"`; reload keeps data; DevTools offline + save → toast and nothing changes.
- [ ] **Step 5:** Commit.

### Task 4: ltimov.eu theme, light and dark

**Files:**
- Modify: `index.html` `<head>` fonts, `:root` CSS variables, every hard-coded purple (`#7b4cf7`, `#6a3be6`, `#c6b3ff`, `#1e1830`, `#4b3a85`, `#43357a`, `#574096`, `#261d42`, event colors, `.cg-col.td`, backdrop)

**Interfaces:**
- Produces: `html[data-theme="light"|"dark"]`, default from `prefers-color-scheme`; `setTheme('system'|'light'|'dark')` stored in `localStorage['theme']`.

- [ ] **Step 1:** Fonts → `Yeseva One` (`--d`) and `Golos Text` 400/500/600 (`--t`). Tune heading sizes since Yeseva is wider than the condensed Sofia.
- [ ] **Step 2:** Dark tokens: `--bg oklch(.135 .010 55)`, `--s1 oklch(.185 .012 55)`, `--ink oklch(.905 .014 84)`, `--mute oklch(.66 .014 68)`, `--v oklch(.50 .185 25)`, `--v2 oklch(.58 .20 26)` lightened for text on dark, bronze `oklch(.70 .092 72)` for secondary accents, `--rule oklch(.70 .092 72 / .26)`. Light tokens: `--bg oklch(.918 .014 84)`, `--ink oklch(.175 .010 55)`, `--mute oklch(.42 .012 55)`, `--rule oklch(.175 .010 55 / .16)`. Replace hard-coded colors with tokens; massage/consult event colors derived from bronze and a neutral.
- [ ] **Step 3:** Helmet SVG fill → `currentColor` with crimson; `theme-color` meta updated on theme change.
- [ ] **Step 4: Manual verify:** both themes on Днес, Клиенти, профил, График, Финанси, a dialog; text contrast ≥ 4.5:1 for body text (check `--mute` on `--bg` in both).
- [ ] **Step 5:** Commit.

### Task 5: Services, coupons, sales, settings

**Files:**
- Modify: `index.html` (`SUBS`, `cur`, `stat`, `subBlock`, `dClient` subscription fieldset, `dRenew`, `dPay`, `saveLogger`, `apDone`, `dAppt`, `alerts`, `clientList`, `tMoney`, `vMoney`, nav)

**Interfaces:**
- Consumes: `couponCheck, discountOf, saleUsage, saleState, pickSale, debtOf` (Task 2), `db` (Task 3).
- Produces: `salesOf(clientId) -> sale[]`; `activeSales(clientId) -> {sale, used, state}[]`; `clientDebt(clientId) -> number`; `dSale(clientId)`; view `#settings` with sub-routes `#settings-services`, `#settings-coupons`, `#settings-exercises`, `#settings-export`.

- [ ] **Step 1:** Settings view + nav item `Настройки` (icon gear). Services list with active toggle, dialog name/kind/price/sessions (empty = неограничено)/valid_days (empty = без срок). Coupons list + dialog code/type/value/from/to/max_uses/services multi-select. Theme switch and `Изход` live here.
- [ ] **Step 2:** `dSale(clientId)`: service select → fills `list_price`; coupon field validates on input via `couponCheck` + `discountOf`, shows `−12 €` or the reason; final price editable; start/end from `valid_days`; „Платено сега“ + method → also `payments` row. Replaces `dRenew` and the subscription block in `dClient`; also added to „Бързо добавяне“ as „Продажба“.
- [ ] **Step 3:** Rework client stats on top of `activeSales`: overview shows one punch card per active training/massage sale (unlimited shows `N посещения` counter), debt = `clientDebt`. `alerts`, client list filters, `vMoney` debtors use `clientDebt` and `saleState`.
- [ ] **Step 4:** Workout save uses `pickSale(..., {kind:'training'})` and stores `sale_id`. Appointment dialog: for Масаж/Консултация show service select of that kind (stored `service_id`). `apDone` for non-training: `pickSale` with `serviceId`; if `null` create a sale of that service at list price dated the appointment, then set `appointment.sale_id`. Reverting a done appointment deletes that auto-sale when it has no payments (mark auto-sales with `note: 'авт.'`).
- [ ] **Step 5: Manual verify:** sell "12 тренировки" with a 10% coupon → price 72 €, debt shown; log workout → punch fills; renew early → next workout counts on old pack; massage back done with anti-cellulite pack active → new 31 € sale + debt; edit service price → old sale price unchanged.
- [ ] **Step 6:** Commit.

### Task 6: Calendar drag-and-drop and context menu

**Files:**
- Modify: `index.html` calendar CSS block, `grid()`, `A.slot`, events section

**Interfaces:**
- Produces: `#ctx` menu element; `openCtx(ids: string[], x, y)`; `moveAppts(ids, date, time) -> Promise<void>` with undo toast (`toast(text, {undo: fn})`).

- [ ] **Step 1:** Pointer handling on `.ev`: `pointerdown` mouse → drag after 4 px movement; touch/pen → start a 400 ms timer, cancel on >8 px movement before it fires (lets the page scroll); after it fires, `navigator.vibrate?.(10)`, set `touch-action:none` and drag. Ghost follows pointer; snap 15 min; in week view the column under the pointer sets the date. Done appointments don't drag. A drag that ends where it started does nothing.
- [ ] **Step 2:** Long-press without movement (touch) or `contextmenu` (mouse) → `openCtx`. Items by status: Отвори · Започни тренировка (planned training) · Отбележи проведен (planned non-training) · Отмени часа / Върни като планиран · Дублирай за следващата седмица · Изтрий (confirm). Closes on outside click, Esc, scroll. Keyboard: `Shift+F10` / `ContextMenu` key on a focused event opens it.
- [ ] **Step 3:** `toast` gains an optional `Отмени` button; `moveAppts` saves each row, undo restores old date/time.
- [ ] **Step 4: Manual verify:** desktop drag inside a day and across days in week view; right-click menu; mobile viewport: swipe scrolls, hold-then-drag moves, hold-release opens menu; delete removes the row in DB.
- [ ] **Step 5:** Commit.

### Task 7: Custom exercises

**Files:**
- Modify: `index.html` (`CAT`, `EX`, `pickList`, `pkSel`, settings exercises page)

**Interfaces:**
- Produces: `catalog() -> {n,g,b,risk,alt}[]` = built-in `CAT` minus names in `S.exercises` with `hidden`, plus custom rows mapped `{n:name,g:grp,b:0,risk,alt}`; `EX` rebuilt after each change.

- [ ] **Step 1:** Picker "Добави „…“" opens a small form (name prefilled, group select) and saves to `exercises`.
- [ ] **Step 2:** Settings → Упражнения: custom list with edit/delete; built-ins listed with "Скрий/Покажи" (saves a `hidden` row with the built-in name).
- [ ] **Step 3: Manual verify:** add custom exercise from picker, appears in group filter and in risk swap logic; hide a built-in → gone from picker.
- [ ] **Step 4:** Commit.

### Task 8: Export and photos in Storage

**Files:**
- Modify: `index.html` (settings export page, client profile header, `addPhotos`, `photo`, `delPhoto`)

**Interfaces:**
- Consumes: `toCSV` (Task 2).
- Produces: `exportCSV(name, rows, cols)`, `exportAll()`, `exportClient(clientId)` — download via `Blob` + `<a download>`; file names `ltimov-<table>-YYYY-MM-DD.csv`, `ltimov-backup-YYYY-MM-DD.json`, `ltimov-<first>-<last>-YYYY-MM-DD.json`.

- [ ] **Step 1:** Export page: one button per CSV (Клиенти, Продажби, Плащания, Часове, Тренировки — one row per set: дата, клиент, ден, упражнение, серия, кг, повторения, Измервания) + „Пълно архивно копие (JSON)“. Client profile gets `Експорт` button → JSON of that client's rows from every table.
- [ ] **Step 2:** Photos: upload thumbnail blob to `photos/<owner>/<client_id>/<uuid>.jpg`, insert `photos` row; display via `createSignedUrls` (1 h) fetched on profile render; delete removes object and row.
- [ ] **Step 3: Manual verify:** CSV opens in Numbers/Excel with Cyrillic intact; JSON contains all tables; photo survives reload and is not reachable without the signed URL.
- [ ] **Step 4:** Commit.

### Task 9: Ship

- [ ] **Step 1:** `node --test tests/` green; full click-through on desktop and mobile viewport in both themes.
- [ ] **Step 2:** Ask Любомир for go-ahead, then: push `main` to `origin` (GitHub Pages), and turn sign-ups off (Dashboard → Authentication → Sign In / Providers → Allow new users to sign up: off — he does it, or Claude via `supabase` CLI only with explicit OK).
