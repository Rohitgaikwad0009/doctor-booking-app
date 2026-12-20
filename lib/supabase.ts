import "server-only";
import { createClient } from "@supabase/supabase-js";

/** Uses the secret key, so this must only ever run on the server. */
export function supabase() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    throw new Error("SUPABASE_URL or SUPABASE_SECRET_KEY is missing from .env.local");
  }
  return createClient(url, key, { auth: { persistSession: false } });
}
