import { createClient, type SupabaseClient } from "@supabase/supabase-js";

function required(name: string, value: string | undefined) {
  if (!value) {
    throw new Error(`Defina ${name} para conectar o site ao Supabase.`);
  }
  return value;
}

export function supabaseUrl() {
  return required(
    "SUPABASE_URL",
    process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL,
  );
}

function secretKey() {
  return required(
    "SUPABASE_SECRET_KEY",
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
}

export function hasSupabaseConfig() {
  return Boolean(
    (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL) &&
      (process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY),
  );
}

export function createAdminClient(): SupabaseClient {
  return createClient(supabaseUrl(), secretKey(), {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
