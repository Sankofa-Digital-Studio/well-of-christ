-- Apply only in an approved isolated database. No personal data in migration.
begin;
create table public.woc_access(email text primary key check(email=lower(email)),role text not null check(role in ('owner','leader')));
create table public.woc_responses(id text primary key,name text not null,email text not null,mobile text not null,attendance text not null,platform text not null,people text not null,connection text not null,assistance text not null);
create table public.woc_sync_state(id int primary key check(id=1),as_of timestamptz not null);
alter table public.woc_access enable row level security;
alter table public.woc_responses enable row level security;
alter table public.woc_sync_state enable row level security;
create function public.woc_role() returns text language sql stable security definer set search_path='' as $$ select role from public.woc_access where email=lower(auth.jwt()->>'email') $$;
revoke all on function public.woc_role() from public,anon;
grant execute on function public.woc_role() to authenticated;
revoke all on public.woc_access,public.woc_responses,public.woc_sync_state from anon,authenticated;
grant select,insert,delete on public.woc_access to authenticated;
grant select on public.woc_responses,public.woc_sync_state to authenticated;
create policy woc_access_read on public.woc_access for select to authenticated using(email=lower(auth.jwt()->>'email') or public.woc_role()='owner');
create policy woc_access_add on public.woc_access for insert to authenticated with check(public.woc_role()='owner' and role='leader');
create policy woc_access_remove on public.woc_access for delete to authenticated using(public.woc_role()='owner' and role='leader');
create policy woc_responses_read on public.woc_responses for select to authenticated using(public.woc_role() in ('owner','leader'));
create policy woc_sync_read on public.woc_sync_state for select to authenticated using(public.woc_role() in ('owner','leader'));
create function public.woc_replace_snapshot(incoming jsonb) returns void language plpgsql security definer set search_path='' as $$
begin
  lock table public.woc_responses in exclusive mode;
  delete from public.woc_responses;
  insert into public.woc_responses select * from jsonb_to_recordset(incoming) as x(id text,name text,email text,mobile text,attendance text,platform text,people text,connection text,assistance text);
  insert into public.woc_sync_state values(1,now()) on conflict(id) do update set as_of=excluded.as_of;
end $$;
revoke all on function public.woc_replace_snapshot(jsonb) from public,anon,authenticated;
grant execute on function public.woc_replace_snapshot(jsonb) to service_role;
commit;
