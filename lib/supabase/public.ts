import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getSupabasePublicConfig } from "@/lib/env";

/**
 * Cookie-less anon client for cached public reads ('use cache' scopes cannot
 * touch cookies). Subject to RLS: sees only published projects.
 * Returns null when Supabase isn't configured.
 */
export function createPublicClient(): SupabaseClient | null {
  const cfg = getSupabasePublicConfig();
  if (!cfg) return null;
  return createClient(cfg.url, cfg.anonKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
