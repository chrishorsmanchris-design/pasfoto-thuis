-- Status en tracking van de printpartner, bijgehouden via webhook en dagelijkse controle.
alter table public.orders
  add column if not exists print_status text,          -- onvolledig | in_behandeling | vastgehouden | verzonden | geannuleerd
  add column if not exists tracking_code text,
  add column if not exists tracking_url text,
  add column if not exists print_status_checked_at timestamptz,
  add column if not exists shipping_mail_sent_at timestamptz;
