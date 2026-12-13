create or replace function public.get_teacher_timezone()
returns text
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select profiles.timezone
  from public.profiles
  where profiles.role = 'teacher'
  order by profiles.created_at asc, profiles.id asc
  limit 1
$$;

revoke all on function public.get_teacher_timezone() from public, anon;
grant execute on function public.get_teacher_timezone() to authenticated;
