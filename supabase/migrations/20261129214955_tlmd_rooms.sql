-- Aplicada directo a la base el 2026-11-29 desde fuera de SND//WCH (objetos tlmd_*, no son de la app).
-- Se versiona el 2026-12-01 solo para que el respaldo y check:tipos-base cuadren con la base real.

create table if not exists public.tlmd_rooms(
  code text primary key,
  v bigint not null default 0,
  state jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.tlmd_rooms enable row level security;
-- sin políticas: solo el servidor (service_role) lee y escribe

create or replace function public.tlmd_save(p_code text, p_old bigint, p_state jsonb, p_create boolean)
returns boolean language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  if p_create then
    delete from public.tlmd_rooms where updated_at < now() - interval '2 days';
    insert into public.tlmd_rooms(code, v, state) values (p_code, (p_state->>'v')::bigint, p_state)
      on conflict (code) do nothing;
  else
    update public.tlmd_rooms set v = (p_state->>'v')::bigint, state = p_state, updated_at = now()
      where code = p_code and v = p_old;
  end if;
  get diagnostics n = row_count;
  if n > 0 then
    perform realtime.send(p_state, 'state', 'tlmd-' || p_code, false);
  end if;
  return n > 0;
end $$;
revoke all on function public.tlmd_save(text, bigint, jsonb, boolean) from public, anon, authenticated;
grant execute on function public.tlmd_save(text, bigint, jsonb, boolean) to service_role;
