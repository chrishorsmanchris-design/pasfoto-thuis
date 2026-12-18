-- Beveiliging: de twee views draaiden als eigenaar (SECURITY DEFINER), waardoor RLS op orders/photos werd
-- omzeild en de publieke anon-key ze kon lezen (en mogelijk beschrijven). Voortaan draaien ze met de
-- rechten van de aanroeper en hebben anon/authenticated er geen toegang meer toe.
-- Alleen de server (service role) gebruikt deze views.
alter view public.orders_late_to_ship set (security_invoker = on);
alter view public.photos_to_delete set (security_invoker = on);
revoke all on public.orders_late_to_ship from anon, authenticated;
revoke all on public.photos_to_delete from anon, authenticated;
