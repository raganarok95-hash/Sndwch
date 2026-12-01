-- Aplicada directo a la base el 2026-11-30 desde fuera de SND//WCH (objetos tlmd_*, no son de la app).
-- Se versiona el 2026-12-01 solo para que el respaldo y check:tipos-base cuadren con la base real.

CREATE OR REPLACE FUNCTION public.tlmd_save(p_code text, p_old bigint, p_state jsonb, p_create boolean)
 RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $function$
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
    -- solo un aviso con la versión: cada celular pide su propia vista al servidor
    perform realtime.send(jsonb_build_object('ping', true, 'code', p_code, 'v', (p_state->>'v')::bigint), 'state', 'tlmd-' || p_code, false);
  end if;
  return n > 0;
end $function$;
