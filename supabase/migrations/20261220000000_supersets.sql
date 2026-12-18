-- Supersets and rest timer.
-- Exercise lists become lists of blocks: {rest: seconds, ex: [exercise, ...]}.
-- A block with one exercise rests after every set; a block with 2+ exercises is a superset and rests
-- after each round. Existing lists turn into one block per exercise with 90 s rest.
-- Columns/keys are renamed ex -> bl so nothing reads the old shape by accident.

create function pg_temp.blocks(a jsonb) returns jsonb language sql as $$
  select coalesce(jsonb_agg(jsonb_build_object('rest', 90, 'ex', jsonb_build_array(e)) order by i), '[]'::jsonb)
  from jsonb_array_elements(coalesce(a, '[]'::jsonb)) with ordinality t(e, i)
$$;

create function pg_temp.days(a jsonb) returns jsonb language sql as $$
  select coalesce(jsonb_agg((d - 'ex') || jsonb_build_object('bl', pg_temp.blocks(d -> 'ex')) order by i), '[]'::jsonb)
  from jsonb_array_elements(coalesce(a, '[]'::jsonb)) with ordinality t(d, i)
$$;

alter table public.workouts rename column ex to bl;
update public.workouts set bl = pg_temp.blocks(bl);
-- when the running rest ends (live workouts only)
alter table public.workouts add column rest_end timestamptz;

alter table public.routines rename column ex to bl;
update public.routines set bl = pg_temp.blocks(bl);

update public.templates set days = pg_temp.days(days);

update public.clients set program = jsonb_set(program, '{days}', pg_temp.days(program -> 'days'))
where jsonb_typeof(program -> 'days') = 'array';
