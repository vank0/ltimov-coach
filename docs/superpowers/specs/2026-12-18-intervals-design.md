# Interval training — design

## Why
The coach runs timed work (Tabata, HIIT circuits, EMOM) with clients, often several at once. Today he would
need a separate timer app and then type the result into the workout by hand. The app should run the clock,
call the phases out loud (beeps/vibration), and leave the result in the workout.

## Model: an interval is a mode of a block
Blocks already exist (`{rest, ex:[...]}`; 2+ exercises = superset). A block gets an optional `iv`:

```
iv = { work: 40, rest: 20, rounds: 4, rr: 60 }   // seconds; rr = rest between rounds
```

- One exercise + `iv` = Tabata / single-move intervals.
- Superset + `iv` = circuit: stations in order, `rest` between stations, `rr` between rounds.
- EMOM = `work: 60, rest: 0` (the reps go inside the minute; what is left of it is the rest).
- Linking, unlinking, reordering keep working unchanged; the block's `iv` stays with block i.
- Sets of each exercise in an interval block = one per round (rounds control the count, no "+ Серия").
- A set's `r` is the reps done in that round (the coach can count or leave the suggestion); `kg` as usual.
- No migration: blocks are jsonb. `finishBl` keeps `iv`, drops run state.

Presets in the editor: **Табата** 20/10 × 8, **EMOM** 60/0 × 10. Turning intervals off removes `iv`.

## The clock
Pure functions (logic.js, tested):
- `ivPlan(iv, n)` — the phase list: `prep 10 s`, then per round each station `work` (+`rest` between
  stations), and `rr` (or `rest` when rr = 0) between rounds; zero-length phases are skipped.
- `ivAt(plan, sec)` — the phase at elapsed `sec`: index, kind, round, station, seconds left, total.

Run state lives in the block: `run = {t0, p}` — `t0` start time (ms), `p` elapsed ms while paused.
Elapsed is computed from the clock, so it survives a reload and runs for several clients at once.
One interval runs per workout at a time; starting it clears the normal rest timer.

On each phase change (checked 4× a second): beep (long on a new work phase), short beeps at 3-2-1,
vibrate; the finished work phase marks that round's set done and saves. At the end: all sets done,
`run` removed, toast "Интервалите на <име> приключиха.". The screen is kept awake (Wake Lock) while
an interval runs. Pause / continue / stop (stop keeps what was done).

## What the coach sees
- Editors (program, routine) and logger: block footer has "Интервали" (on) → fields Работа, Почивка,
  Кръгове, Между кръговете + presets; header "Интервали · 40/20 × 4".
- Logger, running: a sticky panel at the top of the workout — phase word (РАБОТА / ПОЧИВКА /
  ПОДГОТОВКА), big countdown, current exercise and what is next, round x/y, a progress bar for the whole
  interval; Пауза/Продължи, Спри. Work phase uses the accent colour, rests the neutral ink; the phase
  is also written in words (colour is not the only signal).
- Dock pill: phase + countdown instead of the elapsed time.
- Program view and history: the block's rows are marked and a line says "Интервали · 40 с / 20 с × 4".

## Not now
Full-screen "TV" mode, voice prompts, AMRAP scoring, custom per-station times.
