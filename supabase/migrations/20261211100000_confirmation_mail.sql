-- Bevestigingsmail (met het bestelnummer en, bij de digitale optie, het bestand): eenmalig versturen, met herkansing in de cron.
alter table public.orders add column if not exists confirmation_mail_sent_at timestamptz;
