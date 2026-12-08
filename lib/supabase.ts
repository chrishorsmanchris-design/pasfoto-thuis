import "server-only";
import { createClient } from "@supabase/supabase-js";

/** Server-side client met service role. Nooit naar de browser sturen. */
export function supabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase-omgevingsvariabelen ontbreken");
  return createClient(url, key, { auth: { persistSession: false } });
}

/** Privé bucket voor originelen, uitsneden en printvellen. */
export const BUCKET = "pasfotos";
