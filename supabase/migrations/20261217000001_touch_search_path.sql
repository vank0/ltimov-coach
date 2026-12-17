-- Supabase linter: functions should pin search_path
alter function public.touch() set search_path = '';
