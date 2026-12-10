-- Printpartners per bestemming
alter table public.orders
  add column country text not null default 'NL' check (country in ('NL', 'BE', 'DE')),
  add column print_provider text,
  add column print_external_id text,
  add column print_attempts jsonb,
  add column print_submitted_at timestamptz;
