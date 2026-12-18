-- Dataminimalisatie en bewaartermijnen (zie lib/retention.ts en app/privacy).

-- 1. Persoonsgegevens op de bestelling mogen na de bewaartermijn leeg zijn. Bedrag, btw, land, postcode,
--    datums en betaal-id blijven staan voor de administratie.
alter table public.orders
  alter column email drop not null,
  alter column name drop not null,
  alter column street drop not null,
  alter column house_number drop not null,
  alter column city drop not null,
  add column if not exists personal_data_erased_at timestamptz;

-- 2. De detectie-view had e-mail en naam niet nodig.
drop view if exists public.orders_late_to_ship;
create view public.orders_late_to_ship with (security_invoker = on) as
select o.id, o.paid_at, o.status
from public.orders o
where o.status in ('betaald', 'geprint')
  and o.paid_at < now() - interval '2 days';
revoke all on public.orders_late_to_ship from anon, authenticated;

-- 3. Foto's die weg moeten: een functie met de bewaartermijn als parameter in plaats van een vaste view.
drop view if exists public.photos_to_delete;
create or replace function public.photos_to_delete(unpaid_hours int, days_after_shipped int)
returns table (id uuid, original_path text, cropped_path text, preview_path text)
language sql stable security invoker set search_path = public as $$
  select p.id, p.original_path, p.cropped_path, p.preview_path
  from public.photos p
  where p.deleted_at is null
    and (
      -- niet (meer) in een lopende of betaalde bestelling
      (
        p.created_at < now() - make_interval(hours => unpaid_hours)
        and not exists (
          select 1 from public.order_photos op join public.orders o on o.id = op.order_id
          where op.photo_id = p.id
            and (o.status in ('betaald', 'geprint', 'verzonden')
                 or (o.status = 'open' and o.created_at > now() - interval '2 days'))
        )
      )
      or exists (
        select 1 from public.order_photos op join public.orders o on o.id = op.order_id
        where op.photo_id = p.id and o.status = 'verzonden'
          and o.shipped_at < now() - make_interval(days => days_after_shipped)
      )
    );
$$;
revoke all on function public.photos_to_delete(int, int) from public, anon, authenticated;
grant execute on function public.photos_to_delete(int, int) to service_role;

-- 4. Bestellingen waarvan de persoonsgegevens gewist mogen worden.
--    Nooit bij een open ticket of incident voor die bestelling; betaalde bestellingen pas na verzending.
create or replace function public.orders_due_erasure(address_days int, email_days int, open_days int, closed_days int)
returns table (id uuid, wipe_address boolean, wipe_email boolean)
language sql stable security invoker set search_path = public as $$
  with o2 as (
    select o.*,
      (o.name is not null or o.street is not null or o.house_number is not null or o.city is not null or o.print_attempts is not null) as has_address,
      (
        (o.status = 'open' and o.created_at < now() - make_interval(days => open_days))
        or (o.status in ('verlopen', 'geannuleerd') and o.created_at < now() - make_interval(days => closed_days))
      ) as unpaid_due
    from public.orders o
    where not exists (select 1 from public.incidents i where i.order_id = o.id and i.status not in ('opgelost', 'gesloten'))
      and not exists (select 1 from public.tickets t where t.order_id = o.id and t.status <> 'gesloten')
  )
  select o2.id,
    o2.has_address and (o2.unpaid_due or (o2.status = 'verzonden' and o2.shipped_at < now() - make_interval(days => address_days))),
    o2.email is not null and (o2.unpaid_due or (o2.status = 'verzonden' and o2.shipped_at < now() - make_interval(days => email_days)))
  from o2
  where (o2.has_address and (o2.unpaid_due or (o2.status = 'verzonden' and o2.shipped_at < now() - make_interval(days => address_days))))
     or (o2.email is not null and (o2.unpaid_due or (o2.status = 'verzonden' and o2.shipped_at < now() - make_interval(days => email_days))));
$$;
revoke all on function public.orders_due_erasure(int, int, int, int) from public, anon, authenticated;
grant execute on function public.orders_due_erasure(int, int, int, int) to service_role;
