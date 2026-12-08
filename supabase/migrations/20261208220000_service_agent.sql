-- Serviceagent: klantcontact per e-mail, incidenten en reviews.
-- Net als het basisschema: alleen toegang via de server (service role), RLS aan zonder policies.

-- ---------------------------------------------------------------------------
-- Incidenten: alles wat misgaat rond een bestelling, gemeld door de klant of
-- automatisch gedetecteerd (betaling mislukt, zending te laat, systeemfout).
-- ---------------------------------------------------------------------------
create type public.incident_type as enum (
  'foto_afgekeurd',      -- gemeente of klant keurt de foto af
  'zending_vertraagd',   -- niet op tijd verzonden of nog niet aangekomen
  'zending_kwijt',       -- na lange tijd nog niet ontvangen
  'printfout',           -- verkeerde maat, beschadigd, verkeerde persoon
  'betaling_mislukt',    -- Mollie: failed/expired/canceled, of dubbel betaald
  'terugbetaling',       -- klant vraagt geld terug
  'privacy',             -- AVG-verzoek (inzage, verwijderen)
  'systeem',             -- fout in de app (bv. printvel maken mislukt)
  'overig'
);
create type public.incident_status as enum ('nieuw', 'in_behandeling', 'wacht_op_klant', 'geescaleerd', 'opgelost', 'gesloten');
create type public.incident_severity as enum ('laag', 'middel', 'hoog');

create table public.incidents (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  type public.incident_type not null,
  status public.incident_status not null default 'nieuw',
  severity public.incident_severity not null default 'middel',
  source text not null check (source in ('klant', 'detectie', 'beheer')),
  order_id uuid references public.orders(id) on delete set null,
  ticket_id uuid,                                  -- fk hieronder, na tickets
  title text not null,
  summary text,
  proposed_action text check (proposed_action in ('geen', 'herdruk', 'terugbetaling', 'nieuwe_betaallink', 'handmatig')),
  needs_owner boolean not null default false,      -- wacht op Chris (escalatie)
  resolved_at timestamptz,
  dedupe_key text unique                           -- voorkomt dubbele detectie (bv. 'vertraagd:<order_id>')
);

-- Tijdlijn per incident: statuswissels, notities, acties van agent of beheer.
create table public.incident_events (
  id bigint generated always as identity primary key,
  incident_id uuid not null references public.incidents(id) on delete cascade,
  created_at timestamptz not null default now(),
  actor text not null check (actor in ('agent', 'beheer', 'systeem', 'klant')),
  kind text not null,                              -- 'aangemaakt', 'status', 'notitie', 'actie', 'escalatie'
  message text not null,
  data jsonb
);

-- ---------------------------------------------------------------------------
-- Tickets: e-mailgesprekken met klanten.
-- ---------------------------------------------------------------------------
create type public.ticket_status as enum ('nieuw', 'concept_klaar', 'beantwoord', 'wacht_op_beheer', 'gesloten');

create table public.tickets (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  status public.ticket_status not null default 'nieuw',
  customer_email text not null,
  customer_name text,
  subject text not null,
  order_id uuid references public.orders(id) on delete set null,
  category text,                                   -- door de agent bepaald
  risk text check (risk in ('laag', 'middel', 'hoog')),
  summary text,
  last_message_id text                             -- Message-ID van de laatste klantmail (voor In-Reply-To)
);

create table public.ticket_messages (
  id bigint generated always as identity primary key,
  ticket_id uuid not null references public.tickets(id) on delete cascade,
  created_at timestamptz not null default now(),
  direction text not null check (direction in ('in', 'uit', 'concept')),
  author text not null check (author in ('klant', 'agent', 'beheer')),
  subject text,
  body text not null,
  provider_message_id text unique,                 -- Postmark MessageID (idempotentie webhook)
  sent_at timestamptz,
  agent_output jsonb                               -- volledige analyse van de agent, voor controle achteraf
);

alter table public.incidents
  add constraint incidents_ticket_fk foreign key (ticket_id) references public.tickets(id) on delete set null;

-- ---------------------------------------------------------------------------
-- Reviews (Google Business Profile, of handmatig ingevoerd).
-- ---------------------------------------------------------------------------
create type public.review_status as enum ('nieuw', 'concept_klaar', 'geplaatst', 'overgeslagen');

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  source text not null check (source in ('google', 'handmatig')),
  external_id text,                                -- Google review name: accounts/x/locations/y/reviews/z
  author_name text,
  rating smallint check (rating between 1 and 5),
  body text,
  review_date timestamptz,
  status public.review_status not null default 'nieuw',
  reply_draft text,
  reply_posted text,
  replied_at timestamptz,
  incident_id uuid references public.incidents(id) on delete set null,
  unique (source, external_id)
);

create index on public.incidents (status, created_at);
create index on public.incidents (order_id);
create index on public.tickets (status, updated_at);
create index on public.tickets (customer_email);
create index on public.ticket_messages (ticket_id, created_at);
create index on public.reviews (status, created_at);

alter table public.incidents enable row level security;
alter table public.incident_events enable row level security;
alter table public.tickets enable row level security;
alter table public.ticket_messages enable row level security;
alter table public.reviews enable row level security;

-- Detectie: betaalde bestellingen die na 2 dagen nog niet verzonden zijn.
create or replace view public.orders_late_to_ship as
select o.id, o.paid_at, o.status, o.email, o.name
from public.orders o
where o.status in ('betaald', 'geprint')
  and o.paid_at < now() - interval '2 days';
