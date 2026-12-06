import "server-only";

import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database";

// Bypasses RLS. Only used by the local admin page — keep SUPABASE_SECRET_KEY
// in .env.local and never add it to a deployed environment.
export function createAdminClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
