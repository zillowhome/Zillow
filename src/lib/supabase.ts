import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL ??
  (globalThis as { SUPABASE_URL?: string }).SUPABASE_URL ??
  "";

const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ??
  (globalThis as { SUPABASE_ANON_KEY?: string }).SUPABASE_ANON_KEY ??
  "";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
