# Live workouts, reorder, Fortivs catalog, routines — design

Approved by Любомир 2026-12-17 ("Одобрявам").

## Why
The coach trains several people at once on the gym floor. Today the logger is a modal that saves the
workout the moment it closes, so he cannot leave it open for one client while recording another, and a
closed modal loses what was typed. He also wants a real exercise library (his own Fortivs catalogue, 938
exercises with filters) and reusable single-session routines.

## Goals
1. **Live workouts.** "Започни" creates a workout with `status='live'` in the DB. The logger can be hidden;
   a dock above the bottom nav lists every live workout (client name + running timer). Tap reopens it.
   Several clients can be live at once (one live workout per client). Every edit is saved (debounced), so a
   reload or a closed phone loses nothing. Only "Приключи" makes it `done`: only then it appears in history,
   counts on the punch card and marks the appointment done. "Откажи" deletes it after a confirm.
2. **Reorder.** A grip handle on each exercise drags it up/down — in the live logger, the program editor
   and the routine editor. Arrow keys on the focused grip move it by one (keyboard alternative).
3. **Fortivs catalogue.** All 938 exercises from `~/fortivs` (Bulgarian names, English name for search,
   muscles, equipment, mechanic, level, movement, force, laterality, discipline, load type, impact) become
   the built-in catalogue, merged with today's built-ins (which keep their joint-risk flags) and the coach's
   own. Picker: search (BG + EN), muscle-group chips, a "Филтри" panel with multi-select chips per facet
   (OR inside a facet, AND across facets), result count, "Изчисти".
4. **Routines.** A routine = one session: name + exercises (sets, reps, kg, note). Library in
   Settings → Рутини (new, edit, delete). A routine fills a program day (copied) or starts a live workout
   directly. A program day can be saved as a routine.

## Non-goals
Videos, instructions, rest timer, supersets, sharing codes (Fortivus has them; not asked). Programs and
"готови програми" (multi-day templates) stay as they are.

## Anti-goals
- A live workout must never count anywhere (history, punch card, analysis, export) before "Приключи".
- Hiding the logger must never lose data.

## Data
- `workouts`: + `status text not null default 'done' check (status in ('live','done'))`,
  `started_at timestamptz`, `ended_at timestamptz`. Existing rows stay `done`.
- New `routines` (id, owner, name, ex jsonb, note, created_at, updated_at) with the same `own` RLS policy,
  `touch` trigger, owner index and the restrictive `mfa` policy as every other table.
- In memory: live rows go to `S.live`, done rows to `S.workouts`, so every existing count stays untouched.

## Approaches considered
- Live state in localStorage: lost across devices and on cache clear; rejected.
- Separate `live_workouts` table: duplicates the workout shape and needs a copy on finish; rejected.
- **Status column on `workouts`** (picked): finishing is one update of the same row.

## Calls left to the builder (marked as Claude's)
- Grip drag starts immediately on the handle (no long-press), `touch-action:none` on the handle.
- Catalogue grouping: first primary muscle → existing group names; cardio discipline → Кардио, stretch →
  new group Мобилност; forearms/neck → Друго.
- Picker shows 60 results, then "Покажи още".
