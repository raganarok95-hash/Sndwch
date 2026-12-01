-- Aplicada directo a la base el 2026-11-30 desde fuera de SND//WCH (objetos tlmd_*, no son de la app).
-- Se versiona el 2026-12-01 solo para que el respaldo y check:tipos-base cuadren con la base real.

alter table public.tlmd_profiles add column if not exists hidden boolean not null default false;
-- (en la base además se ocultaron 5 perfiles de prueba por id; los ids no se copian a este repo público)
