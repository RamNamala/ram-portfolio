import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getServerSecrets, getSupabasePublicConfig } from "@/lib/env";

/**
 * Service-role client: bypasses RLS. Server-only, used for the contact-form
 * insert and admin operations after the admin check has passed.
 */
export function createServiceClient(): SupabaseClient | null {
  const cfg = getSupabasePublicConfig();
  const { serviceRoleKey } = getServerSecrets();
  if (!cfg || !serviceRoleKey) return null;
  return createClient(cfg.url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
