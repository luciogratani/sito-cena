-- Lista ospiti della cena — Supabase self-hosted (web-pr.it).
-- Tabella dedicata in public per non collidere con altri progetti.
-- Progetto usa-e-getta: niente RLS, accesso diretto con la chiave anon.

create table if not exists public.cena_guests (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  coming boolean not null,
  created_at timestamptz not null default now()
);

alter table public.cena_guests disable row level security;
grant select, insert on public.cena_guests to anon;

-- Aggiornamenti live tra dispositivi via Realtime.
alter publication supabase_realtime add table public.cena_guests;
