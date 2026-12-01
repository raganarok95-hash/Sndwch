-- Aplicada directo a la base el 2026-11-30 desde fuera de SND//WCH (objetos tlmd_*, no son de la app).
-- Se versiona el 2026-12-01 solo para que el respaldo y check:tipos-base cuadren con la base real.

create table if not exists public.tlmd_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  codename text not null check (char_length(codename) between 3 and 14),
  slug text not null unique,
  badge bigint generated always as identity unique,
  face text,
  pr integer not null default 0,
  games integer not null default 0,
  wins integer not null default 0,
  created_at timestamptz not null default now()
);
alter table public.tlmd_profiles enable row level security;
create policy "perfiles visibles" on public.tlmd_profiles for select to anon, authenticated using (true);
create policy "editar mi retrato" on public.tlmd_profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
revoke insert, update, delete on public.tlmd_profiles from anon, authenticated;
grant select on public.tlmd_profiles to anon, authenticated;
grant update (face) on public.tlmd_profiles to authenticated;

create or replace function public.tlmd_award(p_uid uuid, p_pts integer, p_win boolean)
returns void language sql security definer set search_path = '' as $$
  update public.tlmd_profiles set pr = pr + greatest(p_pts,0), games = games + 1, wins = wins + case when p_win then 1 else 0 end where id = p_uid;
$$;
revoke all on function public.tlmd_award(uuid, integer, boolean) from public, anon, authenticated;
grant execute on function public.tlmd_award(uuid, integer, boolean) to service_role;
