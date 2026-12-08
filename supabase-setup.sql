-- Survival Playa: mapa compartido editable por cualquier jugador.
-- Ejecutar una sola vez en Supabase > SQL Editor.
create table if not exists public.shared_world_map (
  id integer primary key check (id = 1),
  map jsonb not null default '{"version":1,"terrainEdits":[],"objects":[]}'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.shared_world_map (id, map)
values (1, '{"version":1,"terrainEdits":[],"objects":[]}'::jsonb)
on conflict (id) do nothing;

alter table public.shared_world_map enable row level security;

drop policy if exists "Public can read shared Survival Playa map" on public.shared_world_map;
create policy "Public can read shared Survival Playa map"
on public.shared_world_map for select to anon, authenticated
using (true);

drop policy if exists "Public can create shared Survival Playa map" on public.shared_world_map;
create policy "Public can create shared Survival Playa map"
on public.shared_world_map for insert to anon, authenticated
with check (id = 1);

drop policy if exists "Public can update shared Survival Playa map" on public.shared_world_map;
create policy "Public can update shared Survival Playa map"
on public.shared_world_map for update to anon, authenticated
using (id = 1)
with check (id = 1);

grant select, insert, update on public.shared_world_map to anon, authenticated;
