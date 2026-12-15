-- Bezorglanden IT, PL, AT en DK (achter NEXT_PUBLIC_INTERNATIONAL), btw per bestelling en gebruikte betaalmethode.
alter table public.orders drop constraint if exists orders_country_check;
alter table public.orders add constraint orders_country_check
  check (country in ('NL', 'BE', 'DE', 'IT', 'PL', 'AT', 'DK'));
alter table public.orders
  add column if not exists vat_rate numeric(5, 2),
  add column if not exists vat_cents integer,
  add column if not exists payment_method text;
comment on column public.orders.vat_rate is 'Btw-tarief in % dat bij de bestelling is toegepast (bestemmingsland bij OSS). Leeg bij oudere bestellingen: 21% NL.';
comment on column public.orders.vat_cents is 'Btw-deel van amount_cents.';
