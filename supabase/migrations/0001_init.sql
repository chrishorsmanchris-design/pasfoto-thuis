-- Pasfoto thuis: basisschema
-- Alle toegang loopt via de server (service role). RLS staat aan zonder policies,
-- zodat de publieke anon-key niets kan lezen of schrijven.

create extension if not exists pgcrypto;

create table public.photos (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  consent_at timestamptz not null,               -- uitdrukkelijke toestemming (AVG art. 9)
  original_path text,                             -- storage-pad origineel
  cropped_path text,                              -- 35x45 mm, 600 dpi
  preview_path text,                              -- met watermerk
  approved boolean not null default false,
  check_result jsonb,
  deleted_at timestamptz
);

create type public.order_status as enum ('open', 'betaald', 'geprint', 'verzonden', 'geannuleerd', 'verlopen');

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  status public.order_status not null default 'open',
  package_id text not null check (package_id in ('basis', 'duo', 'gezin')),
  digital_addon boolean not null default false,
  amount_cents integer not null check (amount_cents > 0),
  email text not null,
  name text not null,
  street text not null,
  house_number text not null,
  postal_code text not null,
  city text not null,
  mollie_payment_id text unique,
  paid_at timestamptz,
  sheet_path text,                                -- printklare PDF
  shipped_at timestamptz
);

create table public.order_photos (
  order_id uuid not null references public.orders(id) on delete cascade,
  photo_id uuid not null references public.photos(id) on delete cascade,
  position smallint not null,
  primary key (order_id, photo_id)
);

create index on public.orders (status, created_at);
create index on public.photos (created_at) where deleted_at is null;

alter table public.photos enable row level security;
alter table public.orders enable row level security;
alter table public.order_photos enable row level security;

-- Privé storage-bucket
insert into storage.buckets (id, name, public)
values ('pasfotos', 'pasfotos', false)
on conflict (id) do nothing;

-- Bestanden die volgens de bewaartermijn weg moeten (zie app/api/cron/cleanup):
--  * foto's zonder betaalde bestelling: na 24 uur
--  * foto's van een bestelling: 30 dagen na verzending (herdrukgarantie)
--  * printvellen: 30 dagen na verzending
create or replace view public.photos_to_delete as
select p.id, p.original_path, p.cropped_path, p.preview_path
from public.photos p
where p.deleted_at is null
  and (
    (
      p.created_at < now() - interval '24 hours'
      and not exists (
        select 1 from public.order_photos op join public.orders o on o.id = op.order_id
        where op.photo_id = p.id and o.status in ('betaald', 'geprint', 'verzonden')
      )
    )
    or exists (
      select 1 from public.order_photos op join public.orders o on o.id = op.order_id
      where op.photo_id = p.id and o.status = 'verzonden' and o.shipped_at < now() - interval '30 days'
    )
  );
